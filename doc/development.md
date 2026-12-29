# i-design 協作者開發規格

每次變更都要能回答三個問題。誰在什麼情境下操作？他會看到什麼結果？哪些既有行為必須保留？開工前先填 [PR 範本](../.github/pull_request_template.md) 的預期行為，交付時用 [QA 驗證條件](qa.md) 的案例編號附證據。

## 1. 先界定這次要改什麼

每項需求編為 AC-01、AC-02…，寫出前置資料、操作、可觀察結果與禁止發生的副作用。列出受影響網址、共用元件的其他使用頁、排除範圍及依據。新功能沒有對應案例時，在 QA 文件補案例。若要改既有規則，先在 PR 說明新舊差異，再同步更新兩份文件與測試。

| 變更範例 | 預期行為 | 驗證 |
| --- | --- | --- |
| AC-01 巡檢額滿 | 新申請者載入申請頁，狀態回傳 full=true，畫面提示額滿，不能發出申請 POST | A03 |
| AC-02 保留確認權 | 第 20 位申請人於 15 分鐘內開啟信件，按確認後只產生一筆工作，即使名額已滿也可入列 | A02、A03 |
| 本次不改 | 預熱頁入口、報告文案、配額上限 | A01、A04、A06 |

## 2. 建立可重現的環境

對齊 [CI](../.github/workflows/ci.yml) 使用 Node.js 24、Python 3.12。在專案根目錄執行，已有虛擬環境可直接啟用。

```sh
npm ci
python3.12 -m venv /tmp/i-design-venv
source /tmp/i-design-venv/bin/activate
python3 -m pip install -r tests/requirements.txt
python3 -m playwright install chromium firefox webkit
npm run dev
```

Vite 可測聯絡 API，靜態 preview 只供檢視建置結果。巡檢、D1、排程與 Turnstile 要用 Worker 測試或隔離環境。預設攔截寄信和外部服務，使用合成資料。金鑰僅放本機私有設定或部署平台，前端只接收公開 site key。

## 3. 按改動選擇實作位置與回歸範圍

| 改動 | 實作契約 | QA |
| --- | --- | --- |
| 路由、內容、文章 | 在 src/content 對應資料集維護內容，價格共用 pricing.ts。檢查 pages.ts、breadcrumbs.ts、src/app/Inner.tsx、src/entry-server.tsx 和 shared/sources.js 的路徑對應。新頁需可直接載入、重新整理及由站內到達 | P01–P02 |
| 共用版型、樣式 | src/app/App.tsx 保留跳至主內容、導覽、main、聯絡及頁尾，404 使用獨立版型。先查 src/components 和 src/styles，單頁樣式放 CSS Module。依[設計指南](design/README.md)處理斷點、焦點與變體 | U01–U02，另測一個未改內容的使用頁 |
| 試算、自查、遊戲 | 計算與顯示分離，列出單位、有效範圍、捨入規則及手算例。輸出與目前答案一致，重設清除衍生結果。遊戲狀態留在 src/features/coffee-game | T01–T03 |
| 聯絡、登記、信件 | src/features/contact 管理表單，shared/contact.js 驗證，shared/contact-mail.js 組信。api/send-email.js 與 worker/index.js 都要核對 | C01–C03、G01 |
| 自動巡檢 | src/sections/WebsiteAudit.tsx、worker/checkup.js、checkup.sql、queue.js、audit.js、browser.js、report.js 依序核對申請、入列、檢測、寄送。共用信件版型另回歸聯絡信 | A01–A15、G01 |
| 建置、網域、部署 | 核對 scripts/prerender.mjs、scripts/cloudflare-build.mjs、wrangler*.jsonc 及 .github/workflows。分開驗證靜態站、備援與正式設定 | P01–P02、R01–R02 |

### 頁面與搜尋

伺服器預渲染與瀏覽器首次渲染要產生一致內容。瀏覽器專屬 API 放到事件或 effect。編輯正文、頁名或階層後執行 `npm run seo:update`，逐項審查 scripts/pages.json 的路徑、日期和雜湊差異。純樣式變更不應批次刷新日期。核對 dist 內 HTML、canonical、結構化資料、robots 及 sitemap。修改來源檔，避免手改產物。

### 聯絡與巡檢的資料契約

