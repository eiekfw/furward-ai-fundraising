# Furward: Zero-GPU Edge Machine Learning & Virtual Co-Foster OS for PetFinder.my

**Competition:** PetFinder.my — AI Fur Good (Kaggle Research Hackathon)  
**License:** MIT Open Source  
**Live Demo Website:** https://furward-ai-fundraising.vercel.app  
**GitHub Repository:** https://github.com/eiekfw/furward-ai-fundraising  
**Demo Video (YouTube, 2m 49s):** https://youtu.be/Bu-1SAPvLf0  
**Compliance Statement:** Zero live scraping of `PetFinder.my`. All models train strictly on Kaggle's official historical PetFinder datasets (*Adoption Prediction* & *Pawpularity Contest*) paired with clearly labeled Sandbox shelter records and simulated Malaysian payment flows.

---

## 1. The Problem: Malaysia's Visibility–Cost Paradox

Across PetFinder.my and Malaysian animal shelters, fundraising suffers from two linked structural failures:

1. **The Visibility–Cost Paradox:** Young, photogenic, light-coated pets receive rapid adoption inquiries, while senior rescues, medically complex cases, dark-coated animals, and local Kampung mixed-breed dogs routinely wait over 100 days (`AdoptionSpeed == 4`). This overlooked ~20–30% cohort absorbs an estimated 65–75% of shelter food, boarding, and veterinary expenses—yet receives the fewest online clicks.
2. **The High-Rise Condo Gap & Donation Fatigue:** Hundreds of thousands of pet-loving Malaysians live in high-rise strata apartments where keeping pets (especially dogs) is prohibited. They cannot adopt, yet generic "please donate RM 50" shelter appeals trigger fatigue because donors cannot see *which* animal is most at risk or *how* their ringgit is spent.
3. **AI Cost Barrier:** Grassroots shelters operate month-to-month and cannot afford $100–$300/month GPU servers or commercial LLM/VLM API wrappers.

**Furward** solves all three problems by turning PetFinder.my's historical machine learning signals into an end-to-end **Zero-GPU Predictive Fundraising & Virtual Co-Foster Operating System**.

---

## 2. System Architecture & Four-Model ML Workflow

Furward pairs a reproducible Python training pipeline (`notebooks/furward_ml_pipeline.ipynb` and `ml/train_and_export.py`) with a **pure TypeScript Edge GBDT runtime** (`src/lib/mlEngine.ts`) executing directly inside the user's browser and static edge hosting.

### Model A: Long-Stay Risk & Expected Care Cost Predictor (GBDT Classifier + Regressor)
- **Dataset Schema:** *PetFinder.my Adoption Prediction* (`14,993` rows, 15 tabular + text-length + visual features).
- **Architecture:** Compact pruned `GradientBoostingClassifier` (48 trees, max depth 3) predicting `P(AdoptionSpeed == 4)` (>100-day stay) coupled with a `GradientBoostingRegressor` (44 trees, max depth 3) estimating expected shelter stay-days and Malaysian veterinary/boarding cost (MYR).
- **Explainability:** A calibrated standardized logistic surrogate computes per-pet directional feature attributions (SHAP-style log-odds deltas) so donors and shelter coordinators immediately see *why* a rescue like 7-year-old Kampung dog **Kopi** is flagged high-risk (e.g., age, dark coat bias, orthopedic care).
- **Holdout & 5-Fold CV Pareto Validation:** Holdout **ROC-AUC = `0.7758`**, **PR-AUC = `0.5274`**, **Brier Score = `0.1276`**, **Stay-Days MAE = `26.95 days`**, and **exact Edge vs. `scikit-learn` parity error = `0.000000`**. Across 5-fold stratified CV, Furward's compact Edge GBDT retains near-peak ROC-AUC compared against Logistic Regression, Random Forest (412 KB), and Full-Depth GBDT (368 KB) at ~4% of the footprint.
- **Visibility-Equity & Subgroup Bias Audit:** On holdout data, Furward quantifies adoption-speed disparity across senior pets (48m+), dark-coated rescues, Kampung mixed breeds, and medically needy animals, demonstrating how urgency-weighted routing shifts donor exposure away from popularity bias directly toward underserved rescues.

### Model B: Visual Appeal, Zero-GPU Photo Enhancer & Counterfactual Uplift Studio
- **Dataset Schema:** *PetFinder.my Pawpularity Contest* (`9,912` rows combining all 12 composition flags with 6 pixel-level computer-vision signals).
- **Client-Side Pixel CV & Dark-Coat Enhancer (`src/lib/photoCv.ts`):** When a shelter coordinator drops *any* pet photo into the **Photo Uplift Lab**, HTML5 Canvas extracts 6 quantitative metrics in **< 15 ms** at **$0 server cost** (Laplacian sharpness, luminance, RMS contrast, HSV saturation, center framing, aspect ratio), runs an adaptive dark-coat gamma/shadow recovery + 3×3 unsharp mask enhancer with an interactive **Before/After split-screen slider**, re-measures the enhanced pixels live, and exports a downloadable enhanced photo.
- **Counterfactual "What-If" Simulation:** A serialized 48-tree GBDT regressor (**RMSE = `8.47`**, **MAE = `6.74`**, parity error = `0.000009`) couples with Model A to simulate concrete interventions—quantifying **Pawpularity uplift**, **kennel days saved**, and **projected extra MYR raised**.

