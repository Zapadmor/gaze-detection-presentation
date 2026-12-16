"""Vérifie que le README, le rapport et le deck sont cohérents avec ``data/resultats.json``.

* les chiffres clés du README (en anglais, point décimal) correspondent au JSON ;
* ``report/generated/valeurs.tex`` est à jour (régénéré à l'identique) ;
* le rapport et les slides ne contiennent pas les chiffres clés écrits en dur.

Usage (racine du dépôt) : ``python3 scripts/check_consistency.py`` ; code de sortie 1 en cas d'écart.
"""

from __future__ import annotations

import json
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def main() -> int:
    d = json.loads((ROOT / "data/resultats.json").read_text())
    t, errors = d["test"], []
    readme = (ROOT / "README.md").read_text()
    expected = {
        "L2CS alone": f"{t['raw']['ang_mean']:.1f}° ({t['raw']['ang_ci95'][0]:.1f}–{t['raw']['ang_ci95'][1]:.1f})",
        "constant": f"{t['const']['ang_mean']:.1f}° ({t['const']['ang_ci95'][0]:.1f}–{t['const']['ang_ci95'][1]:.1f})",
        "quadratic": f"{t['law']['ang_mean']:.1f}° ({t['law']['ang_ci95'][0]:.1f}–{t['law']['ang_ci95'][1]:.1f})",
        "GP": f"{t['gp']['ang_mean']:.1f}° ({t['gp']['ang_ci95'][0]:.1f}–{t['gp']['ang_ci95'][1]:.1f})",
        "CV": f"{d['cv']['angulaire']['moyenne']:.2f}° mean",
        "fps": f"{d['temps_reel']['fps_demo']:.1f} frames/s",
        "n_test": f"{t['gp']['n']:,} frames",
    }
    for name, s in expected.items():
        if s not in readme:
            errors.append(f"README : « {s} » attendu ({name})")

    gen = ROOT / "report/generated/valeurs.tex"
    before = gen.read_text()
    subprocess.run([sys.executable, str(ROOT / "report/figures/generate.py")], check=True, capture_output=True)
    if gen.read_text() != before:
        errors.append("report/generated/valeurs.tex n'était pas à jour (régénéré : recompiler le rapport)")

    key = [f"{t['gp']['ang_mean']:.1f}".replace(".", ","), f"{t['raw']['ang_mean']:.1f}".replace(".", ",")]
    sources = [*(ROOT / "report/sections").glob("*.tex"), ROOT / "presentation/slides.md"]
    for f in sources:
        text = f.read_text()
        if f.name == "slides.md":  # les notes sont générées depuis le JSON : on ne vérifie que le contenu visible
            text = re.sub(r"<!--.*?-->", "", text, flags=re.S)
        for k in key:
            if re.search(rf"(?<![\d,]){re.escape(k)}(?![\d])", text):
                errors.append(f"{f.relative_to(ROOT)} : chiffre « {k} » écrit en dur (utiliser le JSON)")

    for e in errors:
        print("ÉCART :", e)
    print("Cohérence : OK" if not errors else f"{len(errors)} écart(s)")
    return 1 if errors else 0


if __name__ == "__main__":
    raise SystemExit(main())
