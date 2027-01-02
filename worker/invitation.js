import { checkupLive } from '../shared/checkup-phase.js'
import { lineUrl } from '../shared/line.js'
import { escape, homepage } from '../shared/mail-layout.js'

const contact = homepage + '?from=checkup#contact'
const link = (href, label) =>
  `<a href="${escape(href)}" style="color:#903615;font-weight:bold;text-decoration:underline;white-space:nowrap">${escape(label)}</a>`

function message({ failed, review, incomplete, unavailable }) {
  if (unavailable)
    return [
      '巡檢沒完成，接下來怎麼查？',
      '免費聊 30 分鐘，一起比對你看到的畫面和巡檢紀錄，找出下一步該怎麼驗證。',
    ]
  if (failed)
    return [
      '哪些失效連結要先修？',
      '免費聊 30 分鐘，一起看哪些連結會讓訪客中途卡住，排出修復順序，再教你怎麼驗收。',
    ]
  if (review)
    return [
      review === 1 ? '這一項會影響訪客嗎？' : `這 ${review} 項，哪些值得先處理？`,
      '免費聊 30 分鐘，一起看訪客在詢問或下單前可能卡在哪裡，哪些要先改、哪些可以再觀察。',
    ]
  if (incomplete)
    return [
      '還沒測完的項目，怎麼自己確認？',
      '免費聊 30 分鐘，一起看哪些項目可以手動確認，哪些適合稍後再測。',
    ]
  return [
    '六項都通過，訪客操作也順手嗎？',
    '免費聊 30 分鐘，一起從訪客的角度走一遍網頁，看看從進站到詢問或下單，還有哪一步可以更順。',
  ]
}

export function invitation(result, retry) {
  const [title, description] = message(result)
  const [label, url] = retry || [
    '查看巡檢說明',
    homepage + 'tools/website-checkup' + (checkupLive ? '#audit' : '#checkup'),
  ]
  const button = '用 LINE 預約'
  const reply = '可直接回覆這封信，或'
  const note = retry
    ? '這是單次巡檢通知，不會自動重新申請。'
    : '請保留這封信，方便日後回看報告。i-design 客服同步留存一份副本。'
  const kicker = retry ? '懶豆陪你找原因' : '懶豆陪你看這份報告'
  return {
    footer: {
      kicker,
      title,
      description,
      button,
      href: lineUrl,
      imageHref: lineUrl,
      helpHtml: reply + link(contact, '預約免費諮詢') + '。<br>' + link(url, label),
      note,
    },
    text: [
      kicker,
      title,
      description,
      button + '　' + lineUrl,
      reply + '預約免費諮詢　' + contact,
      label + '　' + url,
      note,
    ].join('\n\n'),
  }
}
