import { checkup, websiteAudit, checkupLive } from '../../shared/checkup-phase.js'
export { checkup, websiteAudit }
export const website = '/website-services'
export const workflow = '/workflow-assessment'
export const toolsHome = '/tools'
export const checklist = '/tools/website-checklist'
export const goLiveCheck = '/insights/ai-website-go-live'
/** 三工具分工單一來源：還沒上線或剛上線→5 關；上線一陣子沒客人→8 項自查；不想自己查要報告→巡檢 */
export const toolCrosslinks = [
  { id: 'goLive', href: goLiveCheck, situation: '還沒上線，或剛上線', label: '先做 5 關上線驗收' },
  { id: 'checklist', href: checklist, situation: '上線一陣子，卻沒什麼客人', label: '做免費 8 項自查' },
  { id: 'checkup', href: checkup, situation: '不想自己查，想要一份報告', label: '看網站自動巡檢' },
] as const
export type ToolCrosslinkId = (typeof toolCrosslinks)[number]['id']
const toolChoiceQuestion = [
  '巡檢、8 項自查和 5 關上線驗收差在哪？',
  '還沒上線或剛上線，先做 5 關上線驗收，確認客人打得開、你收得到詢問。上線一陣子卻沒客人，做免費 8 項自查，找出優先處理的問題。不想自己查、想要一份報告，就用巡檢填網址收報告，開放前可先在巡檢頁登記。',
]
export const timeCost = '/tools/automation-time-calculator'
export const siteCost = '/tools/website-cost-calculator'
const checkupScope = [
  '網站自動巡檢和人工網站健檢有什麼不同？',
  '網站自動巡檢免費抽查一個公開網頁的 6 個項目，結果寄到你的信箱。人工網站健檢會依你的營運目標，從整站檢視訪客詢問、購買或訂閱的流程，提出改善順序與改版建議。免費 30 分鐘諮詢可以先討論巡檢結果，不包含完整的人工網站健檢。',
]
export const sampleReport = {
  path: checklist + '/sample',
  name: '網站自查範例報告',
  eyebrow: 'WEBSITE CHECKLIST',
  description: '8 項檢查做完會拿到什麼？先看一份模擬報告，再決定要不要開始。',
  questions: [],
}
const pages = [
  {
    path: website,
    name: '網站問題與救援',
    title: '網站問題與救援｜Google 搜不到、表單收不到信怎麼辦？',
    description:
      'Google 搜不到、手機按不了、表單送出沒下文？先選你遇到的情況。有時間就自己試，卡住了就交給我，修完用原本的裝置測給你看。',
    questions: [
      [
        '一定要用 AI 做的網站才能找你嗎？',
        '不用。先提供公開網址和遇到的問題，我會先看平台支援哪些調整。',
      ],
      ['收到詢問後常忘了回呢？', '若已經能正常收信，可以直接看流程自動化，安排建檔、分派和提醒。'],
    ],
  },
  {
    path: workflow,
    name: '免費工作流程評估',
    title: '免費工作流程評估｜找出值得自動化的重複工作',
    description:
      '不用先學 AI。選一件常常重做的事，看看能省下哪個步驟，再決定用現有工具或找我協助。',
    questions: [
      ['需要提供公司資料嗎？', '用虛構的訂單或去識別化的範例，就能聊清楚現在怎麼做。'],
      [
        '每個流程都需要 AI 嗎？',
        '固定格式先試公式或規則，遇到自由文字才評估 AI。需要判斷的結果保留人工確認。',
      ],
    ],
  },
  {
    path: toolsHome,
    eyebrow: 'FREE TOOLS',
    name: '免費工具中心',
    title: '免費工具中心｜網站自查、建站費用與自動化工時試算',
    description: '前三項工具可直接使用，免註冊。第 4 項網站自動巡檢即將推出，可先看報告範例。',
    questions: [
      [
        '會收到推銷信嗎？',
        '前三項工具都免填信箱。若登記網站自動巡檢的上線通知，只會收到一次通知。',
      ],
      ['試算可以當報價嗎？', '結果提供初步預算參考，確切範圍與報價會在合作前確認。'],
    ],
  },
  {
    path: checkup,
    eyebrow: 'COMING SOON',
    name: '網站自動巡檢',
    title: '網站自動巡檢即將推出｜免費檢查 6 項網站設定，預覽 Email 報告',
    description:
      '客人找得到聯絡方式嗎？用手機看，詢價按鈕有沒有被擋住？免費巡檢會檢查一個公開網頁，把檢查結果和優先修復建議寄到你的信箱。',
    questions: [
      checkupScope,
      toolChoiceQuestion,
      [
        '上線後，怎麼收到免費巡檢報告？',
        '填入一個公開網址和 Email，在 15 分鐘內開啟驗證信，按下「確認並開始巡檢」。看到排隊成功的訊息後就能關閉頁面，檢查完成會寄來完整報告。請保留郵件，方便日後回看。',
      ],
      [
        '只有一頁、沒有詢問表單，也能檢查嗎？',
        '可以。像是點「聯絡我們」會跳到同一頁下方，巡檢會確認對應區塊是否存在，也會找出 Email、電話或 LINE 連結。實際點擊和收信仍需自行確認。',
      ],
      [
        '免費巡檢有次數限制嗎？',
        '每天最多受理 20 份申請，每個信箱在 24 小時內最多申請 2 次。當天檢測額度用完會提前截止，請明天再來。',
      ],
      [
        '登記後會定期收到報告嗎？',
        '「上線通知我」只會在開放時寄一封通知。免費巡檢每次檢查一個網頁，想比較修改前後的差異，可以用同一個網址再申請一次。',
      ],
    ],
  },
  {
    path: websiteAudit,
    eyebrow: 'WEBSITE CHECKUP',
    name: '網站自動巡檢',
    title: '免費網站自動巡檢｜檢查連結、搜尋設定與網站回應速度',
    description:
      '輸入公開網址，驗證信箱後就能收到一份檢查清單，看看網頁能否開啟、連結是否失效，以及下一步該怎麼做。',
    questions: [
      checkupScope,
      toolChoiceQuestion,
      [
        '免費報告會檢查哪些項目？',
        '免費版檢查一個公開頁面的聯絡方式、最多 5 個站內網址、頁內導覽、搜尋設定、回應速度與基本防護，並以瀏覽器模擬手機和電腦版面。',
      ],
      [
        '巡檢會送出我的表單嗎？',
        '免費檢查只會開啟公開頁面。後續若要測試表單，我們會先取得站主同意，約定測試內容和收件方式。',
      ],
      [
        '可以定期收到報告嗎？',
        '目前提供單次檢查。日後可在信箱搜尋網站名稱與「網站自動巡檢報告」回看。',
      ],
    ],
  },
  {
    path: checklist,
    eyebrow: 'WEBSITE CHECKLIST',
    name: '網站自查表',
    title: '免費網站自查表｜8 項檢查找出優先改善項目',
    description:
      '網站能打開，客人也能順利找到你嗎？勾選已親自確認的項目，再查看前 3 件待確認的事。這份自查不會自動掃描網站。',
    questions: [
      [
        '選「還沒測」代表故障嗎？',
        '不代表故障，只代表還沒確認。建議先按提示親自測一次，再改選「正常」或「有問題」，並記下裝置、時間與結果。',
      ],
      [
        '什麼時候需要付費救援？',
        '如果修不好或沒時間處理，告訴我哪一步卡住。我會先和你約好驗收標準，接手修復，再交付實測紀錄。',
      ],
    ],
  },
  {
    path: timeCost,
    eyebrow: 'AUTOMATION TIME CALCULATOR',
    name: '自動化工時試算',
    title: '流程自動化工時與成本試算｜估算一年能省下多少時間',
    description:
      '每天整理訂單、核對文件或重做報表，值得花錢改善嗎？用工作量和人力成本估算每年可省下的時間與理論回收期。',
    questions: [
      ['節省比例怎麼估？', '拿 10 筆樣本計時。原本每筆 10 分鐘，改完含複核要 6 分鐘，就填 40%。'],
      ['什麼情況不適合投入？', '如果工作很少發生或多數都要人工判斷，先試共用範本，再評估開發。'],
    ],
  },
  {
    path: siteCost,
    eyebrow: 'WEBSITE COST CALCULATOR',
    name: '網站費用試算',
    title: '網站設計費用試算｜一頁式與企業網站第 1 年預算',
    description:
      '從零做一個網站要準備多少錢？選擇網站類型，輸入網域年費和主機月費，分開看第一次建置和之後每年要付的費用。',
    questions: [
      ['已經有網站怎麼辦？', '先確認能否局部修正，已有網站不用直接套用整站建置價格。'],
      ['還有哪些費用？', '攝影、文案、維護、金流、會員、後台與第三方用量等依需求另估。'],
    ],
  },
]
export const hubs = checkupLive
  ? pages.map((page) =>
      page.path === checkup
        ? {
            ...pages.find((p) => p.path === websiteAudit)!,
            path: checkup,
            title: '免費網站自動巡檢｜檢查 6 項網站設定，Email 收報告',
            description:
              '輸入公開網址和收件信箱，確認申請後，自動檢查聯絡連結、手機版面、搜尋設定與回應速度，透過 Email 取得改善建議。',
          }
        : page,
    )
  : pages
export const toolPages = hubs.filter(
  (h) => h.path !== websiteAudit && h.path !== checkup && h.path.startsWith('/tools/'),
)