### Model C: Donor-Rescue Matcher & Live Online Contextual Bandit Ask Optimizer
- **Condo Co-Foster Matching & Community Squads:** Visitors select their giving persona (*Condo Resident*, *Emergency Vet Hero*, *Senior Kampung Ally*, or *Long-Stay Champion*), dynamically re-ranking rescues by `P(Long-Stay) × Unfunded Medical Gap + Persona Affinity`, and credit Malaysian Condo/Campus Rescue Squads toward a collective RM 500 bonus kibble pool.
- **Online Thompson Sampling Ask Optimization:** A Beta-Binomial contextual bandit optimizes across four milestone-linked tiers (`RM 15` meals, `RM 45` vaccines, `RM 120` bloodwork, `RM 300` surgery) and **updates its live Beta posterior (`alpha += 1`) on every Sandbox checkout** (persisted in `localStorage` and observable live in the ML Observatory).
- **Offline Simulation Result:** Across `3,200` simulated donor sessions calibrated to Malaysian nonprofit benchmarks, Thompson Sampling generated **RM 34,110 vs. RM 28,800** for a static RM 45 baseline—a **`+18.4%` fundraising revenue lift**.

### Model D: 90-Day Cash-Flow Forecaster, Prescriptive Grant Optimizer & Batch CSV Scorer
- Aggregates survival-weighted expected stay integrals (`∫ S(t) dt` over Days 15–90) multiplied by Malaysian shelter food/boarding and veterinary benchmarks across the entire roster.
- Adds a **Prescriptive Corporate Grant Budget Allocator (Marginal-ROI Knapsack Optimizer)** that allocates CSR budgets (`RM 500–RM 4,500`) to maximize medical milestones unlocked and shelter days saved per ringgit vs. equal-split and newest-first baselines.
- Supports **client-side Batch CSV Roster Scoring** (< 5 ms in-browser) with prioritized CSV export plus a **Zero-API Bilingual (English + Bahasa Malaysia) Volunteer Appeal Generator** (`src/lib/appealGenerator.ts`) for WhatsApp and Instagram at **$0.00 LLM cost**.

---

## 3. Product Experience, Community Engagement & PetFinder.my Integration

Furward is built as a complete, responsive 5-workspace Next.js 15 application:

1. **Co-Foster Hub & Sandbox Checkout:** Visitors browse ML-ranked overlooked rescues with transparent itemized veterinary ledgers, toggle a simulated **2× Community Sponsor Match Pool**, complete an instant Sandbox checkout (`FPX`, `Touch 'n Go eWallet`, or `Test Card`), and immediately download a **1080×1350 PNG Shareable Impact Card** rendered client-side via HTML5 Canvas (`src/lib/impactCard.ts`) for WhatsApp and Instagram Stories.
2. **Photo Uplift Lab:** Interactive photo upload + instant pixel CV diagnostics + What-If counterfactual sliders.
3. **Shelter Command Center:** 90-day cash-flow deficit curves, automated campaign triage queue, and live intake ML scoring.
4. **Drop-In PetFinder.my Widget & Live Edge REST API (`POST /api/score`):** Ships a real standalone `/furward-embed.js` script plus a live serverless Edge scoring endpoint (`POST /api/score`) testable directly inside the UI, letting PetFinder.my integrate Furward with zero backend overhaul.
5. **Co-Foster Impact Passport & ML Observatory:** Clicking the top-nav Passport badge opens the donor's persistent milestone history, vet-update timeline, and recurring monthly impact projection; the Observatory displays 5-fold CV Pareto tables, Visibility-Equity subgroup audits, live Bandit posteriors, and the Cost-per-1k-MAU simulator.

---

## 4. Economic Practicality: Cost per 1,000 Users Breakdown

A fundraising tool that burns donor money on cloud GPUs defeats its own mission. By serializing all 140 trained GBDT trees, attribution scalers, and bandit priors into a single **`45.4 KB` JSON artifact** (`src/data/model_artifacts.json`) and running pixel CV + Impact Card generation directly in the user's browser, Furward eliminates GPU servers and commercial LLM APIs entirely.

| Architecture Component | Furward (Zero-GPU Edge) | Cloud GPU Vision Server (T4) | Commercial VLM/LLM API Wrapper |
|---|---:|---:|---:|
| **ML Inference Compute** | **$0.00** (Browser/Edge TS, <1 ms) | ~$285.00/mo fixed node | ~$39.60 / 1k MAU (per-token calls) |
| **Photo CV & Card Rendering** | **$0.00** (HTML5 Canvas) | Included in GPU node | ~$18.00 / 1k MAU (vision tokens) |
| **Static Edge CDN + Lightweight DB** | **~$0.24 / 1k MAU** | ~$1.40 / 1k MAU | ~$1.20 / 1k MAU |
| **Estimated Cost at 25,000 MAU** | **~$11.20 / month ($0.45 / 1k)** | **~$320.00 / month ($12.80 / 1k)** | **~$1,145.00 / month ($45.80 / 1k)** |
| **Small Shelter Tier (≤ 5,000 MAU)** | **$0.00 – $1.20 / month (Free Tier)** | ~$292 / month | ~$225 / month |

Even at 25,000 monthly active users, Furward reduces operating costs by **~99%** compared to commercial VLM/LLM API stacks, keeping every possible ringgit directed to animal care.

---

## 5. Reproducibility & Open-Source Delivery

1. **Run the Notebook:** Execute `notebooks/furward_ml_pipeline.ipynb` (or `python ml/train_and_export.py`) end-to-end. On Kaggle, attach `petfinder-adoption-prediction` and `petfinder-pawpularity-score` under `/kaggle/input/`; locally, the script uses its deterministic published-distribution fallback and regenerates `src/data/model_artifacts.json` (`45.4 KB`) and `src/data/shelter_pets.json` with verified parity (`< 1e-5`).
2. **Run the Web App:** `npm install && npm run build && npm start` launches the complete interactive system locally or deploys in one click to Vercel / Cloudflare Pages under the **MIT License**.

*Furward turns PetFinder.my's richest machine learning signals into measurable shelter sustainability—moving every overlooked rescue furward.*
