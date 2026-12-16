"""Exporte les résultats du dépôt gaze-detection vers ``data/resultats.json`` et copie les médias.

``data/resultats.json`` est la source unique des chiffres : le rapport (via ``report/figures/generate.py``)
et les slides (via ``presentation/data``) ne contiennent aucun chiffre écrit en dur ailleurs.

Usage::

    python3 scripts/export_results.py --src ~/chemin/vers/gaze-detection

À relancer après chaque nouvelle campagne (17/12, démo du 15/01) en pointant les nouveaux dossiers
avec ``--gp``, ``--bv`` et ``--bag``.
"""

from __future__ import annotations

import argparse
import json
import shutil
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]

# Faits mesurés pendant le projet mais absents des JSON de sortie (source : docs/resultats.md du dépôt gaze-detection).
FAITS = {
    "session": {"date": "2026-12-10", "duree_s": 210, "sujets": 1, "vehicule": "Renault Zoé (à l'arrêt)",
                "t_calib_s": 163, "t_test_s": [165, 210], "images_s": 30, "resolution": [800, 600]},
    "ablation_cv_moyenne": {"sans_tete_ni_tendance": 5.2, "tete_seule": 5.0, "tendance_seule": 4.9, "tete_et_tendance": 4.3},
    "courbe_apprentissage_cv_mediane": {"25": 4.53, "50": 3.94, "75": 3.49, "100": 3.15},
    "fuite_80_20_mediane": 2.7,
    "confiance": {"auc_inexploitable_hors_bloc": 0.98, "auc_inexploitable_heuristique": 0.76, "auc_erreurs_fines_test": 0.42},
    "temps_reel": {"fps_demo": 9.8, "correction_ms": 5.2, "l2cs_ms": 85},
    "ancien_modele_meme_calib": {"moyenne": 5.75, "gain": -0.86, "gain_ic95": [-1.53, -0.19]},
    "transfert_03_12": {"avant": 19.7, "apres_loi_10_12": 25.9},
    "couverture_erreur_test": [
        {"distance": "≤ 1°", "n": 211, "moyenne": 4.18}, {"distance": "1-2°", "n": 391, "moyenne": 4.49},
        {"distance": "2-4°", "n": 454, "moyenne": 4.79}, {"distance": "4-8°", "n": 265, "moyenne": 6.21}],
    "correction_appliquee": {"mediane": 15.6, "p99": 42.1},
    "camera": {"K": [[1059.08843, 0, 389.3028], [0, 1061.2488, 283.2818], [0, 0, 1]],
               "xyz_base": [2.00176, 0.332342, 0.85576], "rpy_base": [0.01892453, 0.15134440, 0.01860925]},
    "litterature": [
        {"ref": "Smart Eye Pro", "erreur": 0.5, "conditions": "constructeur, conditions idéales (≈ 5° sans calibration)"},
        {"ref": "FAZE (ICCV 2019)", "erreur": 3.42, "conditions": "MPIIGaze, 3 images de calibration"},
        {"ref": "L2CS-Net (2022)", "erreur": 3.92, "conditions": "MPIIGaze, écran d'ordinateur"},
        {"ref": "IVGaze / GazeDPTR (CVPR 2024)", "erreur": 6.71, "conditions": "en voiture, sans calibration"},
        {"ref": "L2CS-Net (2022)", "erreur": 10.41, "conditions": "Gaze360, 360°"}],
}

FIGURES = {  # destination : chemin relatif dans gaze-detection (formats {gp}, {bv})
    "avant_apres_azimut.png": "{gp}/B_avant_apres_azimut.png",
    "avant_apres_elevation.png": "{gp}/B_avant_apres_elevation.png",
    "loi_biais_azimut.png": "{gp}/A_loi_biais_azimut.png",
    "loi_biais_elevation.png": "{gp}/A_loi_biais_elevation.png",
    "confiance.png": "{gp}/C_confiance.png",
    "biais_predit_test.png": "{gp}/D_biais_predit_test.png",
    "bv_complexite.png": "{bv}/bv_complexite.png",
    "bv_apprentissage.png": "{bv}/bv_apprentissage.png",
    "bv_optimum.png": "{bv}/bv_optimum.png",
    # géométrie : origine du regard et faisceaux (src.geometry.origin, src.viz.rays / rays3d / schemas)
    "origine_xyz.png": "{origin}/origine_xyz.png",
    "parallaxe.png": "{origin}/parallaxe.png",
    "faisceaux_dessus_cote.png": "{rays}/faisceaux_dessus_cote.png",
    "faisceaux_3d.html": "{rays}/faisceaux_3d.html",
    **{f"{n}.{e}": f"{{schemas}}/{n}.{e}" for e in ("png", "svg") for n in (
        "schema_1_reperes", "schema_2_rayon_oeil_camera", "schema_3_parallaxe", "schema_4_biais_brut",
        "schema_5_correction", "schema_6_validation", "schema_7_transfert")},
}


