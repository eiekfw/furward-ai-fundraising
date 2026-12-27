# 第三階段展示影片品質驗證報告（Video QA Report）

> **專案名稱**：Furward — Zero-GPU Predictive Fundraising & Virtual Co-Foster OS for PetFinder.my  
> **競賽名稱**：PetFinder.my — AI Fur Good (Kaggle Research Hackathon)  
> **驗證日期**：2026-12-26  
> **實錄方式**：100% 真實瀏覽器操作實錄（Playwright Chromium `1920×1080` 實錄運作中之 `http://localhost:3000`，零簡報拼貼、零假畫面、無 DevTools 或系統雜訊）

---

## 1. 必附提交建議項目

### 1.1 建議的 GitHub Repository 名稱
- **`furward-ai-fundraising`**（簡短好記、符合英文 `kebab-case` 規範、點出品牌與募款定位）

### 1.2 建議的展示影片標題（YouTube / Kaggle 提交用）
1. **Furward — Zero-GPU Predictive Fundraising & Virtual Co-Foster OS for PetFinder.my (AI Fur Good)** *(首選推薦)*
2. **Furward: 45 KB Edge ML That Funds Malaysia's Overlooked Shelter Rescues at $0.24 / 1k MAU**
3. **Solving Malaysia's Shelter Visibility–Cost Paradox with Zero-GPU Edge ML | Furward for PetFinder.my**

### 1.3 競賽平台提交表單文案（Markdown 格式）
- 已完整產出於 [submission_form.md](file:///c:/Users/eason/Desktop/Devpost/PetFinder-AI-Fur-Good-2027/submission/submission_form.md)（含專案標語、完整 Markdown 敘事、四大模型指標、三大專項獎對齊亮點與合規說明），另附上限 1,500 字內之官方英文 Kaggle Writeup [kaggle_writeup.md](file:///c:/Users/eason/Desktop/Devpost/PetFinder-AI-Fur-Good-2027/docs/kaggle_writeup.md)（1,380 字）。

---

## 2. 影片與封面規格檢核（FFmpeg / Stream Inspector 實測）

| 檢核項目 | 官方／專案標準 | 實測數值（`submission/demo.mp4`） | 判定 |
|---|---|---|---|
| **影片總長度** | 嚴格 `≤ 180 秒`（建議 120–170 秒） | **`00:02:49.40`（169.40 秒）** | ✅ PASS |
| **解析度與比例** | `1920×1080`、`16:9`（SAR 1:1） | **`1920x1080 [SAR 1:1 DAR 16:9]`** | ✅ PASS |
| **影格率（FPS）** | `30 FPS`（Progressive） | **`30 fps`（yuv420p progressive）** | ✅ PASS |
| **視訊編碼** | MP4 / H.264（avc1）＋ `faststart` | **`h264 (High@L4.0)`、881 kb/s、`+faststart`** | ✅ PASS |
| **音訊編碼與取樣率** | AAC `48 kHz` Stereo | **`aac (LC)`、`48000 Hz`、stereo、196 kb/s** | ✅ PASS |
| **音量與防爆音檢核** | 語音清晰、無削峰爆音、BGM 不蓋人聲 | **`mean_volume: -19.4 dB`、`max_volume: -1.4 dB`**（0 削峰） | ✅ PASS |
| **檔案大小** | 適合 YouTube / 競賽上傳 | **`21.93 MB`**（極佳畫質與傳輸效率） | ✅ PASS |
| **獨立品牌封面圖** | 獨立設計 `1920×1080` 16:9 PNG（非截影片） | **`submission/cover.png`：`(1920, 1080)` PNG、1,044.4 KB** | ✅ PASS |
| **獨立與燒錄字幕** | 英文與旁白逐句一致、無亂碼裁切 | **`submission/subtitles.srt`（38 條精準對軌）＋燒錄於 `demo.mp4`** | ✅ PASS |

---

## 3. 抽幀目視品質檢核與修正紀錄

針對成品 `submission/demo.mp4` 涵蓋全 6 大段落抽取關鍵影格進行目視檢查：

| 抽幀時間點 | 對應畫面段落 | 首輪檢查發現 | 修正與覆檢結果 |
|---|---|---|---|
| `00:00:06` | 首屏 Hook（Furward 品牌＋Taro 82% 長滯留風險＋Condo Squad） | v1 字幕 `FontSize=21` 依 ASS 比例過大；v2 淺色底背板透明度過高 | 調為 `FontSize=11`（1080p 約 36px 廣播級比例）＋ 85% 不透明深松綠底框（`&H2612201C`），覆檢零遮擋、12:1 高對比 ✅ |
| `00:00:47` | Co-Foster `<dialog>` 結帳（AI Pick RM 45、2× 配對、SHAP 歸因） | 畫面銳利清晰、對話框置中完整、無捲軸裁切 | 覆檢通過 ✅ |
| `00:01:16` | Photo Uplift Lab（黑犬 Bintang Before/After 暗毛增強分屏拉桿） | 清晰呈現 `Canvas Enhanced (74.4 ms)`、`Pixel Score 45.7→50.4` 與實時 CV 提升 | 覆檢通過 ✅ |
| `00:01:48` | Shelter Command（企業補助 Knapsack ROI 最佳化配置器與 CSV 評分） | `RM 2,600` 補助對比 `ML Optimal 5 milestones (155.2d)` vs `Equal Split (71.5d)` 清晰可讀 | 覆檢通過 ✅ |
| `00:02:11` | PetFinder Widget 嵌入式預覽＋Live `POST /api/score` API 實測 | 新入園 `Nasi` 卡片、`<script>` 與 API 實測區完整呈現 | 覆檢通過 ✅ |
| `00:02:36` | ML Observatory（3 組 Recharts 圖表＋5-Fold Pareto 表＋公平性稽核圖） | 數據表、折線與橫條圖均銳利清晰、字幕底框完全不遮蔽圖表數據 | 覆檢通過 ✅ |

---

## 4. 最終集中提交檔案清單（`submission/`）

- [x] [submission/demo.mp4](file:///c:/Users/eason/Desktop/Devpost/PetFinder-AI-Fur-Good-2027/submission/demo.mp4) — 正式 1080p 30 FPS 實機展示影片（含自然英文配音與燒錄英文字幕，21.93 MB，169.40s）
- [x] [submission/cover.png](file:///c:/Users/eason/Desktop/Devpost/PetFinder-AI-Fur-Good-2027/submission/cover.png) — 獨立設計 1920×1080 16:9 品牌封面圖（1,044.4 KB）
- [x] [submission/subtitles.srt](file:///c:/Users/eason/Desktop/Devpost/PetFinder-AI-Fur-Good-2027/submission/subtitles.srt) — 獨立英文精準時間軸字幕檔（38 條對軌）
- [x] [submission/voiceover_script.md](file:///c:/Users/eason/Desktop/Devpost/PetFinder-AI-Fur-Good-2027/submission/voiceover_script.md) — 完整 6 段式英文配音腳本與畫面 Cue 表
- [x] [submission/video_qa_report.md](file:///c:/Users/eason/Desktop/Devpost/PetFinder-AI-Fur-Good-2027/submission/video_qa_report.md) — 本規格與抽幀目視 QA 報告
- [x] [submission/submission_form.md](file:///c:/Users/eason/Desktop/Devpost/PetFinder-AI-Fur-Good-2027/submission/submission_form.md) — Kaggle / 競賽平台提交表單 Markdown 文案
