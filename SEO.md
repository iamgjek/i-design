# 搜尋發布與驗收

內容、標題、主要連結、圖片或結構化資料有變時，執行 `npm run seo:update`，將 `scripts/pages.json` 隨內容提交。日期採台北時間的內容編輯日。首次以 2026-12-17、18、19、20 的 a15287e、da72347、8154214、00961d2 各版建置結果比對。保留路徑但直接替換圖片時請人工核對日期。CI 會拒絕內容指紋不符的版本。

正式部署完成後在 Actions → IndexNow → Summary 查看實際網址增減、正文修改與通知結果。首次啟用採用已提交的 38 頁為基準。快取失效時回退到前一次提交。手動從 main 執行會要求重新提交 Sitemap。每週一台北時間 09:17 排程檢查正式站、Bing Sitemap 處理狀態，啟用 Google 後也會檢查曝光與網址索引。API 接受通知不代表已收錄。

## API 授權

Google Search Console 預設關閉，部署、手動提交和週報都會略過 Google。確認網站權限後，可在 GitHub Actions 的 Repository variables 設定 `GSC_ENABLED=true`，啟用後使用 OIDC 短期權杖，授權失敗會使工作流程失敗。Bing 金鑰僅存放於 GitHub Repository secrets。

- Google Workload Identity Federation 限定此儲存庫 main 分支的 indexnow.yml。github-seo 服務帳戶須有 sc-domain:i-design.app 完整使用者或擁有者權限。
- BING_WEBMASTER_API_KEY 使用有權管理 https://www.i-design.app/ 的 Bing Webmaster API 金鑰。

未設定時，對應步驟會列明缺少授權。登入網站管理後台不會授權 Actions。若正式站 Sitemap 或 robots.txt 比對失敗，先核對正式部署及 CDN 回應，再從 main 重跑。IndexNow 獨立依建置結果送出。週報只記錄在 Actions，沒有另外寄信。

## 正式站驗證

GitHub 執行器可能收到 Cloudflare 互動驗證。正式站內容由服務綁定讀取，公開轉址由獨立排程按需抽查，結果保留五分鐘。檢查由 idesign-production-checks 執行，僅接受固定檢查名稱與 sitemap 頁碼，CI 比對建置摘要、頁面數與各頁結果。PRODUCTION_CHECK_TOKEN 和驗證 Worker 的 CHECK_TOKEN 必須一致。驗證服務由管理員獨立部署，更新檢查邏輯時執行 `npx wrangler deploy --config wrangler.verify.jsonc --keep-vars`。一般內容變更不必重新部署驗證服務。