def r(x: float, n: int = 2) -> float:
    return round(float(x), n)


def build(src: Path, gp: str, bv: str, origin: str) -> dict:
    g = json.loads((src / gp / "gp.json").read_text())
    b = json.loads((src / bv / "biais_variance.json").read_text())
    o = json.loads((src / bv / "optimum.json").read_text())
    og = json.loads((src / origin / "origin.json").read_text())
    rnd = lambda x: (round(x, 2) if isinstance(x, float) else {k: rnd(v) for k, v in x.items()}  # noqa: E731
                     if isinstance(x, dict) else x)
    test = {k: {kk: (r(vv) if isinstance(vv, float) else [r(z) for z in vv] if isinstance(vv, list) else vv)
                for kk, vv in v.items()} for k, v in g["test"]["gaze"].items() if k in ("raw", "const", "law", "gp")}
    strip = lambda d: {k.replace("\n", " "): {kk: r(vv) for kk, vv in v.items()} for k, v in d.items()}  # noqa: E731
    return {
        "source": {"gp": gp, "biais_variance": bv, "origine": origin},
        "origine": rnd(og),
        "delai_ms": g["delay_ms"], "n_calib": g["n_calib"], "hyper": g["hyper"],
        "test": test,
        "cv": {k: {kk: r(vv) for kk, vv in v.items()} for k, v in g["validation_croisee"].items()},
        "biais_variance": {"k": b["k"], "repetitions": b["repetitions"],
                           "complexite": {ax: strip(v) for ax, v in b["complexite"].items()},
                           "apprentissage": {ax: strip(v) for ax, v in b["apprentissage"].items()}},
        "optimum": {ax: {key: {"optimum": v[key]["optimum"], "cv": r(v[key]["cv_optimum"]),
                               "un_ecart_type": v[key]["un_ecart_type"]} for key in ("echelle", "bruit")}
                    for ax, v in o["balayage"].items()},
        **FAITS,
    }


def main() -> None:
    p = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    p.add_argument("--src", type=Path, required=True, help="racine du dépôt gaze-detection")
    p.add_argument("--gp", default="outputs/gp_lin_20261210")
    p.add_argument("--bv", default="outputs/bv_20261210")
    p.add_argument("--origin", default="outputs/origin_20261210")
    p.add_argument("--rays", default="outputs/rays_20261210")
    p.add_argument("--schemas", default="outputs/schemas")
    p.add_argument("--bag", default="data/processed/bag_20261210", help="pour l'image caméra et le GIF")
    p.add_argument("--gif", default="outputs/demo_smarteye_rgb.gif")
    p.add_argument("--frame-t", type=float, default=100.0, help="instant (s) de l'image caméra extraite")
    a = p.parse_args()
    res = build(a.src, a.gp, a.bv, a.origin)
    (ROOT / "data").mkdir(exist_ok=True)
    (ROOT / "data/resultats.json").write_text(json.dumps(res, indent=2, ensure_ascii=False) + "\n")
    fig, pub = ROOT / "report/figures", ROOT / "presentation/public/media"
    fig.mkdir(parents=True, exist_ok=True)
    pub.mkdir(parents=True, exist_ok=True)
    for dst, s in FIGURES.items():
        path = a.src / s.format(gp=a.gp, bv=a.bv, origin=a.origin, rays=a.rays, schemas=a.schemas)
        shutil.copy2(path, fig / dst)
        if not dst.endswith(".html"):  # la vue 3D (5 Mo) n'est pas utilisée par les slides : une seule copie
            shutil.copy2(path, pub / dst)
    gif = a.src / a.gif
    ff = ["ffmpeg", "-loglevel", "error", "-y"]
    # GIF allégé pour le README (< 5 Mo), vidéo MP4 pour les slides
    subprocess.run([*ff, "-i", str(gif), "-vf", "fps=10,scale=760:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=96[p];"
                    "[b][p]paletteuse=dither=bayer:bayer_scale=4", str(ROOT / "data/demo.gif")], check=True)
    subprocess.run([*ff, "-i", str(gif), "-movflags", "faststart", "-pix_fmt", "yuv420p",
                    "-vf", "scale=trunc(iw/2)*2:trunc(ih/2)*2", "-c:v", "libx264", "-crf", "23", str(pub / "demo.mp4")], check=True)
    video = a.src / a.bag / "camera/video.mp4"
    for d in (fig, pub):
        subprocess.run([*ff, "-ss", str(a.frame_t), "-i", str(video), "-frames:v", "1", "-q:v", "3", str(d / "camera.jpg")], check=True)
    print(f"resultats.json : test GP {res['test']['gp']['ang_mean']}°, CV {res['cv']['angulaire']['moyenne']}° ; {len(FIGURES)} figures")


if __name__ == "__main__":
    main()
