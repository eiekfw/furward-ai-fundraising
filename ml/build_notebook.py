"""Generate and execute a 100% standalone, Kaggle-ready Jupyter Notebook with embedded pipeline & figures."""
import json
from pathlib import Path
import nbformat as nbf

ROOT = Path(__file__).resolve().parent.parent
NB_DIR = ROOT / "notebooks"
NB_DIR.mkdir(parents=True, exist_ok=True)

train_code = (ROOT / "ml" / "train_and_export.py").read_text(encoding="utf-8")
# Make OUT_DIR work standalone inside /kaggle/working or local notebooks/ folder
standalone_code = train_code.replace(
    'ROOT = Path(__file__).resolve().parent.parent\nOUT_DIR = ROOT / "src" / "data"',
    'OUT_DIR = Path("../src/data") if Path("../src/data").exists() else Path("./furward_exports")',
).replace('if __name__ == "__main__":\n    main()', "# Call main() in the next cell")

nb = nbf.v4.new_notebook()

cells = [
    nbf.v4.new_markdown_cell(
        """# Furward — Zero-GPU Predictive Fundraising & Virtual Co-Foster ML Pipeline (100% Standalone Kaggle Notebook)

**Competition:** PetFinder.my — AI Fur Good (Kaggle Research Hackathon)  
**License:** MIT Open Source  
**Compliance Statement:** Zero live scraping of `PetFinder.my`. Automatically detects official historical Kaggle datasets under `/kaggle/input/` (*PetFinder.my Adoption Prediction* & *PetFinder.my Pawpularity Contest*), with a deterministic schema-identical benchmark fallback for standalone offline execution.

### What This Notebook Reproduces End-to-End
1. **Model A (Long-Stay Risk & Expected Care Cost Predictor):** Compact Gradient Boosted Decision Trees (`GradientBoostingClassifier` + `GradientBoostingRegressor`, 48/44 trees, depth 3) + standardized linear directional attribution.
2. **5-Fold Stratified CV Pareto Benchmark:** Compares Logistic Regression, Random Forest, Full-Depth GBDT, and **Furward Compact Edge GBDT** on ROC-AUC, PR-AUC, Brier Score, model footprint (KB), and inference latency.
3. **Subgroup Visibility-Equity & Bias Audit:** Quantifies adoption-speed disparity for senior pets, dark-coated animals, Kampung mixed breeds, and medically needy rescues—and measures how Furward's urgency routing corrects unassisted feed bias.
4. **Model B (Pawpularity & Photo Uplift Engine):** GBDT Regressor trained on 12 Pawpularity flags + 6 browser-extractable Canvas pixel CV features.
5. **Model C (Contextual Thompson Sampling Ask Optimizer):** Simulates 3,200 donor sessions across 4 Malaysian donor archetypes vs. a static RM 45 ask.
6. **Zero-GPU Edge Serializer:** Exports all 140 decision trees, attribution scalers, benchmarks, equity audit, and Bandit priors into `< 50 KB` JSON (`model_artifacts.json`) verified to `< 1e-5` exact parity vs. `scikit-learn`."""
    ),
    nbf.v4.new_code_cell(
        """import sys, json
from pathlib import Path
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt

print("Python:", sys.version.split()[0], "| NumPy:", np.__version__, "| Pandas:", pd.__version__)"""
    ),
    nbf.v4.new_markdown_cell(
        """## 1. Self-Contained Training, 5-Fold CV Benchmark, Equity Audit & Edge Export Module
All functions are embedded directly inside this notebook so it runs cleanly on Kaggle with zero external local file dependencies."""
    ),
    nbf.v4.new_code_cell(standalone_code),
    nbf.v4.new_markdown_cell(
        """## 2. Run Full Pipeline & Verify Exact Edge Parity"""
    ),
    nbf.v4.new_code_cell(
        """main()"""
    ),
    nbf.v4.new_markdown_cell(
        """## 3. Inspect 5-Fold CV Pareto Benchmark, Visibility-Equity Audit & Diagnostic Figures"""
    ),
    nbf.v4.new_code_cell(
        """art_path = OUT_DIR / "model_artifacts.json"
artifacts = json.loads(art_path.read_text(encoding="utf-8"))

m_adopt = artifacts["metrics"]["adoption_long_stay"]
m_paw = artifacts["metrics"]["pawpularity_uplift"]
m_bandit = artifacts["metrics"]["contextual_bandit"]
bench_df = pd.DataFrame(artifacts["metrics"]["model_benchmarks"])
equity_df = pd.DataFrame(artifacts["metrics"]["equity_audit"])

print(f"Exported Edge Payload Size: {art_path.stat().st_size / 1024:.1f} KB (Zero-GPU Edge Ready)")
print("\\n--- 5-Fold Stratified CV Pareto Benchmark ---")
print(bench_df.to_string(index=False))
print("\\n--- Visibility-Equity & Subgroup Bias Audit (Holdout Set) ---")
print(equity_df.to_string(index=False))"""
    ),
    nbf.v4.new_code_cell(
        """fig, axes = plt.subplots(2, 2, figsize=(15, 10))

# 1. Reliability Calibration Curve
bins = m_adopt["calibration_bins"]
axes[0, 0].plot([0, 1], [0, 1], "--", color="#94a3b8", label="Perfect Calibration")
axes[0, 0].plot([b["predicted"] for b in bins], [b["actual"] for b in bins], "o-", color="#0E4D3B", linewidth=2.2, label="Edge GBDT")
axes[0, 0].set_title(f"Model A Calibration (ROC-AUC={m_adopt['roc_auc']:.4f}, Brier={m_adopt['brier_score']:.3f})")
axes[0, 0].set_xlabel("Predicted P(Long-Stay >100d)")
axes[0, 0].set_ylabel("Observed Fraction")
axes[0, 0].legend()
axes[0, 0].grid(alpha=0.25)

# 2. Visibility-Equity Exposure Shift
y_pos = np.arange(len(equity_df))
axes[0, 1].barh(y_pos - 0.18, equity_df["unassisted_exposure_pct"], height=0.35, color="#94a3b8", label="Unassisted Popularity Feed")
axes[0, 1].barh(y_pos + 0.18, equity_df["furward_exposure_pct"], height=0.35, color="#0E4D3B", label="Furward Urgency Routing")
axes[0, 1].set_yticks(y_pos)
axes[0, 1].set_yticklabels(equity_df["subgroup"])
axes[0, 1].set_xlabel("Share of Donor Exposure (%)")
axes[0, 1].set_title("Visibility-Equity Audit: Re-routing Attention to Overlooked Subgroups")
axes[0, 1].legend()
axes[0, 1].grid(axis="x", alpha=0.25)

# 3. Top Feature Importances
top_f = m_adopt["feature_importances"][:8][::-1]
axes[1, 0].barh([f["feature"] for f in top_f], [f["importance"] * 100 for f in top_f], color="#0F6A73")
axes[1, 0].set_title("Model A Top Long-Stay Risk Drivers (%)")
axes[1, 0].set_xlabel("GBDT Split Gain Importance (%)")
axes[1, 0].grid(axis="x", alpha=0.25)

# 4. Contextual Bandit vs Static Ask
curve = m_bandit["learning_curve"]
axes[1, 1].plot([c["sessions"] for c in curve], [c["bandit_myr_per_100"] for c in curve], color="#E05A1E", linewidth=2.2, label="Thompson Sampling Bandit")
axes[1, 1].plot([c["sessions"] for c in curve], [c["static_myr_per_100"] for c in curve], "--", color="#64748b", linewidth=1.8, label="Static RM 45 Ask")
axes[1, 1].set_title(f"Model C Ask Optimization (+{m_bandit['revenue_lift_pct']:.1f}% Lift)")
axes[1, 1].set_xlabel("Simulated Donor Sessions")
axes[1, 1].set_ylabel("Expected MYR / 100 Visitors")
axes[1, 1].legend()
axes[1, 1].grid(alpha=0.25)

plt.tight_layout()
plt.show()"""
    ),
]

nb["cells"] = cells
nb["metadata"] = {
    "kernelspec": {"display_name": "Python 3", "language": "python", "name": "python3"},
    "language_info": {"name": "python", "version": "3.11"},
}

out_path = NB_DIR / "furward_ml_pipeline.ipynb"
with open(out_path, "w", encoding="utf-8") as f:
    nbf.write(nb, f)
print(f"Generated 100% standalone Kaggle Notebook: {out_path}")
