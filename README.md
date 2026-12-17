# i-design V8 React 修正版

在本目錄執行 `npm ci` 再執行 `npm run dev`。正式建置用 `npm run build`，預覽用 `npm run preview`。建議使用 Node.js 22.12+ 或 24。dist 已包含本次測試的建置結果，需透過 HTTP 伺服器開啟。

本包是獨立的 V8 首頁，不含舊站的 /portfolio、多語系及 Git 歷史。若已使用前次 V8 React 原始碼，排版修正只需套用 src/components/Pricing.jsx。原版省略結束標籤，在轉換時產生巢狀表格列。修正後共七列，每列兩格。動畫和遊戲沿用 src/interactions.js。聯絡表單透過 /api/send-email 呼叫 Resend，另提供複製內容和電子郵件連結。

## 05 聯絡表單

在 Vercel 設定 RESEND_API_KEY 和 RESEND_TO_EMAIL（單一收件地址）。建議設定 RESEND_FROM_EMAIL 為已驗證網域的寄件人。未設定時沿用 onboarding@resend.dev 測試寄件人，僅供寄到 Resend 帳號信箱。請勿使用 VITE_ 前綴或提交金鑰。

本機可在 .env.local 設定後重啟 npm run dev。未提供金鑰或收件人時回傳 503，畫面保留內容。npm run preview 僅供檢視靜態畫面。設定真實金鑰後，開發伺服器的有效送出也會寄信。

執行 node --test tests/contact.test.js 驗證 API，寄信服務使用模擬回應。執行下方 Playwright 測試會攔截表單請求，驗證成功、失敗保留、重複送出與欄位限制。因本版更新 05 區塊，與 V8 的像素比對僅涵蓋 05 之前的內容。

每個執行個體對同一 IP 每分鐘最多處理 5 次有效送出，無法跨執行個體統計。相同信件內容使用相同的 Resend 冪等鍵，24 小時內再次送出會視為重試。

## 2026-12-17 原始 V8 驗收

Node 24.24.0、React 19.3.1、Vite 7.3.8、Chromium 158。npm ci 後重新建置，JS 與 CSS 雜湊與受測版本相同。

五種尺寸的整頁 RGB 差異均為零，無頁面水平捲動、未處理例外或 console.error。截圖採用減少動態效果及系統替代字型，不涵蓋 Google Fonts 載入後、Safari 或實體手機的呈現。另以桌機正常動態模式確認懶豆與遊戲自動播放。互動涵蓋導覽、八個動作、三關答錯再答對、集章及重設、FAQ、必填驗證、模擬剪貼簿成功與拒絕。未寄信。

## 重跑測試

在本目錄安裝 Python 的 playwright、pillow 並執行 python -m playwright install chromium。建置後執行 python tests/check.py。腳本會直接載入 dist 檔案進行測試。tests/shots 內是本次 React 截圖，重跑時會產生兩套截圖。
