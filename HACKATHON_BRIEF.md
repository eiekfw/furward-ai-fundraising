# PetFinder.my — AI Fur Good (Kaggle Hackathon) 官方簡報 (HACKATHON_BRIEF)

> **主辦單位**：PetFinder.my × Kaggle  
> **官方頁面**：https://www.kaggle.com/competitions/petfinder-ai-fur-good  
> **提交截止**：**2027/02/28 23:59 UTC（台灣時間 2027/03/01 07:59）**  
> **獲獎公布**：預計 2027/04/30

---

## 1. 資格與核心合規紅線（已查核）
- **參賽身分**：全球 18+ Kaggle 用戶皆可參加，**台灣大學生個人參賽 (Solo)** 完全符合資格（支援 1–5 人）。
- **開源授權要求**：得獎作品原始碼須採寬鬆開源授權（建議專案初始化即採用 **MIT 或 Apache 2.0 License**）。
- **🔴 絕對紅線（禁止爬蟲）**：**嚴禁對線上營運中的 `PetFinder.my` 網站或 API 進行任何爬蟲、抓取或自動化查詢**，違者直接失格！
  - ✅ **合法資料來源**：請使用 Kaggle 歷史公開 PetFinder 資料集（如 *PetFinder.my Adoption Prediction*、*PetFinder.my Pawpularity Contest*）、公開動物醫療／非營利募款基準數據，以及**清楚標註的模擬／Sandbox 金流與收容所資料**。
- **🔴 絕對紅線（必須有實質資料科學／ML）**：本賽雖然是產品黑客松，但**沒有實質 ML／資料科學核心的純前端或空殼 LLM Wrapper 會直接失格**；必須讓機器學習模型在募款流程中發揮真實可驗證的量化作用。

---

## 2. 獎金結構（真現金 $50,000 USD，共 6 個現金獎項！）
- **主軌道 Main Track（$35,000 USD）**：
  - **第 1 名**：$20,000 USD
  - **第 2 名**：$10,000 USD
  - **第 3 名**：$5,000 USD
- **三大專項獎 Category Awards（$15,000 USD，每項 $5,000 USD）**：
  - 涵蓋 **低成本部署（Low-Cost Deployment）**、**社群互動參與（Community Engagement）**、**進階特色功能（Advanced/Premium Features）** 等方向（開工時請再核對 Kaggle 頁面最新專項命名）。
- **高把握度優勢**：非傳統 Kaggle 刷榜賽，而是看「**可實際操作的募款產品網站＋可重現 ML Notebook＋1,500 字 Writeup＋≤3 分鐘展示影片**」，名額多達 6 個且極度契合我們的全端＋AI＋影片團隊優勢！

---

## 3. 官方評審標準（必對齊）
1. **Data Science & ML Real-World Impact**：ML 模型是否在募款產品中承擔核心決策工作（例如：收容動物募款急迫度與認養速度預測、捐款人興趣配對、募款文案／圖片吸引力優化、收容所資金缺口預測與募款漏斗轉換率分析）？
2. **Product Functionality & Usability**：線上系統是否真正運作流暢、讓評審能直接點擊體驗完整募款與收容所管理流程（含 Sandbox 模擬捐款結帳），並在評審期間持續維持上線？
3. **Economic Practicality & Scalability（合理性標準）**：特別檢視**每 1,000 名使用者的託管與推論成本**！優先採用輕量開源模型／可負擔架構，避免昂貴封閉 API 讓小型動保收容所負擔不起，並在 Writeup 中列出清晰成本試算表。
4. **Reproducibility & Compliance**：Kaggle Notebook 可一鍵從頭跑到尾重現訓練／推論與評估指標，無爬蟲違規，開源授權完整。

---

## 4. 官方提交必備清單（全英文面向國際評審）
1. **公開可訪問的線上 Live Demo 網站**（搭配 Sandbox 模擬金流與測試收容所資料，評審期間保持在線）。
2. **公開開源 GitHub Repository（MIT / Apache 2.0）**。
3. **可完整重現的公開 Kaggle Notebook**（放在專案 `notebooks/` 並說明如何上傳執行：含資料前處理、特徵工程、ML 模型訓練／驗證指標、推論匯出）。
4. **Kaggle Writeup（英文，上限 1,500 字）**：放於 `docs/kaggle_writeup.md`，清楚說明系統架構、ML 工作流、募款變現與留存機制、以及**每 1,000 使用者營運成本試算**。
5. **實機操作展示影片（YouTube 公開／不公開連結，嚴格 `≤ 3 分鐘`，建議 120–160 秒，1920×1080，30 FPS，英文配音＋英文字幕）**＋**獨立設計 1920×1080 封面圖 `submission/cover.png`**。
