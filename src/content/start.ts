import { checklist, goLiveCheck } from './hubs'
import { priceOf, timing } from './pricing'

/** 「第一次來」品牌探索指南：從「我會什麼」改成「你卡在哪」，客人只需認出症狀 */
export const startGuide = {
  path: '/start',
  name: '第一次來',
  title: '第一次來？3 分鐘看懂找 i-design 懶豆幹嘛',
  description:
    '第一次來 i-design 懶豆？先認出你卡在哪：網站還沒正式上線、客人找不到你，或詢問進不來。3 分鐘看懂第一步、公開起價與找懶豆修的進行方式。',
  lead: '你用 AI 做了網站，卡住的那一步，i-design 懶豆幫你修到好。AI 負責生，懶豆負責讓客人找得到你。',
  situations: [
    {
      title: '網站還沒正式上線',
      symptom: '網域綁好了打不開、只有自己看得到、連結傳出去像詐騙',
      firstStep: '先做 5 關上線驗收，確認客人打得開、你收得到詢問',
      firstStepHref: goLiveCheck,
      firstStepLabel: '先做 5 關上線驗收 →',
      fix: `部署上線 ${priceOf('網站部署上線')}，不只放上去，還確認客人找得到、詢問收得到`,
      fixHref: '/website-deployment',
      fixLabel: '看網站部署上線 →',
    },
    {
      title: '網站上線了，但客人找不到我',
      symptom: 'Google 搜不到、AI 搜尋不提我、只有打全名才找得到',
      firstStep: '自查裡的搜尋與 AI 能見度項目先測',
      firstStepHref: checklist,
      firstStepLabel: '先測搜尋與 AI 能見度 →',
      fix: `單項救援 ${priceOf('AI 網站卡關救援')}，沒修好不收修復費`,
      fixHref: '/ai-website-rescue',
      fixLabel: '看 AI 網站卡關救援 →',
    },
    {
      title: '客人來了，但詢問進不來',
      symptom: '表單送了沒收到信、手機按鈕按不到、價格藏太深沒人問',
      firstStep: '自己先送一次表單，確認信箱和後台都收到',
      firstStepHref: '/insights/vibe-coding-form',
      firstStepLabel: '先看表單收不到信怎麼查 →',
      fix: `詢問跟進 ${priceOf('詢價不漏接')}，含表單實測與通知整理`,
      fixHref: '/inquiry-follow-up',
      fixLabel: '看詢價不漏接 →',
    },
  ],
  steps: [
    ['先自己確認，或直接說症狀', '先免費自查，或直接 LINE 說你的症狀'],
    ['免費諮詢，先判斷要不要修', `免費諮詢 ${timing.consult}，懶豆判斷問題在哪、要不要修`],
    ['事前報價，修完實測驗收', `事前報價，修完實測驗收，${timing.warranty}同問題保固`],
    ['沒修好，不收修復費', '沒達到驗收標準不收修復費，事前約定的診斷費除外'],
  ] as [string, string][],
  reasons: [
    '懶豆的主人從網路泡沫化前就開始做網站，Delta、矽品初代網站出自他手',
    '20 年以上網站、10 年以上產品經驗，個人工作室、本人執行',
    '不賣你用不到的東西：能自己修的，指南裡就寫了',
  ],
  questions: [
    [
      '一定要用 AI 做的網站，才能找懶豆嗎？',
      '不用。先提供公開網址和遇到的問題，祂會先看平台支援哪些調整，再告訴你第一步。',
    ],
    [
      '免費諮詢要先準備什麼？',
      '不用規格書。準備公開網址、你卡住的那一步，和你希望客人完成的事就夠了，不要貼密碼或客戶資料。',
    ],
  ] as [string, string][],
}
