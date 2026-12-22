export type CheckStatus = 'ok' | 'bad' | 'unknown'

export const statusLabel: Record<CheckStatus, string> = {
  ok: '已確認',
  bad: '測了有問題',
  unknown: '還沒測',
}

export type CheckItem = {
  id: string
  name: string
  category: string
  tip: string
  placeholder: string
  next: string
  accept: string
  impact: string
  dont?: { when: CheckStatus[]; text: string }
}

/** Impact order for the top-3 list: lower rank first. */
export const checkItems: CheckItem[] = [
  {
    id: 'form-mail',
    name: '表單送出後，指定信箱收得到信',
    category: '接得到詢問',
    tip: '用手機送一筆有日期的測試，收到後直接回覆。',
    placeholder: '例如 12/22 手機送出，信箱沒收到',
    next: '先確認寄信服務的寄件網域驗證與收件信箱設定，再送一筆測試追蹤每一站。',
    accept: '用手機送一筆有日期的測試，指定信箱收到，且能直接回覆對方。',
    impact: '表單是詢問進門的最後一步，收不到信等於客人敲門沒人聽見。',
    dont: { when: ['bad', 'unknown'], text: '先別投廣告把人導到這個表單，詢問可能直接消失。' },
  },
  {
    id: 'google-index',
    name: 'Google 能找到主要服務頁',
    category: '找得到你',
    tip: '在 Search Console 用完整網址檢查收錄狀態。',
    placeholder: '例如 Search Console 顯示未收錄',
    next: '到 Search Console 檢查主要服務頁的收錄狀態，確認 sitemap 已提交且頁面允許索引。',
    accept: 'Search Console 顯示主要服務頁已收錄，搜尋店名加服務找得到。',
    impact: '客人搜尋時找不到你，網站做得再好也接不到自然詢問。',
    dont: { when: ['bad', 'unknown'], text: '先別大量寫文章，先確認主要服務頁能被找到。' },
  },
  {
    id: 'mobile-button',
    name: '手機看得到詢價按鈕',
    category: '接得到詢問',
    tip: '從社群連結進站，試填一次並檢查鍵盤有沒有擋住按鈕。',
    placeholder: '例如從 IG 連結進站，按鈕被鍵盤擋住',
    next: '用手機從社群連結進站走一次詢價流程，把被鍵盤或浮動元件擋住的按鈕移開。',
    accept: '從社群連結進站，鍵盤彈出時仍看得到並按得到詢價按鈕。',
    impact: '多數客人從手機來，按不到按鈕就直接離開。',
    dont: { when: ['bad'], text: '先別做社群導流，手機客人進來也按不到。' },
  },
  {
    id: 'domain-host',
    name: '網域和主機由自己掌握',
    category: '帳號在自己手上',
    tip: '確認續費日、復原信箱與管理人。',
    placeholder: '例如網域在前設計師帳號，續費日不明',
    next: '登入註冊商與主機後台，確認續費日、復原信箱與管理人，必要時辦理帳號移轉。',
    accept: '能登入註冊商與主機後台，續費日、復原信箱、管理人都是自己的。',
    impact: '帳號不在自己手上，續費或交接出問題時網站可能直接消失。',
    dont: { when: ['bad', 'unknown'], text: '先別換主機或大改版，先確認帳號和續費在自己手上。' },
  },
  {
    id: 'backup',
    name: '知道怎麼從備份還原',
    category: '帳號在自己手上',
    tip: '確認最近一次備份日期、保存位置與還原負責人。',
    placeholder: '例如最近備份 12/18，還沒還原過',
    next: '確認最近一次備份的日期與位置，在測試環境實際還原一次。',
    accept: '知道最近一次備份日期與位置，且有人實際還原成功過一次。',
    impact: '出事時能不能還原，決定網站是停幾小時還是從零重做。',
    dont: { when: ['bad', 'unknown'], text: '先別做大更新，先確認出事時能還原。' },
  },
  {
    id: 'load-speed',
    name: '首頁在行動網路下能順利載入',
    category: '找得到你',
    tip: '關掉 Wi-Fi，試著開啟首頁和主要服務頁。',
    placeholder: '例如關 Wi-Fi，首頁約 8 秒才開',
    next: '關掉 Wi-Fi 實測首頁與主要服務頁，壓縮過大的圖片並移除不必要的外掛。',
    accept: '關掉 Wi-Fi，首頁與主要服務頁能在行動網路順利開啟。',
    impact: '載入太慢的頁面，客人在看到內容前就先離開了。',
  },
  {
    id: 'spam-filter',
    name: '表單能過濾垃圾訊息',
    category: '接得到詢問',
    tip: '向維護者確認有後端驗證與送件頻率限制。',
    placeholder: '例如信箱常收到英文廣告信',
    next: '向維護者確認後端驗證、送件頻率限制與垃圾過濾是否啟用。',
    accept: '維護者能說明後端驗證與送件頻率限制，測試垃圾訊息不會進信箱。',
    impact: '垃圾訊息淹沒信箱時，真正的詢問容易被一起漏掉。',
  },
  {
    id: 'analytics',
    name: '知道每月有多少人來訪',
    category: '知道發生什麼事',
    tip: '登入分析工具，確認最近一週有正常記錄。',
    placeholder: '例如裝了 GA，但沒人看過數據',
    next: '登入分析工具確認最近一週有正常記錄，並能分辨主要流量來源。',
    accept: '分析工具最近一週有正常記錄，能分辨主要流量來源。',
    impact: '沒有數據，改版與投放都只能用感覺判斷。',
    dont: { when: ['unknown'], text: '先別用感覺判斷哪頁有效，先讓數據開始記錄。' },
  },
]

