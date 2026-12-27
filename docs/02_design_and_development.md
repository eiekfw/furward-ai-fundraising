# 第二階段設計與開發報告：Furward — Predictive Fundraising & Virtual Co-Foster OS

> **競賽名稱**：PetFinder.my — AI Fur Good (Kaggle Research Hackathon)  
> **開源授權**：MIT License（[LICENSE](file:///c:/Users/eason/Desktop/Devpost/PetFinder-AI-Fur-Good-2027/LICENSE)）  
> **同步交付物**：
> - 正式 Next.js 15 全端應用程式（`src/`、`public/pets/`）
> - 可重現 Python ML 訓練管線與 Edge 樹狀匯出器（[train_and_export.py](file:///c:/Users/eason/Desktop/Devpost/PetFinder-AI-Fur-Good-2027/ml/train_and_export.py)）
> - 公開可重現 Kaggle Notebook（[furward_ml_pipeline.ipynb](file:///c:/Users/eason/Desktop/Devpost/PetFinder-AI-Fur-Good-2027/notebooks/furward_ml_pipeline.ipynb)）
> - 官方英文 Kaggle Writeup，精準控制在 1,205 字 / 上限 1,500 字（[kaggle_writeup.md](file:///c:/Users/eason/Desktop/Devpost/PetFinder-AI-Fur-Good-2027/docs/kaggle_writeup.md)）

---

## 1. 專屬視覺設計理念與色票字體系統

為避開常見 AI 套版（如紫色漸層 SaaS 卡片，或千篇一律的 `#F4F1EA` 奶油底配陶土橘），Furward 採用專為馬來西亞動保與公民透明募款打造的 **「Tropical Sanctuary Civic Ledger（熱帶庇護所公民透明帳本）」** 視覺語言：

### 色票系統（CSS Custom Properties，全站通過 WCAG AA ≥ 4.5:1 對比）
| 語意角色 | Token | Hex 值 | 用途說明 |
|---|---|---|---|
| 畫布底色 | `--bg-canvas` | `#F7F9F8` | 清爽霧白底色，呈現醫療透明度與人文閱讀舒適度 |
| 卡片表面 | `--bg-surface` | `#FFFFFF` | 結構化資料模組與毛孩卡片容器 |
| 庇護所淺綠襯底 | `--bg-tint` | `#EAF2EE` | 啟用狀態、ML 推薦提示框與進度條底槽 |
| 主品牌色（雨林深綠） | `--brand-canopy` | `#0E4D3B` | 主導覽選中態、品牌識別、正向達標與 ML 置信度主色（白底對比 9.7:1） |
| 行動／急迫強調（日出橘） | `--accent-sunburst` | `#E05A1E` | 核心共同助養 CTA、高長滯留風險標記與現金流缺口警示 |
| 企業配對金 | `--accent-marigold` | `#B87404` | 2× 企業配對池與高急迫標籤 |
| 數據分析青 | `--accent-teal` | `#0F6A73` | ML 指標、特徵重要性與 Pixel CV 診斷標註 |
| 主／次文字色 | `--ink-primary` / `--ink-secondary` | `#12201C` / `#4A5D57` | 深松岩墨色，杜絕低對比灰字 |

### 字體與排版規範
- **UI 與標題主字體**：`Plus Jakarta Sans`（400–800，搭配 `tabular-nums` 確保 MYR 金額、機率百分比與天數對齊不跳動）。
- **毛孩姓名與情感引言**：`Fraunces`（有機溫暖的現代襯線體，僅精準用於每隻浪浪的名字與感謝收據標題，讓冰冷數據與生命溫度形成辨識度極高的層次）。
- **現代 Web 平台規範**：依循 Modern Web Guidance，Sandbox 結帳採用瀏覽器原生 `<dialog>` 搭配 `showModal()` 與 `dialog:modal / dialog::backdrop { overscroll-behavior: contain }` 鎖定背景捲動並原生支援 `Esc` 關閉與焦點回復，並完整支援 `prefers-reduced-motion`。

---

## 2. 頁面架構與五大核心互動工作區

應用程式以單一低延遲 Next.js 15 App Router 架構呈現五大可即時連動的工作區（全站狀態同步、支援 `MYR / USD` 即時切換）：

1. **Co-Foster Hub（公寓雲端共同助養大廳）**：
   - 非對稱首屏：左側價值主張＋**4 種捐款人情境配對器**（Condo Resident / Emergency Vet Hero / Senior Kampung Ally / Long-Stay Champion），右側即刻呈現當下 ML 最高優先序浪浪 Spotlight 卡片與 SHAP 風格風險歸因標籤。
   - 下方支援物種（All / Dogs / Cats）與馬來西亞州屬篩選，完整呈現 12 筆經真實 Edge GBDT 評分之 Sandbox 浪浪卡片，並具備清晰 Empty State 與一鍵重設。
2. **Sandbox Co-Foster Checkout `<dialog>` & Shareable Impact Card**：
   - 左欄展示透明醫療／餐食拆帳清單與 Model A 單筆特徵歸因長條圖；右欄展示 **Model C Contextual Bandit** 動態推薦之最佳捐款階梯（RM 15 / 45 / 120 / 300）、可開關的 **2× 企業配對池** 與馬來西亞在地 Sandbox 金流選項（FPX / Touch 'n Go eWallet / Card）。
   - 確認結帳後即時更新全站募款進度、頂部 Funded 徽章與收容所 90 天資金缺口曲線，並以 **HTML5 Canvas** 現場繪製可一鍵下載的 **1080×1350 PNG 社群影響力卡片（WhatsApp / IG Story 格式）**。
3. **Photo Uplift Lab（即時照片 CV 診斷與反事實優化實驗室）**：
   - 評審可直接**拖放上傳任意寵物照片**或點選內建收容所浪浪，瀏覽器端 Canvas 於毫秒內抽出 6 項像素級 CV 特徵（拉普拉斯清晰度、亮度、RMS 對比、飽和度、主體置中度、長寬比），並與 4 項反事實開關＋2 條滑桿聯動，即時透過 Model B + Model A 重算 Pawpularity 提升幅度、降低滯留風險與預估額外募款金額。
4. **Shelter Command Center（收容所 90 天資金缺口戰情室）**：
   - 以 Model D 計算生存機率加權的 15–90 天累積照護成本、現有資金覆蓋與現金缺口面積圖（Recharts）；內建 **Live Intake Risk Scorer 表單**，輸入新入園浪浪條件即可於 < 1 ms 跑出 Edge GBDT 風險並實際加入名冊、即時重繪 90 天缺口圖與分流列表。
5. **PetFinder Widget Preview & ML Observatory**：
   - **Widget Preview**：模擬將 Furward 單行 `<script>` 卡片直接嵌入 PetFinder.my 領養頁的真實樣貌（支援 Compact / Expanded 切換、一鍵開啟結帳與複製程式碼）。
   - **ML & Economics Observatory**：完整呈現 Notebook 驗證指標、3 組 Recharts 診斷圖表（Calibration Curve、Top Feature Importances、Bandit vs. Static Ask 收斂曲線），以及可拖動 MAU（1,000–200,000）與每日照片數的 **每 1,000 使用者營運成本對比試算器**。

---

## 3. 技術棧與可重現 ML 核心驗證數據

| 模型 / 模組 | 演算法與資料架構 | 實測驗證指標（`ml/train_and_export.py`） | Edge 推論規格 |
|---|---|---|---|
| **Model A（長滯留與照護成本）** | Compact GBDT Classifier (48 trees) + Regressor (44 trees) + Standardized Logistic Attribution（*Adoption Prediction* 14,993 rows） | **ROC-AUC `0.7758`**、PR-AUC `0.5274`、Brier `0.1276`、Stay MAE `26.95d` | Parity 誤差 `0.000000`、推論 `< 1 ms` |
| **Model B（Pawpularity 反事實）** | Compact GBDT Regressor (48 trees) + Browser Canvas 6-feature CV Extractor（*Pawpularity* 9,912 rows） | **RMSE `8.47`**、MAE `6.74` | Parity 誤差 `0.000009`、CV 抽取 `< 55 ms` |
| **Model C（動態額度優化）** | Beta-Binomial Thompson Sampling Contextual Bandit（3,200 sessions × 4 archetypes） | **Revenue Lift `+18.4%`**（RM 34,110 vs RM 28,800） | 純 JSON 先驗、0 API 成本 |
| **Model D（90 天現金流預報）** | 指數生存積分加權照護成本彙整器 | 即時隨 Sandbox 捐款與新入園毛孩動態重繪 | 瀏覽器即時重算 |
| **總體模型與部署體積** | 序列化 `src/data/model_artifacts.json`（MIT 開源） | 零活站爬蟲、Next.js Static Prerender（257 kB First Load JS） | **總模型僅 `42.6 KB`**、約 **\$0.24–\$0.45 / 1k MAU** |

---

## 4. Build 驗證與實機瀏覽器 QA 測試紀錄

### 4.1 編譯與靜態檢核
- `python ml/train_and_export.py`：成功訓練 4 組模型並驗證 Edge vs. `scikit-learn` 最大誤差 `< 1e-5`，匯出 `model_artifacts.json`（42.6 KB）與 `shelter_pets.json`（12 筆）。
- `npm run build`：Next.js 15.5 編譯、ESLint 與 TypeScript 嚴格型別檢核全數通過，零錯誤、零警告。

### 4.2 實機瀏覽器端對端 QA（1440×900 桌面 + 375×812 行動版）
於 `http://localhost:3000` 實際啟動正式生產伺服器並透過瀏覽器實機點擊測試全部 6 大情境，**6/6 全數通過且零 Console Error**：

| 測試項目 | 實測結果 | 發現問題與修正解法 |
|---|---|---|
| 1. Co-Foster Hub 首屏、12 張毛孩照片、Persona 重排、MYR/USD 切換 | **PASS**（全部 13 張 `<img>` 正常載入無破圖，切換 Emergency Vet Hero 即時重排，雙幣別同步切換） | 發現捐款後頂部出現 Funded 徽章時，1440px 導覽文字略折行 → 已為導覽按鈕加上 `whitespace-nowrap shrink-0` 並精簡徽章文字解決 |
| 2. Sandbox `<dialog>` 結帳＋Canvas 1080×1350 Impact Card | **PASS**（完成 Taro & Rocky 兩筆 Sandbox 捐款共 RM 1,200，Canvas PNG 卡片即時渲染下載、頂部徽章同步更新） | 發現開啟時 tier 狀態同步與低對比副標可再優化、900px 高度下送出按鈕略需捲動 → 已改以 `petId` + `recommendedTier` 精準同步初始選中態、拉高白字對比並收緊內距 |
| 3. Photo Uplift Lab Pixel CV + What-If 反事實拉桿 | **PASS**（瀏覽器於 51.4 ms 完成 Canvas CV 特徵提取，取消勾選反事實選項與調整滑桿即時將 Pawpularity 預估由 69.3 更新為 48.1、額外募款由 +RM 301 更新為 +RM 90） | 運作完全正常 |
| 4. Shelter Command 90 天資金缺口圖 + Live Intake Scorer | **PASS**（新增 `"Loco"` 後名冊由 12→13 筆、90 天照護成本由 RM 7,716→RM 8,852、資金缺口由 RM 3,360→RM 4,497 並即時置頂分流表） | 運作完全正常 |
| 5. PetFinder Widget & ML Observatory | **PASS**（Compact/Expanded 與 `<script>` 同步更新；3 張 Recharts 圖表正常繪製；MAU 拉桿 25k→60k 即時重算 98.9% 成本節省） | 運作完全正常 |
| 6. 行動版 375×812 RWD 檢核 | **PASS**（全頁零水平捲動溢出 `scrollWidth <= innerWidth`） | 發現 Windows 桌面 375px 下行動分頁列因橫向捲軸顯示出原生滾動條 → 已改為精簡 5 欄 `grid-cols-5` 排版，5 個分頁免捲動完整呈現 |

---

## 5. 第二階段深度升級紀錄（v2.0 — 全面衝刺主獎與三大專項獎）

在第一輪實機驗收後，團隊再完成 6 項高含金量升級（零額外 API／GPU 費用）：
1. **瀏覽器端零 GPU 暗毛光線修復＋Before/After 分屏對比拉桿**（[photoCv.ts](file:///c:/Users/eason/Desktop/Devpost/PetFinder-AI-Fur-Good-2027/src/lib/photoCv.ts)、[PhotoUpliftLab.tsx](file:///c:/Users/eason/Desktop/Devpost/PetFinder-AI-Fur-Good-2027/src/components/PhotoUpliftLab.tsx)）：純 HTML5 Canvas 執行 Adaptive Gamma 暗部提亮＋3×3 Unsharp Mask 銳化，即時重新量測修復後像素的 Pawpularity 躍升，並支援左右拖拉對比與一鍵下載修復後上架圖。
2. **Model C 線上即時學習（Live Online Bandit Update）＋馬來西亞 Condo Squad 社群排行榜＋`localStorage` 持久化**（[mlEngine.ts](file:///c:/Users/eason/Desktop/Devpost/PetFinder-AI-Fur-Good-2027/src/lib/mlEngine.ts)、[CoFosterHub.tsx](file:///c:/Users/eason/Desktop/Devpost/PetFinder-AI-Fur-Good-2027/src/components/CoFosterHub.tsx)、[MlObservatory.tsx](file:///c:/Users/eason/Desktop/Devpost/PetFinder-AI-Fur-Good-2027/src/components/MlObservatory.tsx)）：每筆 Sandbox 捐款即時更新 Beta 後驗（`alpha += 1`）與公寓戰隊集體挑戰進度，頁尾提供一鍵 `Reset Sandbox Demo`。
3. **零 LLM API 雙語（English + Bahasa Malaysia）社群募款文案生成器**（[appealGenerator.ts](file:///c:/Users/eason/Desktop/Devpost/PetFinder-AI-Fur-Good-2027/src/lib/appealGenerator.ts)）：將 SHAP 風險歸因與透明 MYR 帳本即時轉為 WhatsApp / IG 雙語募款文，於結帳成功頁與 Shelter Triage 表一鍵複製。
4. **Prescriptive 企業補助款最佳化分配器（Knapsack Marginal-ROI Optimizer）**（[ShelterCommand.tsx](file:///c:/Users/eason/Desktop/Devpost/PetFinder-AI-Fur-Good-2027/src/components/ShelterCommand.tsx)）：即時比較 ML 最佳分配 vs. 平均分配 vs. 新入園優先，量化多解鎖之醫療里程碑與省下之收容天數，並可一鍵套用至 Sandbox 現金流預測。
5. **收容所批次 CSV 名冊即時評分與匯出**：支援一鍵載入 8 隻馬來西亞收容所範例 CSV 或上傳自有 CSV，於瀏覽器 `< 5 ms` 完成全批 Edge GBDT 評分並匯出 `furward_ml_triage_plan.csv`。
6. **12 張浪浪照片在地真實感全面稽核統一**：調配真實室內偏暗黑犬照予 Bintang，並替換 Oyen（馬來西亞熱帶窗台橘貓）、Laksa（馬來西亞庭院三花貓）、Cendol（熱帶草坪金黃甘榜犬）為 100% 符合毛色與熱帶場景的高質感實景照。


---

## 6. 第二階段冠軍級精修（v2.1 — Kaggle 單檔可重現、真實 API、公平性稽核、護照留存與自動化測試）

1. **100% 獨立自包含且已執行含圖表之 Kaggle Notebook + 5-Fold CV Pareto 對比**：將完整管線內嵌進 [furward_ml_pipeline.ipynb](file:///c:/Users/eason/Desktop/Devpost/PetFinder-AI-Fur-Good-2027/notebooks/furward_ml_pipeline.ipynb) 並實跑輸出 4 張診斷圖與 5-Fold Stratified CV 多模型基準表（Logistic Regression vs. Random Forest vs. Full-Depth GBDT vs. Furward Edge GBDT），單檔上傳 Kaggle 即可 Run All 零報錯。
2. **能見度公平性與子群體偏誤稽核（Visibility-Equity Audit）**：量化高齡、黑毛、甘榜混種與傷病浪浪在傳統熱度排序下的曝光劣勢，並在 Notebook 與 ML Observatory 呈現 Furward 急迫權重如何系統性糾偏。
3. **真實 Edge REST API（`POST /api/score`）與獨立嵌入式腳本（`public/furward-embed.js`）**：於 [route.ts](file:///c:/Users/eason/Desktop/Devpost/PetFinder-AI-Fur-Good-2027/src/app/api/score/route.ts) 實作即時推論 API，並於 `PetFinder Widget` 分頁提供現場發送 HTTP POST 檢視真實 JSON 回應與延遲的測試器。
4. **My Co-Foster Impact Passport 留存護照**（[PassportDialog.tsx](file:///c:/Users/eason/Desktop/Devpost/PetFinder-AI-Fur-Good-2027/src/components/PassportDialog.tsx)）：點擊頂部 `Passport:` 徽章可檢視個人助養紀錄、獸醫里程碑更新時間軸、月度定期助養年化影響力試算與一鍵重下載 Impact Card。
5. **自動化測試套件（`npm test`）**（[verify_ml_engine.mjs](file:///c:/Users/eason/Desktop/Devpost/PetFinder-AI-Fur-Good-2027/tests/verify_ml_engine.mjs)）：6/6 測試全數於 107 ms 通過，自動驗證 TypeScript vs `scikit-learn` 黃金驗證案例誤差 `< 1e-4`、模型體積 `< 100 KB`、零爬蟲旗標、公平性指標提升、12 張照片存在性與 Notebook 自包含完整性。
