<div align="center">

# 👁️ Driver Gaze from a Low-Cost RGB Camera

**Estimating where a driver looks with a cheap in-cabin RGB camera, recalibrated against a Smart Eye eye tracker in a Renault Zoé**
_Final report, animated Slidev deck and oral script of a UTC engineering project (AI36)_

[![CI](https://img.shields.io/github/actions/workflow/status/Zapadmor/gaze-detection-presentation/ci.yml?branch=main&style=for-the-badge&logo=githubactions&logoColor=white&label=CI)](https://github.com/Zapadmor/gaze-detection-presentation/actions/workflows/ci.yml)
[![L2CS-Net](https://img.shields.io/badge/L2CS--Net-ResNet--50-E24D8B?style=for-the-badge&logo=pytorch&logoColor=white)](https://arxiv.org/abs/2203.03339)
[![ROS 2](https://img.shields.io/badge/ROS%202-rosbag2-22314E?style=for-the-badge&logo=ros&logoColor=white)](https://docs.ros.org/)
[![scikit-learn](https://img.shields.io/badge/Gaussian%20process-scikit--learn-F7931E?style=for-the-badge&logo=scikitlearn&logoColor=white)](https://scikit-learn.org/)
[![Slidev](https://img.shields.io/badge/Slidev-Vue%203-35495E?style=for-the-badge&logo=vuedotjs&logoColor=white)](https://sli.dev/)
[![LaTeX](https://img.shields.io/badge/Report-LaTeX-008080?style=for-the-badge&logo=latex&logoColor=white)](report/)
[![License](https://img.shields.io/badge/License-MIT%20%2F%20Apache--2.0-blue?style=for-the-badge)](#-license)

<p align="center">
  <a href="#-main-documents">Documents</a> •
  <a href="#-the-project">Project</a> •
  <a href="#-key-results">Results</a> •
  <a href="#%EF%B8%8F-slide-deck-preview">Preview</a> •
  <a href="#-quick-start">Quick Start</a> •
  <a href="#%EF%B8%8F-commands">Commands</a>
</p>

</div>

---

## 📄 Main Documents

The report and slides are written in French (academic deliverable); this page is in English.

| Document | Link | Contents |
| :--- | :--- | :--- |
| **Final report (PDF)** | **[report/main.pdf](report/main.pdf)** | State of the art, sensors and frames, pipeline, bias correction, results, bias/variance study, in-car safeguards ([LaTeX sources](report/)) |
| **Slide deck (PDF)** | **[presentation/exports/presentation.pdf](presentation/exports/presentation.pdf)** | 18 slides + Q&A annex for a 15-min defense ([animated Slidev sources](presentation/)) |
| **Oral script (PDF)** | **[presentation/exports/presentation_script.pdf](presentation/exports/presentation_script.pdf)** | Click-synced script for 3 speakers, with slide thumbnails ([text only](presentation/exports/presentation_script_texte_seul.pdf)) |
| **Figure gallery** | **[GALERIE.md](GALERIE.md)** | All figures in one page: bias law, before/after, bias/variance and optimum, confidence, demo GIF |
| **Results (JSON)** | **[data/resultats.json](data/resultats.json)** | Single source of truth for every number in the report and slides |

<div align="center">
<table>
  <tr>
    <td align="center" width="38%">
      <a href="report/main.pdf"><img src="report/preview.png" alt="Report cover" width="230" /></a><br/>
      <strong><a href="report/main.pdf">Read the report (PDF)</a></strong>
    </td>
    <td align="center" width="62%">
      <a href="presentation/exports/presentation.pdf"><img src="presentation/exports/preview.png" alt="Slide deck cover" width="440" /></a><br/>
      <strong><a href="presentation/exports/presentation.pdf">View the slide deck (PDF)</a></strong>
    </td>
  </tr>
</table>
</div>

---

## 🚗 The Project

Supervised autonomous driving needs to know whether the supervisor is **looking at the road**. Industrial driver
monitoring relies on dedicated infrared eye trackers. Our Renault Zoé has one (a **Smart Eye**), plus a **low-cost RGB
camera** with a much poorer image (800×600, low light, eyes a few dozen pixels wide).

We estimate gaze from the RGB camera only, then **learn and correct its systematic error** against the Smart Eye, taken
as ground truth:

```
RGB camera ─► MediaPipe (face, 478 landmarks, head pose) ─► L2CS-Net gaze (azimuth, elevation in the vehicle frame)
                         └─► iris position in the eye ───────────┐
                                                                 ▼
                              Gaussian-process bias correction (one per axis) ─► corrected gaze + confidence
Smart Eye (60 Hz) ── ground truth, used only to fit and evaluate the correction
```

Both sensors are recorded in a single ROS 2 rosbag (shared clock), aligned in the vehicle `base` frame, synchronised by
cross-correlation, and fitted on fixations only.

<div align="center">
  <img src="data/demo.gif" alt="Smart Eye (blue) vs corrected RGB gaze (pink) on unseen test frames" width="760" />
  <br/><sub>8 s of the held-out test: Smart Eye in blue, corrected RGB camera in pink; circles are literature error levels.</sub>
</div>

---

## 📊 Key Results

Session of 10 Dec 2026 (one subject, parked car, 210 s). Fit on 0–163 s, test on 165–210 s (1,326 frames never seen).

| Method | Mean angular error on test (95% CI) |
| :--- | :--- |
| L2CS-Net alone | 14.5° (11.6–16.9) |
| + constant bias | 8.3° (7.6–9.1) |
| + quadratic law | 7.0° (6.4–7.5) |
| **+ iris + head pose, Gaussian process** | **4.9° (4.1–5.8)** |

- **Error divided by three**, confirmed by **blocked cross-validation** (10 s blocks, 1 s purge): 4.15° mean.
- **Honest validation**: a frame-level 80/20 split reports a misleading 2.7° median (neighbouring frames leak across the split).
- **Bias/variance study**: repeated k-fold shows the chosen GP sits at the optimum; the remaining error is bias that the
  inputs cannot explain, not overfitting. More sessions and new inputs beat more of the same data.
- **Why ~4° is enough**: it matches calibrated state-of-the-art methods (L2CS-Net 3.92°, FAZE 3.42° on MPIIGaze; IVGaze
  6.71° in-car without calibration), and the task is to tell which cabin zone is looked at (zones 15–40° apart).
- **Real time**: 9.8 frames/s on a laptop CPU; the correction itself costs 5.2 ms per frame.

> Single subject, single session, parked vehicle. A second acquisition campaign and the real-time replay demo
> (15 Jan 2027) will update these numbers; everything regenerates from `data/resultats.json`.

---

## 🖼️ Slide Deck Preview

<div align="center">
  <a href="presentation/exports/presentation.pdf">
    <img src="presentation/exports/contact-sheet.png" alt="Contact sheet of the slides" width="860" />
  </a>
</div>

---

## 🚀 Quick Start

**Prerequisites:** Node.js 22+ and `pnpm` (slides), TeX Live with `latexmk` (report), Python 3.12 (figures and checks),
Google Chrome or Chromium (screenshots and PDF export).

```sh
git clone https://github.com/Zapadmor/gaze-detection-presentation.git
cd gaze-detection-presentation/presentation
pnpm install --frozen-lockfile
pnpm dev            # interactive deck with click animations, presenter mode at /presenter
```

---

## ⌨️ Commands

| Command | Description |
| :--- | :--- |
| `python3 scripts/export_results.py --src <gaze-detection repo>` | Re-export `data/resultats.json`, figures, demo GIF/MP4 and camera frame from the code repository |
| `python3 report/figures/generate.py && make -C report` | Regenerate the LaTeX macros from the JSON and compile `report/main.pdf` |
| `pnpm --dir presentation sync-notes` | Write speaker notes into `slides.md` from `scripts/script-data.ts` |
| `pnpm --dir presentation build` | Build the static deck |
| `pnpm --dir presentation screenshot && pnpm --dir presentation qa` | Capture every slide (1920×1080), check overflow and fonts, rebuild `presentation.pdf` and the contact sheet |
| `pnpm --dir presentation presentation-script` | Regenerate the oral script PDFs |
| `python3 scripts/make_gallery.py` | Rebuild the figure gallery (`GALERIE.md`, `galerie.html`) |
| `python3 scripts/check_consistency.py` | Check that the README, report and deck agree with `data/resultats.json` |

The analysis code (rosbag extraction, gaze pipeline, Gaussian-process correction, bias/variance study) lives in a
separate repository, `gaze-detection`, currently private.

---

## 👥 Team

**Loudiern Tharon** (acquisition) · **Maksen Ghrous** (algorithm) · **Yanis Remmache** (calibration) ·
supervised by **Philippe Bonnifait**, Université de Technologie de Compiègne.

---

## 📜 License

Dual-licensed under [MIT](LICENSE-MIT) or [Apache-2.0](LICENSE-APACHE), at your option. The UTC LaTeX colour package keeps
its own BSD-2 licence ([report/Graphismes-UTC/couleurs/LICENSE](report/Graphismes-UTC/couleurs/LICENSE)). Logos (UTC,
third-party projects) remain the property of their owners. The camera images show a consenting team member.
