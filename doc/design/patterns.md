# 頁面組合與間距

[指南首頁](README.md) · [元件選用](components.md) · [驗收](review.md)

## 先決定讀者的下一步

| 頁型 | 建議閱讀順序 | 保留的差異 |
| --- | --- | --- |
| [服務與報價](../../src/sections/Guide.tsx) | PageHead → 步驟或服務說明 → FAQ → 延伸閱讀 → 聯絡 | 頁首右側 TicketCard 放價格或一句承諾，主要行動指向諮詢 |
| [免費工具](../../src/sections/Hub.tsx) | PageHead（tool）→ Section（narrow）→ FAQ → RelatedLinks | 先完成任務，其他工具排在頁尾。靠字級、留白、細線分群，避免每組輸入都包卡 |
| [文章](../../src/sections/Story.tsx) | 標題與導言 → 內文小節 → FAQ 或相關連結 | 內文 h2 用編輯級，FAQ 用展示級 SectionHead，延伸閱讀用 RelatedLinks |
| [案例與知識列表](../../src/sections/Hub.tsx) | 頁首 → 編號與條目 → 詳情連結 | 編號協助掃讀，避免每列重複懶豆 |
| [首頁](../../src/sections/Hero.tsx) | Hero 說明能解決的問題 → 主行動與次連結 → 服務與案例 | 保留首頁專屬構圖與全域 section 樣式 |

頁面先定一個主要行動。試算頁把重點留給試算，諮詢可降為文字連結。服務頁用「免費諮詢」搭配「比較服務費用」，讓訪客能預期點擊後的去向。

## 三種距離，分開量測

1. **頁首到首段**由 PageHead 提供 `--head-gap`（40 px）。工具頁首直接接窄欄 Section，此處由頁首與後續區塊各負責一側留白。一般 cover 以底部外距保留至少 40 px。相鄰內容已有更大的上外距時取較大值。緊接的 split 取消頂部 padding，避免重複計算。
2. **標題到所屬清單**由 Section 內的 SectionHead 提供 `--section-head-gap`（32 px）。LinkList 和 FAQ 自帶 `--divider`，外層不用補線。
3. **兩區內容之間**由 `--section-gap` 控制，值為 `clamp(48px, 6vw, 96px)`。Section 上下各一份，相鄰同類兄弟抵銷一份。最後一區保留底距到聯絡區。

[Section](../../src/components/Section.module.css) 與 [Guide 的 split](../../src/sections/Guide.module.css) 分別處理相鄰規則。split 後直接接 Section 時，由 Section 提供上距，split 取消底距和額外底線。插入 wrapper 或加原生 `<section>` 都可能改變間距。原生標籤還會吃到全域 padding 和底線，新增時先檢查 computed style。

### split 的線放在哪裡

相鄰 split 的分隔線由上區 `::after` 畫在底部留白內，使用 1 px 實線。線到下一標題的距離取 32 px 與區距一半的較小值。以下量到線的下緣，假設內容無額外外距。

| 視窗寬 | 上區內容末端 → 線下緣 | 線下緣 → 下區標題 | 合計 |
| --- | ---: | ---: | ---: |
| 390 px | 24 px | 24 px | 48 px |
| 1200 px | 40 px | 32 px | 72 px |
| 1600 px | 64 px | 32 px | 96 px |

這個上限只影響 split 底線。SectionHead 下方的 32 px 維持原值。

### 欄寬與縮排

Guide 容器取 86% 與 1180 px 的較小值，窄欄上限 880 px。cover 用 1.55∶1，split 用 1∶1.65，欄距 7%。兩者在 ≤800 px 改單欄，間距 32 px。先用 960、800 px 檢查平板與手機，再依工具輸入區的 760 px 等局部斷點驗證。元件內距優先從 `--space-1` 到 `--space-8` 選用，依序為 4、8、12、16、24、32、48、64 px。

## 免費工具的五種內容

五頁共用 [Hub](../../src/sections/Hub.tsx) 和 [工具資料](../../src/content/hubs.ts)。外層用 Guide，頁首、FAQ 和相關連結上限 1180 px。操作區置中，上限由 `--content-narrow` 設為 880 px。主標與一般內頁同級，≤800 px 時小懶豆移至眉標右側，留整行給主標與導言。

