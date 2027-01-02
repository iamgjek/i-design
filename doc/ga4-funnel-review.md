# i-design.app GA4 轉換漏斗

資源 518618006，串流 G-NP5C3BRW97。2027-01-02 已建立[詢問、自查與巡檢五大漏斗](https://analytics.google.com/analytics/web/#/analysis/a379499819p518618006/edit/ioKsoBiDTKKLHTO3s7l4TA)，保留原本兩份探索。新事件從程式部署後開始累積，切勿用部署前的空白步驟判定流失。

## 分頁與事件順序

| 分頁 | 類型 | 由左至右的事件 |
| --- | --- | --- |
| 01 全站詢問 | 開放 | click_consultation → consultation_start → generate_lead |
| 02 八項自查 | 封閉 | website_check_view → website_check_start → website_check_finish → website_check_report_view |
| 03 自查轉詢問 | 封閉 | website_check_report_view → website_check_share → generate_lead |
| 04 巡檢預熱 | 開放 | checkup_visible → checkup_click → checkup_prelaunch_view → checkup_signup_start → checkup_signup |
| 05 正式巡檢與回詢 | 開放 | checkup_live_view → checkup_apply_start → checkup_verification_sent → checkup_queued → checkup_consult_click → checkup_consult_submit |

步驟允許其他事件穿插，以裝置類別細分。開放漏斗允許從後續步驟進入，適合直接填表、社群到頁、換裝置開信。跨裝置的使用者有可能被拆開，勿用最後一步總人數除以第一步總人數推算同一批人的完成率。

- 詢問沿用關鍵事件 generate_lead。line_click、click_email 代表意圖。checkup_consult_submit 是 generate_lead 的子集，不可相加。
- 自查 finish 含「還沒測」，complete 只代表八項都正常。報告摘要在前景曝光至少一半才算，允許部分作答。share 是點「帶著結果免費諮詢」。漏斗 03 呈現先後關係，未要求同一次工作階段。詳見[自查定義](checklist-ga4.md)。
- 巡檢入列只在確認 API 成功後計一次。驗證頁先清除驗證碼，再啟動 GA4，停用自動到頁及 Clarity。已使用、過期、額滿不重計成功。實際報告寄送與失敗以後端 checkup_jobs 狀態核對。checkup_consult_click 是從巡檢報告或未完成通知回到 /?from=checkup#contact，重新整理也可能計次，不能解讀為寄出或開信數。

## 已新增的事件範圍自訂維度

[自訂定義](https://analytics.google.com/analytics/web/#/a379499819p518618006/admin/customdefinitions/hub) 新增自查報告階段 report_stage、自查題目 check_item、自查作答狀態 check_status、巡檢推薦位置 preview_position、巡檢版本 checkup_phase。原有 reason 可區分 invalid、full、expired、rate_limited、verification、unreachable、delivery、network。

## 正式切換

目前 [checkupLive](../shared/checkup-phase.js) 為 false。公開 /tools/website-checkup 顯示候補，/tools/website-audit 顯示正式表單。兩版並存時，正式表單測試也會帶 live，對外成效請另限啟用日期和公開頁面。

1. 正式開放時設定 checkupLive 為 true。公開網址改用正式內容、申請表單與新信件連結，舊 audit 網址保留以承接既有驗證信。推薦卡改送 checkup_live_visible 和 checkup_live_click，避免污染預熱漏斗。兩種版本分別送 prelaunch 和 live，無須修改探索。
2. 以正式建置設定執行 npm run seo:update 更新內容日期，執行 npm run check。部署前另在獨立測試目錄執行下列測試，模擬金鑰的產物不可部署。

```sh
VITE_CLOUDFLARE_TURNSTILE_SITE_KEY=mock npm run render
python3 tests/ga4.py
```

3. 上線後依 [G01](qa.md) 驗收即時收件，核對驗證資料、受檢網址和聯絡資訊皆未出現在事件參數。確認新舊信件可用，並比對後端入列與寄送數量。
