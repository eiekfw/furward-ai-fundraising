# Furward — Zero-GPU Predictive Fundraising & Virtual Co-Foster OS for PetFinder.my

> **Submission for [PetFinder.my — AI Fur Good](https://www.kaggle.com/competitions/petfinder-ai-fur-good) (Kaggle Research Hackathon)**  
> **Live Demo:** https://furward-ai-fundraising.vercel.app  
> **Kaggle Writeup:** https://www.kaggle.com/competitions/petfinder-ai-fur-good/writeups/furward-ai-fundraising  
> **Demo Video (1080p, 2m 49s):** https://youtu.be/Bu-1SAPvLf0  
> **Live Edge Scoring API:** `GET/POST https://furward-ai-fundraising.vercel.app/api/score`  
> **License:** MIT | **Live Scraping Used:** None (100% Kaggle historical datasets + clearly labeled Sandbox shelter data)

![Furward Cover](submission/cover.png)

---

## Overview

**Furward** solves Malaysian animal shelters' **Visibility–Cost Paradox**: senior pets, injured rescues, dark-coated animals, and local Kampung dogs wait **>100 days** (`AdoptionSpeed == 4`) while consuming **~70% of shelter budgets**, whereas pet-loving high-rise condo residents cannot adopt and experience generic donation fatigue.

All four coupled ML models compile into a single **`45.4 KB` JSON Edge artifact** (`src/data/model_artifacts.json`) executing natively in the browser and serverless edge in **`< 1 ms`** at **`$0.00` GPU cost** (**`~$0.24 / 1,000 MAU`**, ~99% cheaper than commercial VLM/LLM API wrappers):

| Model / Engine | Training Schema & Algorithm | Verified Metrics | Edge Runtime |
|---|---|---|---|
| **Model A** — Long-Stay Risk & Care Cost | *Adoption Prediction* (14,993 rows) • Compact GBDT Classifier (48 trees) + Regressor (44 trees) + SHAP-style attribution | **ROC-AUC `0.7758`** (5-Fold CV **`0.7843`**), Brier `0.1276`, Stay MAE `26.95d` | Parity error `0.000000`, `< 1 ms` |
| **Model B** — Photo Enhancer & Uplift Lab | *Pawpularity* (9,912 rows) • GBDT Regressor (48 trees) + HTML5 Canvas 6-feature CV + Adaptive Dark-Coat Enhancer | **RMSE `8.47`**, MAE `6.74` | Parity error `0.000009`, `$0` GPU |
| **Model C** — Live Online Bandit Ask Optimizer | Beta-Binomial Thompson Sampling across 4 Malaysian donor archetypes (`RM 15 / 45 / 120 / 300`) | **`+18.4%` donation lift** (`RM 34,110` vs `RM 28,800` static) | Live `alpha += 1` online updates |
| **Model D** — 90-Day Cash-Flow & Grant ROI | Survival-weighted 90-day deficit forecaster + Marginal-ROI Knapsack Grant Optimizer + Batch CSV Scorer | Unlocks up to **4× more milestones** vs. equal split; CSV `< 1 ms` | 100% in-browser + `POST /api/score` |

---

## Quick Start

### 1. Reproduce ML Models & Standalone Kaggle Notebook
```bash
python ml/train_and_export.py
```
Or upload `notebooks/furward_ml_pipeline.ipynb` directly to Kaggle (100% self-contained, pre-executed with diagnostic charts; auto-detects `/kaggle/input/` historical PetFinder datasets with a deterministic benchmark fallback).

### 2. Run Automated Verification Tests
```bash
npm test
```
Runs 6 automated checks verifying exact TypeScript vs. `scikit-learn` parity (`< 1e-4`), compact `< 100 KB` model budget, zero-scraping compliance, Visibility-Equity uplift, local assets, and standalone notebook integrity.

### 3. Run the Web Application Locally
```bash
npm install
npm run dev
# Open http://localhost:3000
```

---

## Project Structure

```text
furward-ai-fundraising/
├── src/
│   ├── app/
│   │   ├── api/score/route.ts         # Live serverless Edge ML REST endpoint (POST /api/score)
│   │   ├── globals.css                # Tropical Sanctuary Civic Ledger design tokens
│   │   ├── layout.tsx                 # Typography (Plus Jakarta Sans + Fraunces) & metadata
│   │   └── page.tsx                   # 5-workspace stateful app + localStorage Sandbox persistence
│   ├── components/
│   │   ├── TopNav.tsx                 # Navigation bar, MYR/USD toggle & clickable Impact Passport
│   │   ├── CoFosterHub.tsx            # Persona-ranked overlooked rescues & Condo Squad leaderboard
│   │   ├── CoFosterDialog.tsx         # Native <dialog> Sandbox checkout, EN/BM appeal & Canvas card
│   │   ├── PassportDialog.tsx         # Persistent donor retention passport & vet update timeline
│   │   ├── PhotoUpliftLab.tsx         # Zero-GPU dark-coat enhancer, split slider & What-If lab
│   │   ├── ShelterCommand.tsx         # 90-day forecast, live intake, Knapsack grant & CSV scorer
│   │   ├── PetFinderWidgetPreview.tsx # Drop-in PetFinder.my widget preview & live API tester
│   │   └── MlObservatory.tsx          # 5-Fold CV Pareto, Visibility-Equity audit & cost simulator
│   ├── lib/
│   │   ├── mlEngine.ts                # Pure TypeScript Edge GBDT evaluator, bandit & ROI optimizer
│   │   ├── photoCv.ts                 # HTML5 Canvas pixel CV extractor & adaptive dark-coat enhancer
│   │   ├── impactCard.ts              # Client-side 1080x1350 PNG Shareable Impact Card renderer
│   │   └── appealGenerator.ts         # Zero-API bilingual English / Bahasa Malaysia appeal NLG
│   └── data/
│       ├── model_artifacts.json       # Exported 45.4 KB Zero-GPU GBDT trees, metrics & priors
│       └── shelter_pets.json          # 12 ML-scored Sandbox Malaysian shelter rescue profiles
├── ml/
│   ├── train_and_export.py            # End-to-end Python training, 5-fold CV & Edge JSON exporter
│   └── build_notebook.py              # Standalone Kaggle Notebook generator
├── notebooks/
│   └── furward_ml_pipeline.ipynb      # 100% standalone, executed Kaggle Notebook with charts
├── public/
│   ├── furward-embed.js               # Zero-dependency drop-in PetFinder.my embed script
│   └── pets/                          # 12 curated Malaysian shelter rescue portraits
├── tests/
│   └── verify_ml_engine.mjs           # Automated Node test suite (Edge ML parity & invariants)
├── docs/
│   ├── 01_project_proposal.md         # Stage 1 problem analysis & architecture proposal
│   ├── 02_design_and_development.md   # Stage 2 design system, QA log & engineering report
│   └── kaggle_writeup.md              # Official English Kaggle Writeup (<= 1,500 words)
├── submission/
│   ├── cover.png                      # Bespoke 1920x1080 16:9 brand cover image
│   ├── subtitles.srt                  # Word-synced English subtitles
│   ├── voiceover_script.md            # Full 6-segment English narration cue sheet
│   ├── video_qa_report.md             # FFmpeg stream specs & keyframe visual QA report
│   └── submission_form.md             # Competition form copy & links
├── scripts/                           # Reproducible TTS, cover & Playwright demo video scripts
├── LICENSE                            # MIT License
└── README.md
```
