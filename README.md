# i-design

台灣中小企業與工作室的網站設計、流程自動化與客製系統開發服務。首頁使用 React 19、TypeScript 與 Vite。正式網址為 https://www.i-design.app/ 。

[設計指南](doc/design/README.md)涵蓋品牌規格、頁面組合、共用元件與驗收清單。

## 協作與驗收

依[協作者開發規格](doc/development.md)定義預期行為，使用[PR 範本](.github/pull_request_template.md)交接，QA 依[驗證條件](doc/qa.md)記錄結果與放行判定。

## 開發

使用 Node.js 24 與 npm。執行 `npm ci` 後以 `npm run dev` 開啟本機網站。Vite 開發伺服器掛載同一份 Vercel 聯絡 API。`npm run preview` 只提供已建置的靜態檔案。

- `src/app/App.tsx` 組合首頁各區塊。導覽使用原生錨點。
- `src/content` 存放服務、價格與常見問題。`src/sections` 負責排版。
- `src/features/lazy-bean` 管理姿態與播放。`public/lazy-bean` 存放向量素材。
- `src/features/coffee-game` 包含關卡資料、圖示與 reducer。自動示範不計入集章。
- `src/styles` 存放全域樣式與共用變數。互動元件和內容區塊使用 CSS Modules。
- `src/features/contact` 呼叫 `api/send-email.js`。前後端共用 `shared/contact.js`，以 JSDoc 檢查欄位型別。

## 聯絡表單

在 Vercel 設定 RESEND_API_KEY 與 RESEND_TO_EMAIL（單一收件地址）。建議設定 RESEND_FROM_EMAIL 為已驗證網域的寄件人。未設定時沿用 onboarding@resend.dev 測試寄件人。不得把金鑰放入前端或提交到版本庫。

若要在本機實際寄信，可在 .env.local 設定後重啟開發伺服器。缺少金鑰或收件人時回傳 503。伺服器限制單一執行個體同一 IP 每分鐘 5 次有效請求，並對同一封信使用相同的 Resend 冪等鍵。這項頻率限制無法跨執行個體統計。

## 建置與測試

1. `npm run check` 依序執行型別檢查、Oxlint、Node 測試、前後端建置與靜態 SEO 驗證。
2. 在 Python 虛擬環境執行 `python3 -m pip install -r tests/requirements.txt` 和 `python3 -m playwright install chromium firefox webkit`。
3. 先用 `python3 tests/browsers.py` 驗證 Chromium、Firefox 和 WebKit，再用 `npm run test:e2e` 讀取 dist，執行互動、RWD、無 JavaScript 與全站版面檢查。寄信請求由測試攔截。V8 截圖比較範圍到聯絡區之前，使用同一台機器的系統字型，輸出在 test-results。
4. `npm run format` 可統一格式。

## 搜尋與發佈

`npm run build` 先建置瀏覽器資源，再用 React renderToString 預渲染首頁與內頁。HTML、robots.txt 和 sitemap.xml 輸出到 dist。瀏覽器用 hydrateRoot 接手互動。各頁使用獨立網址，頁內錨點不列入 sitemap。網域變更時請同步更新 index.html 內的 canonical、Open Graph 與結構化資料。

PR 驗收需核對預覽頁面及 [Cloudflare 正式環境工作流程](.github/workflows/cloudflare-production.yml)的本機測試。合併至 main 後核對實際部署版本及公開網域。Google Search Console 應使用正式網域，提交 https://www.i-design.app/sitemap.xml 。

## Cloudflare 備援（Phase 8）

`npm run build:cloudflare` 建立獨立、禁止索引的 `dist-cloudflare`，原 Vercel 的 `dist` 不變。完整設定、驗收、流量監控、切換及回滾流程見 [Cloudflare 備援手冊](doc/cloudflare-standby.md)。備援 Worker 不綁正式域名，寄信預設關閉。
