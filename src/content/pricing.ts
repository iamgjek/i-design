export const rates = {
  網站調整: 3000,
  實用小工具: 5000,
  一頁式網站: 8000,
  流程自動化: 15000,
  企業形象網站: 18000,
  產品原型: 20000,
  客製管理系統: 35000,
}
export const money = (n: number) => 'NT$' + n.toLocaleString('en-US')
export const prices = Object.entries(rates).map(([name, amount]) => [name, money(amount) + ' 起'])
export const faq = [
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