- 聯絡使用 `POST /api/send-email`。稱呼必填，reply 與 lineId 擇一。上限依序為 nickname 40、reply 120、lineId 40、message 400、website 300、checklist 1200。切換需求移除不適用欄位，工作需求不可帶 device，其他需求不可帶 tool。source 由頁面路徑帶入。新增欄位同步改型別、白名單、驗證、文字信、HTML 信和測試。
- Worker 收 JSON，Turnstile action 分別為 consultation、checkup。送出中防重複，HTTP 成功且 JSON 的 success 為 true 才顯示成功。失敗保留可修正資料，重試取得新的驗證。驗證信送出、工作入列、報告寄出要分開記錄。
- `/tools/website-checkup` 是預約登記，`/tools/website-audit` 是巡檢申請。申請頁同源 GET /api/checkup/status。POST /api/checkup 第一次傳 url、email、turnstileToken，確認時傳 confirm、turnstileToken。讀取 #confirm 後清除片段，使用者明確確認才入列。不得因修改預熱頁而提前開放申請入口。
- V1.1.1 聯絡辨識（A09）在受檢頁 HTML 收集 mailto、tel、LINE 連結及正文信箱格式，在站內連結抽樣上限前獨立判讀，排除程式與樣式文字。只保留類型旗標，與瀏覽器結果去重，保留無效連結警示。純文字不宣稱可點擊或能收信。不另爬聯絡頁。
- V1.1.1 報告（A10）將六類各計入通過、建議確認、需修復、未完成之一。無瀏覽器結果時版面未完成，缺乏靜態聯絡證據時聯絡也未完成。未完成不列為網站缺失，不可宣稱全通過。
- V1.1.1 確認頁（A11）收到 410 時移除確認操作，以醒目連結回到乾淨的申請頁。驗證信（A12）在 HTML 和純文字都提供相同的重新申請網址，不附帶驗證片段或個資。開啟入口不自動送件，申請、驗證和額度規則維持原樣。
- V1.1.2 聯絡位置（A13）在 375、1440 px 各自掃描最多 300 個連結或按鈕，優先取首屏可見入口，再辨識收合選單、首屏下方、未辨識。選單須有可見且可用的收合控制項，優先依 aria-controls 關聯，缺少時才依同頁首的選單開關和導覽結構推定。僅觀察 DOM，不展開、不點擊。選單內或首屏下方本身不扣分，未辨識按鈕時另外說明是否找到其他聯絡方式。
- V1.1.2 回應時間（A14）沿用首次 GET，再循序對原網址最多補兩次 GET，含轉址計時，讀取回應標頭即取消額外內文。補測共用 6.5 秒期限，沿用公開網址與轉址限制，遇 429 或驗證攔截停止。只採相同最終網址的成功 HTML 回應。列出樣本與中位數，兩筆取平均，超過 800 ms 建議複測。只有一筆時速度未完成，其餘檢查照常。舊佇列仍可顯示單次數據。每次申請只建立一個工作，不加開瀏覽器。
- V1.1.2 版面判讀（A15）分裝置列出橫向溢出、壞圖、按鈕中心遮擋、停用、任一邊小於 24 px 或無法定位入口。首項版面問題附裝置和實測原因，詳列各問題，信件摘要和明細都須跳脫網頁文字。
- D1 以交易內觸發器控制名額和單次入列。一般申請台北日上限 20 筆，未驗證也計入。瀏覽器滾動 24 小時上限 480 秒，每筆一般申請先保留 24 秒，確認時轉移一次。另限同 IP 每小時 3 筆、同信箱 24 小時 2 筆、同網域 24 小時 3 筆、同信箱與網域 15 分鐘內不可重複。變更資料表時附遷移順序、舊版相容性及復原方案。
- 僅 `service@i-design.app`（忽略大小寫）免計申請次數。Worker 將其 mailbox 設為固定標記 service，清除地址後仍不占一般名額。轉寄別名及加號地址不適用。客服申請不占每日、IP、信箱、網域或重複申請額度，按信中連結確認時才以同一筆 SQL 檢查並預留 24 秒。仍須通過 Turnstile、每分鐘防濫用限制及 15 分鐘單次確認。若確認時資源不足，原連結在有效期內可再試。
- 升級既有 D1 時，先對 i-design-checkup 套用 `worker/checkup.sql`，重建 checkup_capacity 與 checkup_quota，再發布 Worker。現有部署流程不會自動執行 SQL。舊版 Worker 仍寫入原本的雜湊，舊申請沿用原計數。復原時先回退 Worker，再以先前版本的 SQL 重建觸發器及檢視表（先移除舊觸發器與檢視表，保留申請和工作資料表）。
- 事件集中於 src/app/analytics.ts。事件名稱、觸發時點與去重方式寫入 AC。不得傳送信箱、LINE ID、表單內容、驗證碼或完整受檢網址至分析服務。

## 4. 交付與復原

1. 修錯先建立能重現問題的案例，再改程式。新增規則至少涵蓋正常、邊界與失敗路徑。依 [QA 執行表](qa.md) 跑適用測試，附指令、版本與結果。
2. 提交前檢查 diff，排除機密、測試輸出與無關格式變動。附變更前後截圖或去識別化請求、回應及資料筆數。
3. 在 PR 指定回退版本、觸發條件與負責人。正式環境若出現主流程中斷、誤寄或資料外洩，立即停止受影響流程並通知負責人。由發布者回復已驗證版本，資料庫另依相容方案處理，核對待寄工作避免重送，重跑失敗案例與 R02。
