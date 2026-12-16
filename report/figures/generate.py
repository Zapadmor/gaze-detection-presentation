"""Génère ``report/generated/valeurs.tex`` (macros et tableaux) depuis ``data/resultats.json``.

Aucun chiffre de résultat n'est écrit en dur dans le rapport : tout passe par ces macros.
Usage (racine du dépôt) : ``python3 report/figures/generate.py``
"""

from __future__ import annotations

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "report/generated/valeurs.tex"


def f(x: float, n: int = 1) -> str:
    """Nombre à la française (virgule décimale)."""
    return f"{x:.{n}f}".replace(".", "{,}")


def tex(s: str) -> str:
    """Texte libre du JSON vers LaTeX."""
    return s.replace("≈", "$\\approx$").replace("≤", "$\\leq$").replace("%", "\\%")


def main() -> None:
    d = json.loads((ROOT / "data/resultats.json").read_text())
    t, cv, bv = d["test"], d["cv"], d["biais_variance"]
    m: dict[str, str] = {
        "DelaiMs": f(abs(d["delai_ms"]), 0), "NCalib": f"{d['n_calib']:,}".replace(",", "\\,"),
        "NTest": f"{t['gp']['n']:,}".replace(",", "\\,"),
        "TCalib": str(d["session"]["t_calib_s"]), "TTestA": str(d["session"]["t_test_s"][0]),
        "TTestB": str(d["session"]["t_test_s"][1]), "Duree": str(d["session"]["duree_s"]),
        "BrutMoy": f(t["raw"]["ang_mean"]), "BrutMed": f(t["raw"]["ang_median"]),
        "ConstMoy": f(t["const"]["ang_mean"]), "LoiMoy": f(t["law"]["ang_mean"]),
        "GPMoy": f(t["gp"]["ang_mean"], 2), "GPMoyC": f(t["gp"]["ang_mean"]), "GPMed": f(t["gp"]["ang_median"]),
        "GPICa": f(t["gp"]["ang_ci95"][0]), "GPICb": f(t["gp"]["ang_ci95"][1]), "GPPnf": f(t["gp"]["ang_p90"]),
        "GPAzMed": f(t["gp"]["az_median"]), "GPElMed": f(t["gp"]["el_median"]),
        "BrutAzMed": f(t["raw"]["az_median"]), "BrutElMed": f(t["raw"]["el_median"]),
        "CVMoy": f(cv["angulaire"]["moyenne"], 2), "CVMed": f(cv["angulaire"]["mediane"]),
        "CVBrutMoy": f(cv["angulaire_brut"]["moyenne"]), "CVAzMed": f(cv["azimut"]["mediane"]),
        "CVElMed": f(cv["elevation"]["mediane"]),
        "Echelle": f(d["hyper"]["length"], 0), "Bruit": f(d["hyper"]["noise"]),
        "OptEchAz": f(d["optimum"]["az"]["echelle"]["optimum"], 0), "OptEchEl": f(d["optimum"]["el"]["echelle"]["optimum"], 0),
        "OptBruitAz": f(d["optimum"]["az"]["bruit"]["optimum"]), "OptBruitEl": f(d["optimum"]["el"]["bruit"]["optimum"]),
        "AUCInex": f(d["confiance"]["auc_inexploitable_hors_bloc"], 2),
        "AUCHeur": f(d["confiance"]["auc_inexploitable_heuristique"], 2),
        "AUCFines": f(d["confiance"]["auc_erreurs_fines_test"], 2),
        "FPS": f(d["temps_reel"]["fps_demo"]), "CorrMs": f(d["temps_reel"]["correction_ms"]),
        "LdeuxMs": f(d["temps_reel"]["l2cs_ms"], 0),
        "Fuite": f(d["fuite_80_20_mediane"]),
        "AncienMoy": f(d["ancien_modele_meme_calib"]["moyenne"], 2), "Gain": f(abs(d["ancien_modele_meme_calib"]["gain"]), 2),
        "GainICa": f(abs(d["ancien_modele_meme_calib"]["gain_ic95"][1]), 2), "GainICb": f(abs(d["ancien_modele_meme_calib"]["gain_ic95"][0]), 2),
        "TransA": f(d["transfert_03_12"]["avant"]), "TransB": f(d["transfert_03_12"]["apres_loi_10_12"]),
        "CorrMed": f(d["correction_appliquee"]["mediane"]), "CorrPnn": f(d["correction_appliquee"]["p99"]),
    }
    a = d["ablation_cv_moyenne"]
    m |= {"AblNone": f(a["sans_tete_ni_tendance"]), "AblTete": f(a["tete_seule"]), "AblTend": f(a["tendance_seule"]),
          "AblDeux": f(a["tete_et_tendance"])}
    lc = d["courbe_apprentissage_cv_mediane"]
    m |= {f"LC{c}": f(lc[k], 2) for c, k in zip("abcd", ("25", "50", "75", "100"))}
    lines = ["% Fichier généré par report/figures/generate.py depuis data/resultats.json : ne pas modifier."]
    lines += [f"\\newcommand{{\\v{k}}}{{{v}}}" for k, v in m.items()]

    names = {"raw": "L2CS seul", "const": "+ biais constant", "law": "+ loi quadratique", "gp": "+ iris + tête, processus gaussien"}
    rows = []
    for k, n in names.items():
        r = t[k]
        row = f"{n} & {f(r['az_median'])} & {f(r['el_median'])} & {f(r['ang_median'])} & {f(r['ang_mean'])} ({f(r['ang_ci95'][0])}--{f(r['ang_ci95'][1])}) & {f(r['ang_p90'])}\\\\"
        if k == "gp":
            row = " & ".join(f"\\textbf{{{c.strip()}}}" for c in row[:-2].split(" & ")) + "\\\\"
        rows.append(row)
    lines += ["\\newcommand{\\TableauTest}{", *rows, "}"]

    rows = []
    for name in bv["complexite"]["az"]:
        za, ze = bv["complexite"]["az"][name], bv["complexite"]["el"][name]
        cell = lambda z: f"{f(z['entrainement'])} & {f(z['cv'])} & {f(z['biais2'])} & {f(z['variance'])}"  # noqa: E731
        label = name.replace("(retenu)", "").strip()
        row = f"{label} & {cell(za)} & {cell(ze)}\\\\"
        rows.append(f"\\rowcolor{{jauneUTC!18}}{row}" if "retenu" in name else row)
    lines += ["\\newcommand{\\TableauBV}{", *rows, "}"]

    rows = [f"{tex(x['distance'])} & {x['n']} & {f(x['moyenne'])}\\\\" for x in d["couverture_erreur_test"]]
    lines += ["\\newcommand{\\TableauCouverture}{", *rows, "}"]
    rows = [f"{x['ref']} & {f(x['erreur'], 2)} & {tex(x['conditions'])}\\\\" for x in d["litterature"]]
    lines += ["\\newcommand{\\TableauLitterature}{", *rows, "}"]
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text("\n".join(lines) + "\n")
    print(f"{OUT.relative_to(ROOT)} : {len(m)} macros, 4 tableaux")


if __name__ == "__main__":
    main()
