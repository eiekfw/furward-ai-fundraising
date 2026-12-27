# PetFinder.my — AI Fur Good: Official Submission Form Copy

> Copy-paste ready Markdown formatted cleanly for **Kaggle Writeup / Submission Form**, **YouTube Description**, and **GitHub Repository Setup**.

---

## 1. Project Links (Ready to Paste)
- **Live Demo Website (Public Vercel Production):** https://furward-ai-fundraising.vercel.app
- **GitHub Repository (MIT Open Source):** https://github.com/eiekfw/furward-ai-fundraising
- **Demo Video (YouTube, 1080p, 2m 49s):** https://youtu.be/Bu-1SAPvLf0
- **Live Edge Scoring API Endpoint:** https://furward-ai-fundraising.vercel.app/api/score
- **Public Kaggle Notebook:** `notebooks/furward_ml_pipeline.ipynb` (attached in Kaggle Writeup & GitHub)

---

## 2. Recommended Demo Video Titles (YouTube / Kaggle)
1. **Furward — Zero-GPU Predictive Fundraising & Virtual Co-Foster OS for PetFinder.my (AI Fur Good)** *(Recommended)*
2. **Furward: 45 KB Edge ML That Funds Malaysia's Overlooked Shelter Rescues at $0.24 / 1k MAU**
3. **Solving Malaysia's Shelter Visibility–Cost Paradox with Zero-GPU Edge ML | Furward for PetFinder.my**

---

## 3. Project Tagline / Short Pitch (≤ 140 chars)
> Zero-GPU edge ML fundraising OS predicting >100-day shelter stays, enhancing dark-coat photos in-browser, and turning condo lovers into co-fosters.

---

## 4. Official Kaggle / Platform Submission Description (Markdown)

### Inspiration & Problem Statement
Across **PetFinder.my** and Malaysian animal shelters, online fundraising faces a severe **Visibility–Cost Paradox**: young, photogenic pets get adopted within days, while senior pets, injured animals, dark-coated rescues, and local Kampung mixed-breed dogs wait **over 100 days (`AdoptionSpeed == 4`)** and consume roughly **70% of shelter food and veterinary budgets**. Meanwhile, hundreds of thousands of pet-loving Malaysians live in pet-free high-rise condos—they want to help, cannot adopt, and experience donation fatigue from generic appeals. Finally, grassroots shelters cannot afford cloud GPU servers or commercial LLM/VLM API bills.

### What Furward Does
**Furward** is an open-source (**MIT License**) **Predictive Fundraising & Virtual Co-Foster Operating System** trained strictly on Kaggle's historical PetFinder datasets (*PetFinder.my Adoption Prediction* and *PetFinder.my Pawpularity Contest*) with **zero live scraping of PetFinder.my**.

All 4 interconnected machine learning engines compile into a single **`45.4 KB` JSON Edge artifact** executing natively in the browser and serverless edge in **`< 1 ms`** at **`$0.00` GPU cost (~`$0.24 / 1,000 MAU`)**:

1. **Model A — Long-Stay Risk & Care-Cost Predictor (`GradientBoostingClassifier` + `Regressor`):**
   - Predicts `P(AdoptionSpeed == 4)` (>100-day stay) and expected care cost (MYR) with per-pet **SHAP-style directional feature attributions**.
   - **Validation:** Holdout **ROC-AUC `0.7758`** (**5-Fold Stratified CV `0.7843`**), **PR-AUC `0.5274`**, **Brier `0.1276`**, verified to **`0.000000` max parity error** vs. `scikit-learn`.
2. **Model B — Live Browser Photo Enhancer & Counterfactual Uplift Lab (`Pawpularity GBDT` + HTML5 Canvas CV):**
   - Extracts 6 quantitative pixel-level CV metrics (Laplacian sharpness, luminance, RMS contrast, HSV saturation, center framing, aspect ratio) in-browser and runs an **adaptive dark-coat shadow & 3×3 unsharp mask enhancer** with a live **Before / After split-screen slider** and downloadable enhanced photo.
   - Couples with What-If counterfactual sliders to quantify **Pawpularity uplift**, **kennel days saved**, and **projected extra MYR raised** (**RMSE `8.47`**, **MAE `6.74`**).
3. **Model C — Condo Co-Foster Matcher & Live Online Contextual Bandit (`Thompson Sampling`):**
   - Pairs condo animal lovers with overlooked rescues, credits **Malaysian Condo & Campus Rescue Squads**, optimizes micro-sponsorship tiers (`RM 15 / 45 / 120 / 300`) for a **`+18.4%` fundraising lift** over static RM 45 asks, and **updates its Beta posterior (`alpha += 1`) live on every Sandbox checkout**.
   - Generates **Zero-API Bilingual (English + Bahasa Malaysia) WhatsApp / Instagram Appeals**, a **1080×1350 PNG Shareable Story Impact Card**, and tracks retention inside **My Condo Co-Foster Impact Passport**.
4. **Model D — 90-Day Shelter Cash-Flow Forecaster, Prescriptive Grant Optimizer & Batch CSV Scorer:**
   - Projects survival-weighted 30/60/90-day care deficits live, allocates corporate/CSR grants via a **Marginal-ROI Knapsack Optimizer** (unlocking up to **4× more milestones** than naive equal splitting), and batch-scores shelter CSV spreadsheets locally in **`< 1 ms`**.
5. **Drop-In PetFinder.my Widget & Live Edge REST API (`POST /api/score`):**
   - Ships a zero-dependency `/furward-embed.js` script and live serverless scoring endpoint (`~1 ms` server latency) for seamless PetFinder.my integration without backend overhauls.

### Category Award Alignment
- **Low-Cost Deployment Award:** **`45.4 KB`** serialized GBDT trees + browser Canvas CV/enhancer + zero-API bilingual NLG → **`~$0.24 / 1,000 MAU`** (**~99% cheaper** than commercial VLM/LLM wrappers).
- **Community Engagement Award:** Condo Rescue Squad leaderboard challenge, 2× Partner Match Pool, zero-API English/Bahasa Malaysia WhatsApp appeals, downloadable Canvas Story Impact Cards, and persistent Co-Foster Impact Passport.
- **Premium Features Award:** Real-time browser dark-coat Canvas photo enhancer with Before/After split-screen pixel re-scoring, Prescriptive Knapsack Grant Allocator, Batch CSV Roster Scorer, Visibility-Equity Subgroup Bias Audit, and live `POST /api/score` Edge API.

### Reproducibility & Compliance
- **Public Kaggle Notebook:** `notebooks/furward_ml_pipeline.ipynb` (100% standalone, pre-executed with 5-Fold CV Pareto table, Visibility-Equity audit, and diagnostic Matplotlib plots).
- **Automated Verification Suite:** `npm test` (6/6 automated tests verifying exact TypeScript vs. `scikit-learn` parity `< 1e-4`, payload budget, zero-scraping flag, and standalone notebook integrity).
- **License:** MIT Open Source. Zero live scraping; all checkout & shelter profiles clearly labeled as Sandbox test data.
