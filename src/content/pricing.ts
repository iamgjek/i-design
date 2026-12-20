export const rates = {
  'AI 網站卡關救援': 8000,
  詢價不漏接: 15000,
  實用小工具: 5000,
  一頁式網站: 8000,
  流程自動化: 15000,
  企業形象網站: 18000,
  產品原型: 20000,
  客製管理系統: 35000,
}
export const money = (n: number) => 'NT$' + n.toLocaleString('en-US')
export const priceOf = (name: keyof typeof rates) => money(rates[name]) + ' 起'
export const monthly = '月費制，依範圍報價'
export const prices = (Object.keys(rates) as (keyof typeof rates)[]).map((name) => [
  name,
  priceOf(name),
])
prices.splice(2, 0, ['外部技術顧問陪跑', monthly])
export const faq = [
  [
    '自己查得到問題，還需要找你嗎？',
    '有時間自己修，免費自查表就能幫你開始。卡在後台或怕改壞其他地方，我可以接手修復，交付實測紀錄和後續聯絡方式。',
  ],
  [
    '完全不懂技術，需要先準備需求文件嗎？',
    '不用，告訴我們今天怎麼做、哪裡卡住就好，舉例時記得拿掉姓名、電話和客戶機密',
  ],
  [
    '只有一個小問題，也可以找你們嗎？',
    '可以，有時候調整一張試算表就夠了，如果現成工具能解決，我們會直接告訴你',
  ],
  [
    '真的要請喝咖啡嗎？',
    '不用，線上聊也可以，第一次交流免費，若後續需要開發或維護，都會先另外報價',
  ],
]