| 頁面 | 窄欄內容 | 操作區之後 |
| --- | --- | --- |
| 免費工具中心 | 展示級標題、三項工具和範例入口 | FAQ，省略重複的工具清單 |
| 網站自查表 | 「自查清單」與「自查報告」切換，保留進度和備註 | FAQ、延伸閱讀與相關服務、其他兩項工具 |
| 網站自查範例報告 | 模擬報告與開始自查的行動 | 延伸閱讀與相關服務、其他兩項工具 |
| 自動化工時試算 | 工時輸入、節省時間與回收期 | FAQ、延伸閱讀與相關服務、其他兩項工具 |
| 網站費用試算 | 網站類型、費用欄位與預算 | FAQ、延伸閱讀與相關服務、其他兩項工具 |

### 工具操作與延伸閱讀

五頁共用 [ToolActions](../../src/sections/ToolActions.tsx)。主按鈕和次要連結在桌機置中並排，手機改成滿寬主按鈕與置中的次要連結。工具中心提供諮詢和範例入口，範例報告引導開始自查，兩頁都省略個人結果操作列。

自查報告與兩個試算頁傳入 result。操作列固定三欄，依序為修改、複製摘要、重新開始。試算的修改按鈕回到輸入欄，重新試算恢復示例值。輸入無效時停用複製並隱藏 LINE 分享，保留一般諮詢。試算頁的諮詢不會自動送出數值。

工具內頁一律由 Hub 在 FAQ 後依序放置兩個 RelatedLinks，第一組為案例與相關服務，第二組為其他免費工具。範例報告沿用自查頁的連結，略過 FAQ。工具中心已列出全部工具，略過這兩組清單。

### 自查清單與報告

清單以填寫為主，分四組呈現八題。進度每一段代表一個已回答項目。填完第一題開放報告預覽，最後一題填完後由使用者按「查看自查報告」切換。回清單可修改答案，重新檢查才清空資料。初次操作說明收在清單上方。

個人與範例共用 [ReportSheet](../../src/sections/CheckReport.tsx)。蜂蜜黃頁眉標記日期和資料狀態，紙白內頁依序呈現結論、三種狀態的數量、優先處理項目和其餘結果。優先處理最多三項，第一項預設展開。每個項目只出現一次。範例頁註明模擬資料，另提供開始自查的入口。

「還沒測」是使用者主動選擇的答案。未填題數另列，排除於狀態統計、優先順序、後續建議與分享明細之外。

手機操作區進入視窗時暫時隱藏浮動 LINE 入口。報告下方依序放置操作列和諮詢入口，閱讀時不疊加浮動按鈕。

- 「修改答案」「複製摘要」「重新檢查」三欄等寬，手機圖示在文字上方，桌機並排。複製結果由 status 回報。
- 只留一個「帶著結果免費諮詢」主按鈕，另提供複製摘要並開啟 LINE 的連結。手機兩者置中排列。
- 案例與服務放在 FAQ 後的 RelatedLinks，使用具體的連結名稱，省略各列重複的「延伸閱讀」。

FAQ 使用一般頁面的 split 和展示級 SectionHead，桌機左標題右問題，手機改單欄。欄位標籤、自查分類和報告內部小節沿用各自的閱讀層級。

## 組合範例

以下片段放在 `src/sections` 下，父頁提供容器與 `#contact`。PageHead 會包好 CtaRow。FAQ 與延伸閱讀維持相鄰，沒有連結時省略整區。

```tsx
import PageHead from '../components/PageHead'
import { CtaButton } from '../components/CtaButton'
import { Section, SectionHead, type ListLink } from '../components/Section'
import FaqItem from './FaqItem'
import RelatedLinks from './RelatedLinks'

export function ServiceIntro({ links }: { links: ListLink[] }) {
  return (
    <>
      <PageHead
        variant="narrow"
        path="/ai-website-rescue"
        title="AI 網站卡關救援"
        lead="從客人第一次進站到送出詢問，找出卡住的步驟。"
        actions={<CtaButton href="#contact">預約健檢</CtaButton>}
      />
      <div>先準備網站網址，以及一個你希望客人完成的動作。</div>
      <Section>
        <SectionHead title="常見問題" />
        <FaqItem question="需要提供後台密碼嗎？">只需要公開網址。</FaqItem>
      </Section>
      <RelatedLinks title="延伸閱讀" links={links} />
    </>
  )
}
```
