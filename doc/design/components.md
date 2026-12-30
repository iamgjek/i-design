# 元件介面與狀態

[指南首頁](README.md) · [組合範例](patterns.md) · [驗收](review.md)

## 頁首和導覽

- [PageHead](../../src/components/PageHead.tsx) 接收已註冊的 `path` 和 `title`。依需要補 `eyebrow`、`lead`、`actions`、`aside`。預設 cover 用於雙欄，narrow 用於無側欄窄版，tool 配小懶豆。children 排在導言與行動列之間。
- Breadcrumb 由 [breadcrumbs](../../src/content/breadcrumbs.ts) 按路徑產生，與 SEO BreadcrumbList 共用。名稱預設取自 [sources](../../shared/sources.js)，公開名稱與通知簡稱不同時在 breadcrumbs 集中設定。每頁以「首頁」起頭，依序連向各上層，最後一項用 `aria-current="page"` 且不提供連結。字級 15 px、字重 600，分隔符跟隨下一項換行。
- 工具中心全站寫作「免費工具中心」。範例頁完整路徑為「首頁 / 免費工具中心 / 網站自查表 / 網站自查範例報告」。加新頁時逐層確認名稱和網址都有登記。
- Eyebrow 放分類短語。工具頁傳入 `variant="tool"` 和 `eyebrow`，使用共用眉標與深橘文字。頁首的 actions 自帶 CtaRow。
- 封面緊接 Section 時，由頁首的 `--head-gap` 保留 40px，首節不再加上內距。
- 聯絡區維持滿版深藍底，標題與表單共用一般內頁的左緣，兩側至少留 7%，內容最寬 1180px。導覽列維持原有全寬版型。

## 行動與回饋

首屏只保留一個完整可見的橘色主按鈕。內文主按鈕完整落在首屏時，頁首諮詢使用 `tone="secondary"` 紙白底。其餘情況由頁首諮詢擔任主行動。視窗改變時以頁面頂端為基準重新判斷。

[CtaButton](../../src/components/CtaButton.tsx) 有 `href` 就輸出連結。執行原地操作時省略 href，預設為 button，送表單明寫 `type="submit"`。

| 變體 | 使用時機 | 狀態 |
| --- | --- | --- |
| default | 頁面最重要的行動 | 橘底、墨棕字、2 px 邊框、膠囊。硬陰影由 4 × 5 到滑入 6 × 8，再到按下 2 × 2 px |
| compact | 空間有限的短標籤 | 同主按鈕，內距縮小且不換行。長文案改用可換行的 default |
| quiet | 次要諮詢、重複入口 | 底線文字，無底色與陰影 |

焦點外框 3 px，保留陰影與焦點外側空間。減少動態時取消位移與轉場。送出中由呼叫端提供 disabled 和「送出中」標籤，失敗保留輸入並提供重試。連結沒有原生 disabled 行為。

## 標題、清單與角色

| 元件 | 選用規則 | 注意事項 |
| --- | --- | --- |
| [Section、SectionHead](../../src/components/Section.tsx) | Section 管上下距，narrow 限寬。SectionHead 接 title 和可選 eyebrow | 預設 h2。工具主區和 FAQ 用 display，相關連結用 size="compact"，只有真正的第三層標題才傳 level={3} |
| [RelatedLinks](../../src/sections/RelatedLinks.tsx) | 延伸閱讀、相關服務、其他免費工具傳 title 和 links | 統一單欄、compact h2 與實線清單。沿用父頁欄寬，不再包 split。空陣列省略整區 |
| [LinkList](../../src/components/Section.tsx) | links 傳入唯一 href 與清楚的 label | 空陣列不輸出。https 連結顯示 ↗，其他顯示 →。箭頭對讀屏隱藏 |
| [FaqItem](../../src/sections/FaqItem.tsx) | question 是問題，children 是答案 | 原生 details / summary。收合顯示星號與加號，展開改橘色題目與減號。保留鍵盤開合 |
| [StepsList](../../src/components/Steps.tsx) | split 傳 title、body 物件陣列。plain 傳文字項目。inline 加傳整組 title | 有順序意義優先用前兩種有序清單。inline 適合短摘要 |
| [TicketCard](../../src/components/Ticket.tsx) | eyebrow、src、children 組合成角色票卡。獨立補充用 as="aside" 加 ariaLabel | 底色統一使用 --honey，眉標用 --navy。div 和 aside 皆保持完全不透明。圖片預留 260 × 230。裝飾圖保留空 alt，有獨立訊息才寫替代文字 |

## 表單和結果

[Form 模組](../../src/components/Form.tsx) 負責呈現，父層管理值、驗證、計算與送出。

1. FormField 用 label 包住一個控制項。一般文字輸入採 `--field-height`（48 px）與 `--field-radius`（12 px），textarea 最低 125 px。深底用 `variant="contact"`。失敗時設 `aria-invalid`，用 `aria-describedby` 連到可修正的錯誤說明。
2. SegmentedControl 傳 `options`、`value`、`onChange`、`ariaLabel`。未選用 null。試算用 pills，自查用 joined。兩者都使用原生 radio 並自動分組。自訂 name 時保持跨組唯一。joined 的警示選項可加 `tone="alert"`，選取後為橘底墨棕字。
3. ResultBlock 內用 ResultLine 包 ResultNumber 與單位，ResultRow 列明細，ResultDetail 解釋下一步。需播報時用 `live` 產生 status，讓容器先掛載再更新內容。無效輸入顯示補填指引，避免把未知結果顯示為零。
