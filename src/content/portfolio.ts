// 作品集案例資料（試做版，2026-12-23）
// TODO（待使用者確認，確認前不要 merge 上線）：
// - 每件的年份與角色（主設計／共同／執行）
// - 可公開的結果數字（沒有就維持質性描述，不要 invent）
// - 客戶／品牌名稱可否露出（Genius、玉山、58Play、mess-book 等目前照企劃檔暫列）
// - 主圖與細節圖原圖（image 欄位預留，換圖時填路徑即可，null 時顯示示意圖佔位）
// 文案來源：workspace/your_files/i-design-portfolio-page-plan-2026-12-23.md 的問題角度，
// 只寫質性描述，不寫未確認事實與數字。

export type PortfolioCategory = 'website' | 'uiux' | 'logo' | 'ecommerce'

export const portfolioFilters: { key: PortfolioCategory | 'all'; label: string }[] = [
  { key: 'all', label: '全部' },
  { key: 'website', label: '網站改版' },
  { key: 'uiux', label: 'UI/UX' },
  { key: 'logo', label: '品牌 LOGO' },
  { key: 'ecommerce', label: '電商' },
]

export type PortfolioCase = {
  slug: string
  path: string
  name: string
  title: string
  description: string
  category: PortfolioCategory
  tag: string
  industry: string
  problemLine: string
  pose: string
  // TODO: 原圖到位後填入圖片路徑（橫式，至少 1600px 寬），null 顯示示意圖佔位
  image: string | null
  service: { path: string; label: string }
  problem: string
  did: string
  result: string
}

const item = (c: Omit<PortfolioCase, 'path'>): PortfolioCase => ({
  ...c,
  path: '/portfolio/' + c.slug,
})

