import { priceOf } from './pricing'
export const services = [
  {
    label: '01 / RESCUE',
    title: 'AI 網站卡關救援',
    price: priceOf('AI 網站卡關救援'),
    path: '/ai-website-rescue',
    description:
      'Google 搜不到、手機跑版、詢價信沒收到？挑一件，我進到你授權的後台修。收信案會用手機實際送件，確認你能收到、能回覆。交付後有問題，直接回信找我。',
    action: '看修復與驗收方式',
  },
  {
    label: '02 / SELF CHECK',
    title: '想先自己試試？',
    price: '免費，不用註冊',
    path: '/tools/website-checklist',
    description:
      '從收信、搜尋到手機操作，勾選你已確認的項目。清單會提示接下來優先檢查的三件事。能自己解決，就省下這筆錢。',
    action: '開始八項自查',
  },
]
