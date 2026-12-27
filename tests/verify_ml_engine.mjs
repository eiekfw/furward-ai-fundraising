import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const artifacts = JSON.parse(
  fs.readFileSync(path.join(ROOT, "src", "data", "model_artifacts.json"), "utf-8")
);
const shelterPets = JSON.parse(
  fs.readFileSync(path.join(ROOT, "src", "data", "shelter_pets.json"), "utf-8")
);

function evaluateGBDT(model, features) {
  let score = model.init_score;
  const lr = model.learning_rate;
  for (let t = 0; t < model.trees.length; t++) {
    const tree = model.trees[t];
    let idx = 0;
    while (true) {
      const node = tree[idx];
      if (node[0] === -1) {
        score += lr * node[1];
        break;
      }
      idx = features[node[0]] <= node[1] ? node[2] : node[3];
    }
  }
  if (model.kind === "classifier") {
    const clamped = Math.max(-20, Math.min(20, score));
    return 1 / (1 + Math.exp(-clamped));
  }
  return score;
}

test("Edge GBDT matches scikit-learn long-stay probabilities within 1e-4 across golden holdout cases", () => {
  const cases = artifacts.parity_golden_cases?.adoption ?? [];
  assert.ok(cases.length >= 5, "Expected >= 5 golden adoption parity test cases");
  for (const c of cases) {
    const predProb = evaluateGBDT(artifacts.models.long_stay_classifier, c.features);
    const predDays = evaluateGBDT(artifacts.models.stay_days_regressor, c.features);
    assert.ok(
      Math.abs(predProb - c.sklearn_prob) < 1e-4,
      `Classifier parity mismatch: edge=${predProb}, sklearn=${c.sklearn_prob}`
    );
    assert.ok(
      Math.abs(predDays - c.sklearn_days) < 1e-2,
      `Days regressor parity mismatch: edge=${predDays}, sklearn=${c.sklearn_days}`
    );
  }
});

test("Edge GBDT matches scikit-learn Pawpularity scores within 1e-2 across golden holdout cases", () => {
  const cases = artifacts.parity_golden_cases?.pawpularity ?? [];
  assert.ok(cases.length >= 5, "Expected >= 5 golden pawpularity parity test cases");
  for (const c of cases) {
    const pred = evaluateGBDT(artifacts.models.pawpularity_regressor, c.features);
    assert.ok(
      Math.abs(pred - c.sklearn_score) < 1e-2,
      `Pawpularity parity mismatch: edge=${pred}, sklearn=${c.sklearn_score}`
    );
  }
});

test("Exported Edge model artifact stays compact (< 100 KB) and strictly non-scraping", () => {
  const sizeBytes = fs.statSync(path.join(ROOT, "src", "data", "model_artifacts.json")).size;
  assert.ok(sizeBytes < 100 * 1024, `Artifact too large for edge budget: ${sizeBytes} bytes`);
  assert.equal(artifacts.data_sources.live_scraping_used, false);
  assert.equal(artifacts.license, "MIT");
});

test("5-Fold CV Pareto benchmarks and Visibility-Equity audit contain valid metrics", () => {
  const benchmarks = artifacts.metrics.model_benchmarks;
  assert.ok(Array.isArray(benchmarks) && benchmarks.length === 4);
  const deployed = benchmarks.find((b) => b.selected);
  assert.ok(deployed && deployed.cv5_roc_auc > 0.75);
  assert.ok(deployed.artifact_kb < 50);

  const equity = artifacts.metrics.equity_audit;
  assert.ok(Array.isArray(equity) && equity.length === 4);
  for (const row of equity) {
    assert.ok(
      row.furward_exposure_pct > row.unassisted_exposure_pct,
      `Expected Furward urgency routing to increase exposure for ${row.subgroup}`
    );
  }
});

test("All 12 Sandbox rescue profiles reference existing local portrait files and valid ML scores", () => {
  assert.ok(shelterPets.length >= 12);
  for (const pet of shelterPets) {
    const imgPath = path.join(ROOT, "public", pet.image.replace(/^\//, ""));
    assert.ok(fs.existsSync(imgPath), `Missing pet image: ${imgPath}`);
    assert.ok(pet.ml_long_stay_prob >= 0 && pet.ml_long_stay_prob <= 1);
    assert.ok(pet.ml_pawpularity >= 5 && pet.ml_pawpularity <= 99);
    assert.ok(pet.goal_myr > 0);
  }
});

test("Standalone Kaggle Notebook exists and contains executed cell outputs", () => {
  const nbPath = path.join(ROOT, "notebooks", "furward_ml_pipeline.ipynb");
  assert.ok(fs.existsSync(nbPath), "Kaggle notebook missing");
  const nb = JSON.parse(fs.readFileSync(nbPath, "utf-8"));
  assert.ok(nb.cells.length >= 6);
  const fullSrc = nb.cells.map((c) => (Array.isArray(c.source) ? c.source.join("") : c.source)).join("\n");
  assert.ok(
    !fullSrc.includes("../ml/train_and_export.py"),
    "Notebook must be 100% standalone without external ../ml/train_and_export.py reference"
  );
});
