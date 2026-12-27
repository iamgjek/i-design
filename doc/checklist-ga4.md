# 網站自查的 GA4 觀察方式

在 [GA4 事件報表](https://support.google.com/analytics/answer/12926615?hl=zh-Hant) 以事件名稱篩選，觀察人數時使用「使用者總數」。事件計數適合看操作頻率，同一人可能改答多次。可依裝置類別、工作階段來源／媒介比較群體。這些事件不提供姓名、聯絡方式或實測備註。

| 要觀察的行為 | 事件名稱 | 計算方式 |
| --- | --- | --- |
| 回答至少一題 | website_check_status | 每次選擇或改答。載入已存答案不算 |
| 八題都已填 | website_check_finish | 包含主動選擇「還沒測」。website_check_complete 只代表八題都是正常 |
| 看到個人報告摘要 | website_check_report_view | answered_count 為已填題數，report_stage 為 partial 或 complete |
| 開啟範例頁 | website_check_sample_view | 原有的開頁事件 |
| 看到範例摘要 | website_check_sample_visible | 不計入個人報告或作答人數 |

兩種摘要都在前景分頁且至少 50% 的摘要段落進入視窗時記一次。捲動或重點目前分頁不重算，回清單後再開報告會重新記錄。這只能驗證摘要曝光，無法判定讀完。新增事件從部署後開始，舊資料無法回填。

## 漏斗

在 [探索 → 漏斗探索](https://support.google.com/analytics/answer/9327974?hl=zh-Hant) 以事件名稱建立兩個封閉式漏斗，允許步驟間有其他事件。

1. 自查後看報告。website_check_status → website_check_report_view。可再加 website_check_share 觀察帶著結果前往諮詢的人數。預覽不必先填完八題。
2. 範例帶動自查。website_check_sample_visible → website_check_status → website_check_report_view。

另看個人報告事件的總使用者可涵蓋直接回來看已存報告的人。要比較部分與完整報告，可將 report_stage 註冊為事件範圍的自訂維度。觀察上述兩個漏斗只需事件名稱。

## 驗收

在正式站依序開範例、回自查、選一題、切換到報告，在 GA4 即時報表核對事件順序。自動化測試僅驗證本機 dataLayer，會攔截對外的分析請求。