export const categories = ['接得到詢問', '找得到你', '帳號在自己手上', '知道發生什麼事']

export type CheckState = Record<string, { status: CheckStatus; note: string }>

export const emptyState = (): CheckState =>
  Object.fromEntries(checkItems.map((item) => [item.id, { status: 'unknown', note: '' }]))

export function categoryStatus(state: CheckState, category: string): CheckStatus {
  const items = checkItems.filter((item) => item.category === category)
  if (items.some((item) => state[item.id].status === 'bad')) return 'bad'
  if (items.some((item) => state[item.id].status === 'unknown')) return 'unknown'
  return 'ok'
}

export function summarySentence(state: CheckState): string {
  const bad = checkItems.filter((item) => state[item.id].status === 'bad').length
  const unknown = checkItems.filter((item) => state[item.id].status === 'unknown').length
  if (bad) return `有 ${bad} 件事已經確認出問題。先修最影響接單的那件，其他先放著。`
  if (unknown)
    return `網站可能沒壞，但有 ${unknown} 件事你還沒親自證明。客人找不找得到你、聯絡不聯絡得上，現在是猜的。`
  return '八項都親自確認過。改版、換主機或換人交接後，記得再測一次。'
}

/** Red first, then yellow; within a light, impact order (array order). */
export function topThree(state: CheckState): CheckItem[] {
  const bad = checkItems.filter((item) => state[item.id].status === 'bad')
  const unknown = checkItems.filter((item) => state[item.id].status === 'unknown')
  return [...bad, ...unknown].slice(0, 3)
}

export function dontList(state: CheckState): string[] {
  return checkItems
    .filter((item) => item.dont?.when.includes(state[item.id].status))
    .map((item) => item.dont!.text)
    .slice(0, 3)
}

export function reportText(state: CheckState, date: string): string {
  const lines = [
    '網站自查報告（' + date + '）',
    summarySentence(state),
    '',
    ...categories.map((category) => category + '：' + statusLabel[categoryStatus(state, category)]),
    '',
    '逐項結果',
    ...checkItems.map((item) => {
      const entry = state[item.id]
      return (
        '・' +
        item.name +
        '｜' +
        statusLabel[entry.status] +
        (entry.note.trim() ? '｜實測紀錄：' + entry.note.trim() : '')
      )
    }),
  ]
  const top = topThree(state)
  if (top.length) {
    lines.push('', '先處理這 ' + top.length + ' 件')
    top.forEach((item, i) => {
      lines.push(i + 1 + '. ' + item.name, '   下一步：' + item.next, '   驗收：' + item.accept)
    })
  }
  const dont = dontList(state)
  if (dont.length) lines.push('', '現在先別做', ...dont.map((text) => '・' + text))
  return lines.join('\n')
}

/** Compact summary carried into the contact form (starts with 網站自查：). */
export function formSummary(state: CheckState): string {
  const counts = (status: CheckStatus) =>
    checkItems.filter((item) => state[item.id].status === status)
  const bad = counts('bad')
  const unknown = counts('unknown')
  const ok = counts('ok')
  const parts = [
    '網站自查：已確認 ' +
      ok.length +
      ' / 8，有問題 ' +
      bad.length +
      ' 項，還沒測 ' +
      unknown.length +
      ' 項。',
  ]
  if (bad.length) parts.push('有問題：' + bad.map((item) => item.name).join('、') + '。')
  if (unknown.length) parts.push('還沒測：' + unknown.map((item) => item.name).join('、') + '。')
  const notes = checkItems.filter((item) => state[item.id].note.trim())
  if (notes.length)
    parts.push(
      '實測紀錄：' +
        notes.map((item) => item.name + '「' + state[item.id].note.trim() + '」').join('；') +
        '。',
    )
  return parts.join('').slice(0, 1150)
}

export const sampleState: CheckState = {
  'form-mail': {
    status: 'bad',
    note: '12/20 21:14 用手機送出測試詢問，畫面顯示成功，指定信箱到隔天仍未收到；垃圾信匣也沒有。',
  },
  'google-index': {
    status: 'bad',
    note: 'Search Console 顯示 /products 未收錄，搜尋「懶豆網店 保溫杯」只出現社群貼文。',
  },
  'mobile-button': { status: 'ok', note: '從 Instagram 連結進站，鍵盤彈出時按鈕仍可見。' },
  'domain-host': { status: 'unknown', note: '網域在前設計師帳號下，續費日不明。' },
  backup: { status: 'ok', note: '12/18 在測試環境還原上一版成功，花了約 20 分鐘。' },
  'load-speed': { status: 'ok', note: '關掉 Wi-Fi，首頁與商品頁約 3 秒開啟。' },
  'spam-filter': { status: 'unknown', note: '信箱偶爾收到英文廣告信，不確定表單有沒有過濾。' },
  analytics: { status: 'unknown', note: '裝了分析工具，但沒人固定看，也不知道數據正不正常。' },
}
