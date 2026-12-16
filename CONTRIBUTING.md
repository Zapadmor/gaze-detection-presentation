# Contributing

Thank you for your interest in this AI36 (UTC) driver-gaze study.

## Local verification

```sh
# 1. Results: re-export from the code repository (optional, needs the private gaze-detection repo)
python3 scripts/export_results.py --src ../gaze-detection

# 2. Report (TeX Live + latexmk)
python3 report/figures/generate.py
make -C report

# 3. Deck, notes, screenshots, PDF and oral script (Node 22 + pnpm, Chrome/Chromium)
cd presentation
pnpm install --frozen-lockfile
pnpm sync-notes && pnpm build && pnpm screenshot && pnpm qa && pnpm presentation-script
cd ..

# 4. Consistency between README, report, slides and data
python3 scripts/check_consistency.py
```

## Invariants

- **Single source of truth for numbers**: `data/resultats.json`. The report uses the macros generated in
  `report/generated/valeurs.tex`, the slides use `<V k="..."/>`, and the oral script uses `v('...')`. Never type a result by hand.
- **Single source of truth for narration**: edit `presentation/scripts/script-data.ts`, then run `pnpm sync-notes` and
  `pnpm presentation-script`; never edit the notes in `slides.md` directly.
- **Privacy**: never commit raw rosbags, full videos or model weights. Only frames of consenting participants are published,
  and recordings with bystanders are excluded.
- **Commits**: one short line in French.

## License

By contributing, you agree that your contributions are licensed under the project's terms (MIT OR Apache-2.0).
