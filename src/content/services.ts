import { priceOf } from './pricing'
export const services = [
  {
    label: '01 / WEBSITE',
    title: '網站上線與救援',
    price: '部署 NT$3,000 起 · 救援 NT$8,000 起',
    path: '/ai-website-rescue',
    description:
      '網站打不開、表單收不到信？挑一個最影響接單的問題，交給我的技術夥伴修，修完讓你親自驗收。',
    action: '看修復與驗收方式',
  },
  {
    label: '02 / INQUIRY',
    title: '接住每一筆詢問',
    price: priceOf('詢價不漏接'),
    path: '/inquiry-follow-up',
    description: '信收到了，忙起來卻忘了回？讓每筆詢價自動建檔、通知負責人，到期提醒跟進。',
    action: '看詢價流程',
  },
  {
    label: '03 / AUTOMATION',
    title: '省下重複工作',
    price: '小工具 NT$5,000 起 · 自動化 NT$15,000 起',
    path: '/ai-automation',
    description: '訂單從 LINE 抄到 Excel，月底又要重做報表？從你最常重做的一步開始省。',
    action: '看哪些工作能自動化',
  },
]