export const portfolioCases: PortfolioCase[] = [
  item({
    slug: 'genius-website',
    name: 'Genius 官網改版＋產品單頁',
    title: 'Genius 官網改版與產品單頁｜品牌官網改版案例',
    description:
      '品牌官網老舊、產品頁說不清賣點時怎麼改？Genius 官網改版與產品單頁敘事的設計案例，問題、做法與結果一次看。',
    category: 'website',
    tag: '網站改版',
    industry: '品牌官網',
    problemLine: '品牌官網老舊，產品頁說不清賣點',
    pose: 'coding',
    image: null,
    service: { path: '/web-design', label: '看企業形象網站設計' },
    problem:
      '官網用了多年，版面與品牌現在的樣子對不上；產品頁資訊很多，卻沒有一條清楚的敘事讓訪客快速理解賣點，看完還是不知道為什麼要選它。',
    did: '官網整體改版，重新整理資訊層級與視覺語氣；產品另外做單頁敘事，從使用情境、特色到規格依序往下讀，讓每一屏只回答一個問題。',
    result: '官網與產品頁的語氣統一，訪客能沿著單頁敘事讀完賣點，不必在多個頁面之間拼湊資訊。',
  }),
  item({
    slug: 'brand-websites',
    name: '品牌官網三種語氣',
    title: '精品、農場食品與企業官網｜品牌網站設計案例',
    description:
      'Luxury webpage、山頂牧場與 THP 三個品牌官網案例：不同產業用不同語氣說話，精品、農場食品與企業資訊各有版式節奏。',
    category: 'website',
    tag: '品牌官網',
    industry: '精品／食品／企業',
    problemLine: '不同產業，官網不能用同一種語氣說話',
    pose: 'wave',
    image: null,
    service: { path: '/web-design', label: '看企業形象網站設計' },
    problem:
      '精品、農場食品與企業資訊三種產業，客人在意的東西完全不同；套同一種模板語氣，哪一家都說不準自己的個性。',
    did: '依產業調整版式節奏與文案語氣：精品留白與大圖、農場食品強調產地與日常感、企業資訊把規格與聯絡方式整理得好找。',
    result: '三個官網各自有清楚的品牌個性，訪客一進站就知道這是誰、賣什麼、怎麼聯絡。',
  }),
  item({
    slug: 'dashboard-ui',
    name: 'IoV／CDN／Asset 儀表板',
    title: 'IoV、CDN 與 Asset 儀表板 UI｜複雜後台介面設計案例',
    description:
      '複雜後台資料怎麼變好讀、好操作？IoV、CDN 與 Asset 儀表板的 UI/UX 設計案例，整理資訊層級與操作動線。',
    category: 'uiux',
    tag: 'UI/UX',
    industry: '系統後台',
    problemLine: '後台資料很多，卻不好讀、不好操作',
    pose: 'think',
    image: null,
    service: { path: '/custom-development', label: '看客製系統開發' },
    problem:
      'IoV、CDN 與 Asset 三套系統的資料量都大，畫面上資訊擠在一起，操作者要找一個數字或狀態，得先花時間掃完整頁。',
    did: '重新整理資訊層級：重要狀態先看見，細節收進下一層；常用操作固定位置，讓每天重複的動作不用重新找。',
    result: '儀表板變得好讀也好操作，找資料與切換功能的路徑變短，新人上手也不用靠口耳相傳。',
  }),
  item({
    slug: 'mess-book',
    name: 'mess-book 品牌全案',
    title: 'mess-book VI、App 與網站｜品牌識別到產品介面案例',
    description:
      'mess-book 從品牌識別、App 介面到網站一條龍的設計案例：同一套視覺語言，怎麼延伸到每個產品接觸點。',
    category: 'logo',
    tag: '品牌全案',
    industry: '品牌識別／App',
    problemLine: '識別、App 與網站各做各的，品牌感對不起來',
    pose: 'cheer',
    image: null,
    service: { path: '/web-design', label: '看企業形象網站設計' },
    problem:
      '品牌識別、App 介面與網站若分開設計，顏色、字體與語氣很容易走樣，使用者在每個接觸點看到的都像不同品牌。',
    did: '先定 VI 視覺語言，再把同一套色彩、字體與圖形邏輯延伸到 App 介面與網站，讓每個畫面都說同一種話。',
    result: '從識別到產品介面一條龍，品牌感一致，後續新增畫面也有規則可循，不必每次重猜。',
  }),
  item({
    slug: 'logo-design',
    name: '日日好魚／JSDWAY LOGO',
    title: '日日好魚與 JSDWAY LOGO 設計｜字標與印刷應用案例',
    description:
      '日日好魚與 JSDWAY 的 LOGO 設計案例：字標怎麼設計，又怎麼應用到貼紙與印刷品上，縮小放大都不走樣。',
    category: 'logo',
    tag: 'LOGO',
    industry: '食品／品牌識別',
    problemLine: 'LOGO 好看還不夠，貼紙與印刷也要能用',
    pose: 'coffee',
    image: null,
    service: { path: '/pricing', label: '看服務費用' },
    problem:
      '字標設計若只看螢幕上的大圖，縮到貼紙尺寸或印在包裝上，筆畫與間距常常糊成一團，品牌名反而讀不出來。',
    did: '以字標為核心設計，調整筆畫粗細與字距，並實際套到貼紙與印刷應用上檢查小尺寸的辨識度。',
    result: 'LOGO 在螢幕、貼紙與印刷品上都維持辨識度，品牌名一眼讀得出來，應用時不必再改圖。',
  }),
  item({
    slug: 'esun-icash',
    name: '玉山 icash 活動頁',
    title: '玉山 icash 活動頁｜金融品牌 RWD 促銷頁面案例',
    description:
      '金融品牌活動頁的響應式與促銷版式怎麼拿捏？玉山 icash 活動頁案例，手機與桌機都好讀、重點一眼看懂。',
    category: 'website',
    tag: 'RWD 活動頁',
    industry: '金融／活動頁',
    problemLine: '促銷資訊很多，手機上卻擠成一團',
    pose: 'badge',
    image: null,
    service: { path: '/one-page-website', label: '看一頁式網站設計' },
    problem:
      '金融活動頁要放的優惠條件與注意事項不少，桌機版排得下，到了手機卻變成長長一串，重點反而被埋住。',
    did: '以響應式版式重新安排閱讀順序：優惠重點先出現，條件與注意事項收進清楚的區塊，手機與桌機共用同一套敘事。',
    result: '活動頁在各種螢幕尺寸都好讀，訪客先看到重點，需要時再往下查細則。',
  }),
  item({
    slug: 'templates-ecommerce',
    name: 'Google Sites 模板／LoveBuy 電商',
    title: 'Google Sites 模板與 LoveBuy 電商｜小店家網站與商品牆案例',
    description:
      '小店家也能用的網站模板與電商商品牆效果：Google Sites 模板與 LoveBuy 電商前端案例，低門檻也能有完整店面。',
    category: 'ecommerce',
    tag: '模板・電商前端',
    industry: '模板／電商',
    problemLine: '小店家預算有限，也想要像樣的店面',
    pose: 'wave',
    image: null,
    service: { path: '/one-page-website', label: '看一頁式網站設計' },
    problem:
      '小店家沒有專職工程師，網站要能自己維護、商品要能快速上架，但現成模板常常不是太陽春，就是改不動。',
    did: '做 Google Sites 模板讓店家自己換內容就能用；LoveBuy 電商前端則把商品牆效果做好，瀏覽與挑選都順暢。',
    result: '小店家用低門檻的方式有了完整店面，維護不用等工程師，商品呈現也不輸大平台。',
  }),
  item({
    slug: '58play-payment',
    name: '58Play 支付流程',
    title: '58Play 支付流程設計｜付款表單與信任感 UX 案例',
    description:
      '付款流程的表單與信任感怎麼設計？58Play 支付流程案例，減少填寫摩擦，讓使用者安心完成付款。',
    category: 'uiux',
    tag: '流程設計',
    industry: '支付流程',
    problemLine: '付款步驟一多，使用者就猶豫離開',
    pose: 'think',
    image: null,
    service: { path: '/custom-development', label: '看客製系統開發' },
    problem:
      '支付流程最怕兩件事：欄位太多填到煩，或畫面看起來不夠可信。任何一步讓人猶豫，訂單就停在付款前。',
    did: '重新整理付款表單的欄位順序與提示，把必要資訊分段呈現，並在關鍵步驟給清楚的狀態回饋，建立信任感。',
    result: '付款流程的填寫摩擦降低，使用者知道自己在哪一步、下一步是什麼，能安心完成付款。',
  }),
]

export const portfolioIndex = {
  path: '/portfolio',
  name: '作品集',
  title: '作品集｜做過的網站，修好的卡關',
  description:
    '十年以上產品與網站專案作品集：官網改版、後台儀表板、品牌識別、LOGO、活動頁與支付流程，每件寫清楚問題、做法與結果。',
}
