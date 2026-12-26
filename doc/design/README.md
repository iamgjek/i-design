# i-design 設計指南

從使用者要完成的事選版型，再選現有元件。頁面決定內容和順序，元件處理狀態與外觀，共用數值由 token 管理。

| 這次要做什麼 | 從哪裡開始 | 交付前要能回答 |
| --- | --- | --- |
| 做封面、換圖、選色或排字 | [品牌與視覺基礎](foundations.md) | 這是官網互動介面，還是社群輸出？ |
| 做服務頁、工具、文章或列表 | [頁面組合與間距](patterns.md) | 哪一層負責留白？主要行動在哪裡？ |
| 加按鈕、問答、表單或結果 | [元件介面與狀態](components.md) | 現有插槽或變體能否完成？ |
| 修改共用規格、驗收畫面 | [變更與驗收](review.md) | 哪些頁面會一起改變？ |

## 一次改對位置

例如「工具頁的 FAQ 距離下一區太遠」，先看 FAQ 的 split 是否直接接到 RelatedLinks 的 Section。若中間多了一層容器，先修組合。若所有區塊都需要改距離，才調整 `--section-gap`。若是問題文字離答案太遠，改的是 `FaqItem` 內距。

| 責任 | 維護位置 | 邊界 |
| --- | --- | --- |
| 品牌識別 | Obsidian 專案的 `i-design-cis-v2/CIS-v2.md` 與同層素材 | 決定標誌、角色、品牌色與社群輸出 |
| 全站數值 | [tokens.css](../../src/styles/tokens.css) | 基礎值供語意 token 引用，例如 `--orange → --cta-bg` |
| 元件 | [components](../../src/components) 及各自的 CSS Module | 保有自己的字級、內距、互動與鍵盤行為 |
| 區塊和頁面 | [sections](../../src/sections) | 選元件、安排欄寬與順序。工具頁由 Hub 組合 PageHead、操作區、FAQ 與 RelatedLinks |
| 文案和邏輯 | [content](../../src/content)、[features](../../src/features) | 傳入資料與狀態，避免把費用、試算公式寫進展示元件 |

## 制定依據

以 [main 的 ce26521](https://github.com/iamgjek/i-design/commit/ce26521f151ed1ca58abe362e58d8dc81569a145) 為基準。[Phase 41–54 的差異](https://github.com/iamgjek/i-design/compare/d5885c9...ce26521) 涵蓋 57 個檔案。

- Phase 41–44 抽出頁首、清單、表單、結果、票卡與步驟，集中管理字級與色值。
- Phase 45–49 調整工具頁銜接、FAQ 展開提示，統一主要按鈕和展示標題。
- Phase 50–54 收斂聯絡區前的留白，讓相鄰區塊共用一份間距，並把 split 分隔線移入底部留白。

本指南記錄官網現況與新增設計的選用原則。數值更新以程式為準，品牌原稿以 CIS v2 A 版為準。後續的對比、鍵盤操作、標題和欄位尺寸修正列於[回歸檢查](review.md)。
