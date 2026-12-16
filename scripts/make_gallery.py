"""Galerie de toutes les figures : ``GALERIE.md`` (GitHub) et ``galerie.html`` (à ouvrir en local).

Les images ne sont pas dupliquées : la galerie pointe vers ``report/figures/`` et ``data/``.
Usage (racine du dépôt) : ``python3 scripts/make_gallery.py``
"""

from __future__ import annotations

from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]

SECTIONS = [
    ("Principe, brique par brique", [
        ("report/figures/schema_1_reperes.png", "Repères : base, caméra, origine du regard"),
        ("report/figures/schema_2_rayon_oeil_camera.png", "Rayon œil-caméra : où la position de l'œil change la direction"),
        ("report/figures/schema_3_parallaxe.png", "Parallaxe : ce que change l'origine du regard"),
        ("report/figures/schema_4_biais_brut.png", "Ce que fait L2CS seul (azimut écrasé, élévation décalée)"),
        ("report/figures/schema_5_correction.png", "La loi du biais (processus gaussien)"),
        ("report/figures/schema_6_validation.png", "Validation : tirage image par image contre blocs de 10 s"),
        ("report/figures/schema_7_transfert.png", "Transfert de caméra : scénarios a à d"),
    ]),
    ("Faisceaux et origine du regard", [
        ("report/figures/faisceaux_dessus_cote.png", "Faisceaux réels, vues de dessus et de côté (test du 10/12)"),
        ("report/figures/origine_xyz.png", "Origine du regard : Smart Eye contre caméra seule (x, y, z)"),
        ("report/figures/parallaxe.png", "Résidu dû à l'origine selon la distance de la cible"),
    ]),
    ("Données", [
        ("report/figures/camera.jpg", "Image de la caméra RGB dans la Zoé (10/12)"),
        ("data/demo.gif", "Démo : Smart Eye (bleu) contre caméra corrigée (rose), 8 s du test"),
    ]),
    ("Loi du biais", [
        ("report/figures/loi_biais_azimut.png", "Loi du biais en azimut (calibration)"),
        ("report/figures/loi_biais_elevation.png", "Loi du biais en élévation (calibration)"),
        ("report/figures/biais_predit_test.png", "Biais prédit contre biais mesuré, sur le test"),
    ]),
    ("Résultats avant / après", [
        ("report/figures/avant_apres_azimut.png", "Azimut sur le test, de L2CS seul au processus gaussien"),
        ("report/figures/avant_apres_elevation.png", "Élévation sur le test, de L2CS seul au processus gaussien"),
    ]),
    ("Biais et variance", [
        ("report/figures/bv_complexite.png", "Biais et variance selon le modèle (k-fold par blocs)"),
        ("report/figures/bv_optimum.png", "Optimum : balayage de l'échelle et du bruit du GP"),
        ("report/figures/bv_apprentissage.png", "Biais et variance selon la quantité de données"),
    ]),
    ("Confiance", [
        ("report/figures/confiance.png", "Erreur selon la confiance, sur le test"),
    ]),
]


def main() -> None:
    md = ["# Galerie des figures", "", "Générée par `scripts/make_gallery.py`. Sources : `report/figures/` et `data/`.", ""]
    html = ["<!doctype html><html lang='fr'><head><meta charset='utf-8'><title>Galerie des figures</title><style>",
            "body{font-family:sans-serif;background:#FBFAF6;color:#17191C;margin:0 auto;max-width:1400px;padding:24px}",
            "nav a{margin-right:14px;color:#4A4F57}h2{border-bottom:3px solid #FFD911;padding-bottom:4px;margin-top:40px}",
            "figure{margin:18px 0}img{max-width:100%;border:1px solid #E2DED3;cursor:zoom-in}figcaption{color:#4A4F57;margin-top:6px}",
            "img:target,img.big{position:fixed;inset:0;margin:auto;max-height:96vh;z-index:9;background:#fff;cursor:zoom-out}",
            "</style></head><body><h1>Galerie des figures</h1><nav>"]
    html += [f"<a href='#s{i}'>{t}</a>" for i, (t, _) in enumerate(SECTIONS)]
    html.append("</nav>")
    n = 0
    for i, (title, items) in enumerate(SECTIONS):
        md += [f"## {title}", ""]
        html.append(f"<h2 id='s{i}'>{title}</h2>")
        for path, cap in items:
            if not (ROOT / path).exists():
                raise SystemExit(f"Image manquante : {path}")
            n += 1
            md += [f"**{n}. {cap}**", "", f"![{cap}]({path})", ""]
            html.append(f"<figure><img src='{path}' alt='{cap}' onclick=\"this.classList.toggle('big')\">"
                        f"<figcaption><b>{n}.</b> {cap} — <code>{path}</code></figcaption></figure>")
    if (ROOT / "report/figures/faisceaux_3d.html").exists():
        md.insert(3, "Vue 3D interactive : [report/figures/faisceaux_3d.html](report/figures/faisceaux_3d.html) "
                     "(à télécharger puis ouvrir dans un navigateur).\n")
        html.insert(html.index("</nav>") + 1, "<p><a href='report/figures/faisceaux_3d.html'>▶ Vue 3D interactive des "
                    "faisceaux (rotation à la souris, curseur temporel)</a></p>")
    html.append("</body></html>")
    (ROOT / "GALERIE.md").write_text("\n".join(md))
    (ROOT / "galerie.html").write_text("\n".join(html))
    print(f"{n} figures : GALERIE.md et galerie.html")


if __name__ == "__main__":
    main()
