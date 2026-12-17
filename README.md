# i-design V8 React 修正版

在本目錄執行 `npm ci` 再執行 `npm run dev`。正式建置用 `npm run build`，預覽用 `npm run preview`。建議使用 Node.js 22.12+ 或 24。dist 已包含本次測試的建置結果，需透過 HTTP 伺服器開啟。

本包是獨立的 V8 首頁，不含舊站的 /portfolio、多語系及 Git 歷史。若已使用前次 V8 React 原始碼，排版修正只需套用 src/components/Pricing.jsx。原版省略結束標籤，在轉換時產生巢狀表格列。修正後共七列，每列兩格。動畫和遊戲沿用 src/interactions.js。聯絡表單使用 mailto 和剪貼簿。

## 2026-12-17 驗收

Node 24.24.0、React 19.3.1、Vite 7.3.8、Chromium 158。npm ci 後重新建置，JS 與 CSS 雜湊與受測版本相同。

五種尺寸的整頁 RGB 差異均為零，無頁面水平捲動、未處理例外或 console.error。截圖採用減少動態效果及系統替代字型，不涵蓋 Google Fonts 載入後、Safari 或實體手機的呈現。另以桌機正常動態模式確認懶豆與遊戲自動播放。互動涵蓋導覽、八個動作、三關答錯再答對、集章及重設、FAQ、必填驗證、模擬剪貼簿成功與拒絕。未寄信。

## 重跑測試

在本目錄安裝 Python 的 playwright、pillow 並執行 python -m playwright install chromium。建置後執行 python tests/check.py。腳本會直接載入 dist 檔案進行測試。tests/shots 內是本次 React 截圖，重跑時會產生兩套截圖。
