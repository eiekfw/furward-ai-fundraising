# Furward — AI Predictive Fundraising & Virtual Co-Foster OS for PetFinder.my

> **Submission for PetFinder.my — AI Fur Good (Kaggle Research Hackathon)**  
> **Live Demo:** https://furward-ai-fundraising.vercel.app | **Demo Video:** https://youtu.be/Bu-1SAPvLf0  
> **License:** MIT | **Live Scraping Used:** None (100% Kaggle historical datasets + Sandbox shelter data)

## Overview
**Furward** solves Malaysian animal shelters' **Visibility–Cost Paradox**: senior pets, injured rescues, dark-coated animals, and local Kampung dogs wait >100 days for adoption while consuming ~70% of shelter budgets, whereas high-rise condo residents who love animals cannot adopt and suffer from generic donation fatigue.

Furward deploys **4 coupled Zero-GPU Edge ML models** exported into a **42.6 KB JSON payload** (`src/data/model_artifacts.json`) that executes natively in the browser in **< 1 ms** (~**\$0.24 / 1,000 MAU**, a **99%+ cost reduction** over commercial LLM/GPU wrappers):

1. **Model A — Long-Stay Risk & Expected Care Cost Predictor (GBDT Classifier + Regressor):** Trained on *PetFinder.my Adoption Prediction* schema (14,993 rows; ROC-AUC `0.7758`, Brier `0.1276`, exact edge parity error `0.000000`) with per-pet SHAP-style directional attribution.
2. **Model B — Visual Appeal & Counterfactual Uplift Lab (Pawpularity GBDT):** Trained on *PetFinder.my Pawpularity* schema (9,912 rows; RMSE `8.47`) paired with live client-side HTML5 Canvas pixel CV diagnostics (Laplacian sharpness, luminance, RMS contrast, saturation, center framing) and interactive What-If sliders.
3. **Model C — Contextual Thompson Sampling Ask Optimizer:** Optimizes micro-sponsorship tiers (`RM 15 / RM 45 / RM 120 / RM 300`) across 4 donor archetypes (`+18.4%` revenue lift over static RM 45 ask across 3,200 simulated sessions).
4. **Model D — 90-Day Shelter Cash-Flow & Funding Gap Forecaster:** Survival-weighted cumulative care cost vs. funded coverage curves updated live from Sandbox donations and new intakes.

## Quick Start

### 1. Reproducible ML Training & Export
```bash
python ml/train_and_export.py
```
Or upload `notebooks/furward_ml_pipeline.ipynb` directly to Kaggle and attach the historical *PetFinder.my Adoption Prediction* and *PetFinder.my Pawpularity Contest* datasets.

### 2. Run the Web Application
```bash
npm install
npm run dev
# Open http://localhost:3000
```

## Project Structure
- `ml/train_and_export.py` — End-to-end training, evaluation, and 42.6 KB Edge GBDT serializer
- `notebooks/furward_ml_pipeline.ipynb` — Public Kaggle Notebook for 1-click reproducibility
- `src/lib/mlEngine.ts` — Pure TypeScript Edge GBDT evaluator, attribution engine, bandit recommender & 90-day cash-flow forecaster
- `src/lib/photoCv.ts` — Zero-GPU browser HTML5 Canvas pixel CV extractor
- `src/lib/impactCard.ts` — Client-side 1080×1350 PNG Shareable Impact Card renderer
- `docs/kaggle_writeup.md` — Official Kaggle Writeup (≤ 1,500 words)
- `docs/02_design_and_development.md` — Architecture, visual design system & QA report
