# Phase 8：Cloudflare 備援部署及切換手冊

## 設計與範圍

- 保留 Vercel 正式站、DNS、原本的 Preview、寄信、GA4、Clarity 與 SEO 發佈流程。
- Cloudflare 使用 Workers Static Assets。Vite SSG 輸出的 HTML、JS、CSS、圖片直接從靜態邊緣網路提供；僅 /api 與 /api/* 先進入 Worker。未命中的資源交由平台 404 處理。
- `wrangler.jsonc` 只部署名為 `i-design-standby` 的測試 Worker，沒有正式網域／zone routes。備援建置有 `X-Robots-Tag: noindex, nofollow`；正式網站索引資訊保持不變。備援 Robots 不阻擋爬蟲，以便讀取 noindex。不得向搜尋引擎提交備援網址。
- 測試寄信預設停用，只有明確配置 CONTACT_ENABLED=true、Resend、Turnstile 和 rate limit binding 才能寄信。所有信件仍使用相同主旨、來源名稱、回覆信箱、純文字格式、收件人配置及 SHA-256 冪等鍵；因此 Gmail/Sheets 的既有解析格式不變。
- Cloudflare Turnstile 只在 Cloudflare build 設定公開 site key 時出現，伺服器檢查有效 token、hostname 與 action；IP 速率限制採 Cloudflare 原生 binding（每個 Cloudflare location，5 次 / 60 秒，不是全域嚴格計數）。現有 Vercel 表單行為保持不變。
- 此階段不是商業正式站遷移，不啟用付費方案，不刪除 Vercel 或修改 DNS。

## 1. 本機 / CI 驗收

```sh
npm ci
npm run check
npm run build:cloudflare
npm run cloudflare:dev -- --ip 127.0.0.1 --port 8787
# 另開終端
npm run cloudflare:smoke -- http://127.0.0.1:8787
```

CI 自動驗證原站和 Cloudflare local runtime；所有寄信與 Turnstile 測試使用 mock，沒有真正寄信。備援 smoke 測所有 sitemap 頁面、預渲染、canonical、schema、robots、301/308、404、未知 API、跨站請求與 noindex。原站的 `dist` 不受 Cloudflare 特有 headers/redirects 影響。Wrangler 固定使用 4.176.0，首次需 npm 網路。

## 2. 建立雲端測試 Worker（Free）

在 Cloudflare Dashboard 建立 Free Worker，名稱 `i-design-standby`，僅啟用 workers.dev。從 Worker Settings → Builds → API token for external CI/CD 建立 **Individual Workers Editor** 權杖，範圍只包含此 Worker；不要建立 Cloudflare Workers Builds 預設的全帳號廣域權杖。GitHub repository Settings → Secrets and variables → Actions，設定：

| 設定 | 值 |
|---|---|
| Secret `CLOUDFLARE_STANDBY_API_TOKEN` | 單一 Worker 的加密部署權杖 |
| Variable `CLOUDFLARE_ACCOUNT_ID` | Worker 所屬帳號 ID |
| Variable `CLOUDFLARE_STANDBY_URL` | 備援 HTTPS URL（不含路徑） |
| Workers plan | Free |
| Custom domain / Route | 無 |
| CONTACT_ENABLED | 未設定（預設關閉） |

`.github/workflows/cloudflare-standby.yml` 僅在 main 或本次 Phase 8 分支的直接 push（原 repo）建置部署，避免 PR/fork 取得部署憑證。使用 Node 24 及固定 Wrangler 版本；部署後檢查所有 Sitemap 頁面、canonical、noindex、轉址、404 和 API。Phase 8 驗收分支合併後可刪除，後續 main 自動同步至備援 Worker。每日台灣時間 09:23 另執行免寄信健康檢查；亦可在 Actions 手動執行。Secrets 只提供給部署步驟，不寫入程式碼或 log。

也可在已登入的 CLI：`npm run build:cloudflare && npm run cloudflare:deploy`。先確認 Cloudflare 帳戶、Worker 名稱、非正式網域，不能切換資料傳輸或付費方案。手動驗收：

```sh
npm run cloudflare:smoke -- https://<standby-worker-url>
```

保持 CI 的 verify/cloudflare-standby 兩個 job 及 Cloudflare 雲端部署驗證通過。每日健康檢查成功才可確認監控可用。

## 3. 寄信實際驗收（另行明確授權後）

正式啟用之前，先建立測試用 Turnstile widget，限制允許的測試 hostname。於 GitHub Actions 部署工作流程的建置環境（此項需另行配置）加入 `VITE_CLOUDFLARE_TURNSTILE_SITE_KEY`（公開 site key，**勿將此設為 secret key**），重建測試部署。確認有手機及桌機可完成驗證。

從 Cloudflare Worker Settings → Variables and Secrets，新增以下 encrypted secrets（不得放進 repo、命令記錄或前端 bundle）：

- `TURNSTILE_SECRET_KEY`：同一個 widget 的私人 key
- `RESEND_API_KEY`：僅具寄信的權限；建議獨立且限制指定驗證網域
- `RESEND_FROM_EMAIL`：已驗證寄件人
- `RESEND_TO_EMAIL`：**先用測試信箱**
- `CONTACT_ENABLED`：true，最後才設定

實際寄一封有明確 QA 標記的測試信，確認回覆信箱、郵件內容與 Sheets 匯入，確認 Turnstile 失敗、逾時與 429 時內容不遺失。測試完成後移除 CONTACT_ENABLED，備援站無需接受實際諮詢；仍有直接寄信、複製內容及 LINE 的替代方式。

## 4. 流量與成本監測

| 狀態 | 觸發值（建議） | 行動 |
|---|---|---|
| 正常 | Vercel CDN Requests / Fast Data Transfer < 50% | 每週看 Usage、Cloudflare Analytics、Resend quota |
| 預警 | 任一額度 50% | 檢查 bot、異常來源、快取；確認備援健康檢查和部署 commit |
| 警戒 | 75% 或 24 小時預測將超出 | 確認 Cloudflare Worker / Turnstile / Resend 設定、SEO 與備援版本 |
| 緊急 | 90% 或服務暫停 | 必須經授權切換已驗收的 Cloudflare Production；若仍未驗收，經授權升 Vercel Pro（有費用） |
| API/郵件異常 | Worker 4xx/5xx 持續上升；Resend 達 80 封 / 日 | 確認 WAF / rate limiter / Turnstile 及 Resend；先處理濫用，不盲目升級 |

免費靜態請求不計 Worker 執行額度；動態 Worker Free 每日 100,000 次，Resend Free 每日 100 封、每月 3,000 封。Cloudflare 的 paid Worker 及 Pro 方案不是硬成本上限；若未來要付費，另行確認價格、設定 spending limit/通知。GitHub 每日 smoke 驗證可用性，不等於讀取供應商用量。預警門檻仍需在 Cloudflare/Vercel 帳戶配置通知或定期查看。

## 5. 正式切換（禁止直接使用 noindex standby）

1. 必須由 Ian 明確同意切換；確認 PR、CI、Preview、寄信及分析驗收，備援 SHA 與當時 main 一致。
2. 保存 www 與 apex 的 DNS record type、target、TTL、proxy status、現存 redirect rule、原始部署 URL/commit；不要碰 MX、SPF、DKIM、DMARC、其他 subdomain。
3. 為 production hostname 設獨立 Turnstile widget、site key 及金鑰，更新隱私權說明（安全驗證第三方）；正式 build 用 `VITE_CLOUDFLARE_TURNSTILE_SITE_KEY=<公開key> npm run build:cloudflare:production`，輸出獨立 `dist-cloudflare-production`。另建 production Worker/config，assets.directory 使用此路徑，檢查**沒有全站 noindex**，禁用 workers.dev/preview URL；絕不能把 `i-design-standby` 那份 noindex 資源直接掛在 www。
4. 若確認現有 www CNAME 橘雲代理及 Worker 路由適用，可新增僅 `www.i-design.app/*` 的 route 指向已驗收 production Worker，保留原 DNS 作為回滾來源。也可用 Cloudflare Custom Domain 作長期主站，但現存 CNAME 需先規劃替換（備份後才實作）。apex 保留到 www 的 308 重導並保留 query；必要時先建立僅針對 apex 的 Redirect Rule。維持 HTTPS 和 WAF、.well-known、API 正常。正式站不應繼續依賴商業用途的 Hobby。
5. 立即驗證 www 首頁、所有 sitemap URL、404、301/308/UTM、canonical、結構化資料、sitemap/robots、GA4、Clarity、諮詢表單、Resend、Gmail/Sheets。同時監控 15 分鐘 4xx/5xx 和延遲；同一網址內容不變，不必重新建立 Search Console property。
6. 若有合法使用者無法諮詢、canonical/noindex 錯誤、5xx > 1% 連續 5 分鐘、SSL 問題或資源大量 404，立即回滾。

## 6. 回滾

- 若透過 Worker route 切換：移除該正式 Worker route，恢復原本的 Vercel DNS origin（前提是 origin 正常且方案符合使用條款）。若更換 DNS 或 custom domain：依切換前保存的紀錄復原 www 設定及 apex 轉址，保留所有郵件記錄。
- 若只是 Cloudflare production 新版本有問題，先用 Workers Deployment rollback 到最後驗收版本。
- 回滾後再次驗證 DNS、HTTPS、首頁、API、GA4/Clarity、sitemap 及郵件，保留事故時間、SHA、錯誤原因。
- 若 Vercel 已因 Hobby 額度暫停，不能把它當成有效回滾 origin；先恢復可用且合規的方案，再切換。不要承諾未驗證的自動故障移轉。目前採人工確認，不設付費負載平衡器。

## 官方資料

- [Workers static assets](https://developers.cloudflare.com/workers/static-assets/)
- [Workers pricing](https://developers.cloudflare.com/workers/platform/pricing/)
- [Workers routing](https://developers.cloudflare.com/workers/configuration/routing/)
- [Turnstile Siteverify](https://developers.cloudflare.com/turnstile/get-started/server-side-validation/)
- [Vercel Hobby](https://vercel.com/docs/plans/hobby)
- [Vercel terms](https://vercel.com/legal/terms)
- [Resend pricing](https://resend.com/pricing)
