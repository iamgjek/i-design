import { escape, homepage, mailLayout, taipeiDate } from '../shared/mail-layout.js'

const checkupUrl = homepage + 'tools/website-checkup#checkup'
const contactUrl = homepage + '?from=checkup#contact'
const followUp = '輸入同一個網址，對照兩次報告，看看哪些問題已經解決。'

const needsLayoutReview = ([, , status]) => status === '待確認' || status === '超出螢幕'

const reasons = new Map([
  ['timeout', '網頁載入逾時'],
  ['navigation', '無法開啟受檢頁面'],
  ['budget', '本次檢測時間用完'],
  ['quota', '瀏覽器今日額度已用完'],
  ['busy', '瀏覽器資源暫時不足'],
  ['browser', '瀏覽器未能完成檢測'],
])

const speedTargetMs = 800
const speedReviewMs = 1000

function speedStatus(ms) {
  if (!Number.isFinite(ms) || ms < 0) return '未完成'
  if (ms <= speedTargetMs) return '正常'
  return ms <= speedReviewMs ? '接近目標' : '建議複測'
}

function findings({
  devices = [],
  flags,
  links,
  missing,
  url,
  entry,
  elapsed,
  samples,
  meta = {},
  views = [],
}) {
  const ok = links.filter((link) => link.status === '正常').length
  const secure = url.startsWith('https:')
  const check = '待確認'
  const state = (value) => (value ? '正常' : check)
  const canonical = meta.canonical === url
  const speed = speedStatus(elapsed)
  const seconds = (ms) =>
    (ms / 1000).toFixed(Number.isInteger(ms) ? 3 : 4).replace(/(\.\d\d)0$/, '$1') + ' 秒'
  const sampleText = samples
    ? '有效取樣 ' + samples.length + '/3 次（' + samples.map(seconds).join('、') + '）。'
    : ''
  const timing =
    sampleText +
    (speed === '未完成'
      ? '不足兩次，無法判讀速度。'
      : (samples ? '中位數 ' : '實測 ') +
        seconds(elapsed) +
        ' · 建議 ' +
        speedTargetMs / 1000 +
        ' 秒內。' +
        (speed === '接近目標' ? '本次略高於目標，仍在容許範圍內，計入通過。' : ''))
  const contacts = []
  const form = views.find((v) => v.inquiry)?.inquiry
  if (form)
    contacts.push([
      '疑似詢問表單',
      (form.button
        ? form.disabled
          ? '送出按鈕目前停用，可能需先填完資料。'
          : '找到送出按鈕。'
        : '未辨識到標準送出按鈕。') + (form.required ? '有標示必填欄位。' : '未見標準必填標記。'),
      form.button && !form.disabled ? '已找到' : check,
    ])
  const noindex = flags.noindex || views.some((v) => v.noindex)
  const h1 = views.length ? views.some((v) => v.h1) : flags.h1
  for (const [key, label] of [
    ['email', 'Email'],
    ['phone', '電話'],
    ['line', 'LINE'],
  ]) {
    if (flags[key] || views.some((v) => v[key])) {
      const invalid = views.some((v) =>
        key === 'email' ? v.invalidEmail : key === 'line' && v.invalidLine,
      )
      contacts.push([
        label + ' 連結',
        invalid ? '連結格式或目的地需複查。' : '已辨識連結，未驗證是否能聯絡到本人。',
        invalid ? check : '已找到',
      ])
    }
  }
  if (flags.emailText && !flags.email && !views.some((v) => v.email))
    contacts.push(['Email 文字', '頁面文字中找到信箱格式，未驗證能否收信。', '已找到'])
  const source = links.find((link) => link.contact)?.contact
  if (source) {
    for (const [key, label] of [
      ['email', 'Email 連結'],
      ['emailText', 'Email 文字'],
      ['phone', '電話連結'],
      ['line', 'LINE 連結'],
    ]) {
      if (!source.channels.includes(key)) continue
      if (
        key === 'emailText' &&
        (source.channels.includes('email') || contacts.some((c) => c[0] === 'Email 連結'))
      )
        continue
      const existing = contacts.find((c) => c[0] === label)
      const evidence = '聯絡頁 ' + source.path + ' 找到此項，未驗證能否聯絡到本人。'
      if (existing) existing[1] += evidence
      else contacts.push([label, evidence, '已找到'])
    }
  }
  const contactFailed = links.some((link) => link.contactFailed)
  const partial = views.length < 2
  const unmeasured = (partial || contactFailed) && !contacts.length
  const anchors = new Map()
  const labels = new Map([
    ['#main-content', '主要內容'],
    ['#about', '關於我們'],
    ['#services', '服務項目'],
    ['#work', '作品與案例'],
    ['#contact', '聯絡區塊'],
    ['#top', '頁首'],
  ])
  for (const v of views)
    for (const [hash, exists] of v.anchors) {
      if (/^#[^\s<>]{1,100}$/.test(hash)) anchors.set(hash, exists && anchors.get(hash) !== false)
    }
  const targets = [...anchors].slice(0, 10)
  const total = links.length + targets.length
  const layout = []
  for (const width of [375, 1440]) {
    const v = views.find((view) => view.width === width)
    const deviceStats = devices.find((item) => item.width === width)
    const duration = Number.isSafeInteger(deviceStats?.ms)
      ? '檢測耗時 ' + deviceStats.ms + ' ms。'
      : ''
    const device = width === 375 ? '手機' : '電腦'
    if (!v) {
      const reason = reasons.get(deviceStats?.reason) ?? reasons.get('browser')
      layout.push([device + ' · ' + width + ' px', reason + '。' + duration, '未完成'])
      continue
    }
    const fits = v.scroll <= v.width
    layout.push([
      device + ' · ' + v.width + ' px',
      '頁面寬度 ' + v.scroll + ' px。' + duration,
      fits ? '無橫向溢出' : '超出螢幕',
    ])
    if (v.images)
      layout.push([
        device + '圖片顯示',
        v.images + ' 張圖片載入失敗，請確認商品或服務圖片。',
        check,
      ])
    const name = device + '聯絡入口'
    if (v.cta) {
      const { label, width, height, clear, disabled } = v.cta
      const reasons = []
      if (!clear) reasons.push('中心可能被遮住')
      if (disabled) reasons.push('目前停用')
      if (width < 24 || height < 24) reasons.push('尺寸偏小，建議寬高各至少 24 px')
      layout.push([
        device + '「' + label + '」',
        '首屏按鈕尺寸 ' +
          width +
          ' × ' +
          height +
          ' px。' +
          (reasons.length ? reasons.join('。') + '。' : ''),
        reasons.length ? check : '中心未遮擋',
      ])
    } else if (v.placement === 'menu') {
      layout.push([name, '在收合選單中辨識到聯絡連結，未實際展開或點擊。', '選單內'])
    } else if (v.placement === 'below') {
      layout.push([name, '聯絡入口位於首屏下方，需捲動查看，未測試點擊。', '首屏下方'])
    } else {
      layout.push([
        name,
        contacts.length
          ? '已找到聯絡方式，但未辨識到聯絡按鈕。請確認訪客如何找到入口。'
          : '未辨識到聯絡入口，請確認是否提供聯絡方式。',
        check,
      ])
    }
  }
  const issue = layout.some(needsLayoutReview)
  return [
    [
      '訪客聯絡方式',
      unmeasured
        ? '未完成'
        : contacts.length && !contacts.some((c) => c[2] === check)
          ? '已找到'
          : check,
      contacts.length
        ? contacts
        : unmeasured
          ? [
              [
                '聯絡入口',
                contactFailed
                  ? '聯絡頁未能完成抽查，請另行確認。'
                  : '已完成的檢查未辨識到聯絡方式，部分瀏覽器檢查未完成，請另行確認。',
                '未完成',
              ],
            ]
          : [['聯絡入口', '沒有辨識到常見的表單、Email、電話或 LINE 連結。', check]],
      (source ? '另抽查聯絡頁 ' + source.path + ' 的靜態內容。' : '') +
        '本次未送出表單或寄信測試收件。',
    ],
    [
      '連結與導覽',
      total && ok === links.length && targets.every(([, yes]) => yes) ? total + ' 項通過' : check,
      [
        ...links.map((link) => [link.path, '', link.status, new URL(url).origin + link.path]),
        ...targets.map(([hash, yes]) => [
          (labels.get(hash) || '頁內連結') + ' ' + hash,
          '',
          yes ? '目標存在' : '找不到目標',
          url + hash,
        ]),
      ],
      total
        ? '抽查 ' +
          links.length +
          ' 個站內網址及 ' +
          targets.length +
          ' 個頁內導覽目標。未測試捲動動畫。'
        : '未找到可抽查的連結。',
    ],
    [
      '搜尋引擎看到的資料',
      state(flags.title && flags.description && canonical && !noindex && h1),
      [
        [
          '搜尋收錄設定',
          noindex
            ? '發現 noindex 或 none 指示，若希望公開搜尋此頁，請核對設定。'
            : '抽查未見禁止收錄指示，仍需由搜尋引擎決定是否收錄。',
          state(!noindex),
        ],
        [
          '頁面主標題',
          h1 ? '已找到 H1 主標題。' : '未找到可辨識的 H1 主標題。請用 H1 標示本頁主要服務或主題。',
          state(h1),
        ],
        [
          '網頁標題',
          meta.title || '未找到網頁標題。請在 title 填入本頁主題與品牌名稱。',
          state(flags.title),
        ],
        [
          '搜尋摘要',
          meta.description || '未找到搜尋摘要。請在 meta description 簡述服務對象與特色。',
          state(flags.description),
        ],
        [
          '標準網址',
          meta.canonical
            ? meta.canonical +
              (canonical ? '，與開啟的網址相同。' : '，請確認是否要讓搜尋引擎優先收錄此網址。')
            : '未找到可核對的標準網址。請確認主要版本並設定 canonical。',
          state(canonical),
        ],
      ],
      '搜尋結果可能採用不同的摘要，實際收錄狀況請到 Google Search Console 確認。',
    ],
    [
      '手機與電腦版面',
      partial ? '未完成' : issue ? check : '抽查通過',
      layout,
      partial
        ? '已完成 ' + views.length + '/2 種視窗寬度。請稍後複測未完成的裝置，已取得的結果僅供參考。'
        : '以瀏覽器模擬兩種視窗寬度，檢查頁面寬度及首屏聯絡按鈕中心。未實際點擊。',
    ],
    [
      '上線與速度',
      speed,
      [
        ['網站入口', entry && entry !== url ? '從 ' + entry + ' 轉到 ' + url : url, '可開啟'],
        ['收到網站回應', timing, speed],
        [
          '查看 PageSpeed Insights',
          '可用 PageSpeed Insights 分別測試手機與電腦。',
          '另行測試',
          'https://pagespeed.web.dev/analysis?url=' + encodeURIComponent(url),
        ],
      ],
      '回應時間從巡檢節點發出請求算起，包含轉址。為減少短期波動的影響，超過 ' +
        speedReviewMs / 1000 +
        ' 秒才提醒複測。畫面完整顯示還需要下載圖片和執行程式。',
    ],
    [
      '資安基本檢查',
      state(secure && !flags.mixed && !missing.length),
      [
        [
          '加密連線',
          secure
            ? '本次透過 HTTPS 開啟頁面。'
            : '本次連線未加密。請設定 HTTPS 憑證並將 HTTP 轉址至 HTTPS。',
          state(secure),
        ],
        [
          '圖片與外部檔案',
          flags.mixed
            ? '發現使用 HTTP 的資源網址。請改用支援 HTTPS 的資源網址。'
            : '抽查的資源網址未見 HTTP 連結。',
          state(!flags.mixed),
        ],
        ...[
          [
            '強制使用加密連線',
            'Strict-Transport-Security',
            '確認全站 HTTPS 正常後，再評估逐步啟用 HSTS。',
          ],
          [
            '限制外部內容來源',
            'Content-Security-Policy',
            flags.reportOnly
              ? '請檢視觀察報告，測試表單與第三方資源後再評估強制執行。'
              : '請盤點第三方資源，先以 CSP 觀察模式測試。',
          ],
          ['檔案類型保護', 'X-Content-Type-Options', '請核對檔案的 Content-Type，再設定 nosniff。'],
        ].map(([label, key, advice]) => [
          label,
          missing.includes(key) ? key + '。' + advice : key,
          missing.includes(key)
            ? key === 'Content-Security-Policy' && flags.reportOnly
              ? '僅觀察模式'
              : '待確認'
            : '已偵測',
        ]),
      ],
      '僅核對基本設定，未驗證完整防護效果。調整後請複測表單與第三方服務。',
    ],
  ]
}

function section([title, state, items, note], index) {
  const tone = (value) =>
    /已偵測|正常|接近目標|通過|可開啟|已找到|中心未遮擋|無橫向溢出|目標存在/.test(value)
      ? ['pass', '#24573a']
      : /未完成|未測試|另行測試|選單內|首屏下方/.test(value)
        ? ['muted', '#645649']
        : ['accent', '#a63d13']
  return `<tr><td style="padding:24px 0;border-top:2px solid #37281e">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="table-layout:fixed">
  <tr><td style="font-size:18px;line-height:26px;font-weight:bold"><span class="accent" style="color:#ab3d13;font-size:14px">0${index + 1}　</span>${title}</td>
  <td width="82" align="right"><strong class="tile ${tone(state)[0]}" style="display:inline-block;padding:4px 7px;font-size:13px;background:#f4eee4;border-radius:6px;color:${tone(state)[1]}">${state}</strong></td></tr>
  ${items
    .map(
      ([name, detail, status, href]) => `<tr>
  <td style="padding:14px 0 5px;font-size:16px;line-height:24px;font-weight:bold;word-break:break-all">${href ? '<a style="color:#933816" href="' + escape(href) + '">' + escape(name) + '</a>' : escape(name)}</td>
  <td class="${tone(status)[0]}" align="right" style="font-size:14px;font-weight:bold;padding:14px 0 5px;color:${tone(status)[1]}">${status}</td></tr>
  <tr><td class="muted" colspan="2" style="border-bottom:1px solid #e8ded0;color:#605245;line-height:24px;font-size:15px;padding-bottom:10px;overflow-wrap:anywhere;word-break:break-word">${escape(detail)}</td></tr>`,
    )
    .join('')}
  </table><p class="muted" style="margin:14px 0 0;font-size:14px;line-height:23px;color:#645649">${escape(note)}</p></td></tr>`
}

export function report(result, date = taipeiDate()) {
  const { hostname, pathname } = new URL(result.url)
  const rows = findings(result)
  const broken = result.links.filter((link) => link.status === '找不到頁面')
  const passed = rows.filter(([, status]) => /正常|接近目標|通過|已找到/.test(status)).length
  const failed = Number(broken.length > 0)
  const incomplete = rows.filter(([, status]) => status === '未完成').length
  const review = rows.length - passed - failed - incomplete
  const views = result.views || []
  const steps = []
  if (rows[3][2].some(needsLayoutReview)) {
    const [name, detail, state] = rows[3][2].find(needsLayoutReview)
    steps.push([name + (state === '超出螢幕' ? '超出螢幕' : '待確認'), detail])
  }
  if (broken.length) steps.push(['訪客可能在途中離開', '請先更新第 02 項列出的失效連結。'])
  if (rows[0][1] === '待確認')
    steps.push(['客戶找得到你嗎？', '請核對第 01 項的聯絡入口，用手機送出測試詢問並確認收件。'])
  if (result.flags.noindex || views.some((v) => v.noindex))
    steps.push([
      '搜尋可能找不到這一頁',
      '若這是公開服務頁，請確認第 03 項禁止收錄設定是否符合預期。',
    ])
  if (rows[1][1] === '待確認' && !broken.length)
    steps.push(['確認導覽', '請逐一開啟主要選單，確認能抵達預期位置。'])
  if (rows[2][1] !== '正常' && !result.flags.noindex && !views.some((v) => v.noindex))
    steps.push(['讓客戶認出你的網站', '核對第 03 項的標題、摘要和網址。'])
  if (rows[4][1] === '建議複測') steps.push(['訪客可能需要等待', '換個時段再測一次網站回應時間。'])
  if (rows[5][1] !== '正常') steps.push(['請維護人員複查', '依第 06 項核對連線及瀏覽器防護設定。'])
  const headline = broken.length
    ? '發現 ' + broken.length + ' 個連結找不到頁面'
    : review
      ? '網站可開啟，還有 ' + review + ' 項建議確認'
      : incomplete
        ? '網站可開啟，部分檢測未完成'
        : '本次六項抽查均通過'
  const summary =
    (incomplete ? '本次有 ' + incomplete + ' 項檢測未完成，不計入網站問題。' : '') +
    (steps.length
      ? '懶豆建議先處理以下事項，詳細結果見下方檢查紀錄。'
      : incomplete
        ? '請稍後重新巡檢。'
        : '懶豆提醒你，網站更新後記得再檢查一次。')
  if (!steps.length && incomplete)
    steps.push([
      '稍後再試',
      '未完成項目為' +
        rows
          .filter(([, status]) => status === '未完成')
          .map(([name]) => name)
          .join('、') +
        '。',
    ])
  if (!steps.length) steps.push(['最後確認收件', '請親自送出一筆測試詢問，確認通知有送達。'])
  const scores = [
    [passed, '項通過', '#246249', 'pass'],
    [review, '項建議確認', '#9e3f18', 'accent'],
    [failed, '項需修復', '#594637', 'muted'],
    [incomplete, '項未完成', '#645649', 'muted'],
  ]
  const subject = '【i-design】' + hostname + ' 網站巡檢報告'
  const text = [
    subject,
    date,
    result.url,
    headline,
    scores.map(([n, label]) => n + label).join('　'),
    summary,
    ...steps.slice(0, 3).map((step) => step.join('　')),
    ...rows.map(([title, state, items, note], i) =>
      [
        '0' + (i + 1) + ' ' + title + '　' + state,
        ...items.map((item) => item.filter(Boolean).join('　')),
        note,
      ].join('\n'),
    ),
    followUp,
    '再次免費巡檢　' + checkupUrl,
    '不確定從哪裡開始？直接回覆這封信，或預約免費諮詢　' + contactUrl,
    '這是你申請的單次巡檢報告，客服同步留存副本。',
  ].join('\n\n')
  const html = mailLayout({
    date,
    label: '網站巡檢報告',
    headline,
    content: `<p style="margin:0 0 16px;font-size:15px;line-height:23px;word-break:break-all">受檢頁面　<a style="color:#933816;text-decoration:underline" href="${escape(result.url)}">${escape(hostname + pathname)}</a></p>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="table-layout:fixed;margin-bottom:18px"><tr>${scores.map(([n, label, color, tone]) => `<td class="tile ${tone}" align="center" style="padding:14px 0;background:#f6f2e9;color:${color};font-size:13px"><b style="font-size:28px;line-height:36px">${n}</b><br>${label}</td>`).join('')}</tr></table><p style="margin:0 0 20px;font-size:16px;line-height:26px">${summary}</p>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#32231a" style="border-radius:12px">
    ${steps
      .slice(0, 3)
      .map(
        ([label, tip]) =>
          `<tr><td style="padding:15px 20px;color:#fff8ee;font-size:16px;line-height:26px;border-bottom:1px solid #5a4638"><strong style="color:#ffd284">${escape(label)}</strong><br>${escape(tip)}</td></tr>`,
      )
      .join('')}</table>
    <h2 style="font-size:22px;margin:32px 0 10px">逐項檢查紀錄</h2>
    <p style="margin:0 0 20px;line-height:24px;font-size:15px;word-break:break-all">除另列網址外，以下結果均為受檢頁面的檢查紀錄。</p>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="table-layout:fixed">${rows.map(section).join('')}</table>`,
    footer: {
      title: '改好了嗎？再檢查一次',
      description: followUp,
      href: checkupUrl,
      imageHref: checkupUrl,
      button: '再次免費巡檢',
      helpHtml: `不確定從哪裡開始？直接回覆這封信，或<a href="${contactUrl}" style="color:#903615;font-weight:bold;text-decoration:underline">${passed === 6 ? '預約免費諮詢' : '請 i-design 協助查看'}</a>。`,
      note: '這是你申請的單次巡檢報告，請保留此信以便回看。i-design 客服同步留存一份副本。',
    },
  })
  return { subject, text, html }
}
