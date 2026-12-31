export const homepage = 'https://www.i-design.app/'
export const support = 'service@i-design.app'

export function taipeiDate() {
  return new Date(Date.now() + 28800000).toISOString().slice(0, 10)
}

export function escape(value) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
}

// Only pass template-generated HTML in content and helpHtml. Escape form data first.
export function mailLayout({ label, headline, content, footer, date = taipeiDate() }) {
  return `<!doctype html><html lang="zh-Hant"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light dark">
 <meta name="supported-color-schemes" content="light dark">
 <style>
 :root { color-scheme:light dark; supported-color-schemes:light dark }
 a[x-apple-data-detectors] { color:inherit!important; text-decoration:none!important }
 @media (max-width:480px) {
   .headline { font-size:23px!important; line-height:32px!important }
   .action { padding:12px 14px!important }
 }
 @media (prefers-color-scheme: dark) {
   body,.canvas { background:#181614!important }
   .panel { background:#24211e!important; color:#fff5e9!important }
   .panel,.panel td,.panel p { border-color:#53493f!important }
   .brand { background:#fffdf8!important; color:#302118!important; padding:5px 8px!important; border-radius:8px }
   .muted { color:#d4c5b7!important }
   .panel a:not(.brand):not(.action),.accent { color:#ffa57b!important }
   .tile { background:#342e29!important }
   .pass { color:#92dbb2!important }
   .bean { background:#fff5e9!important; border-radius:50% }
   .button { background:#ffb184!important }
   .action { color:#301e14!important }
 }
 </style></head>
 <body style="margin:0;background:#f4eee4;font-family:Arial,'PingFang TC',sans-serif;color:#302118">
 <table role="presentation" width="100%" cellpadding="0" cellspacing="0" class="canvas" bgcolor="#f4eee4"><tr><td align="center" style="padding:18px 8px">
 <table role="presentation" width="100%" cellpadding="0" cellspacing="0" class="panel" bgcolor="#fffdf8" style="table-layout:fixed;color:#302118;overflow-wrap:anywhere;max-width:620px;border-radius:16px;border:1px solid #e0d6c8">
 <tr><td style="padding:24px 6%;border-bottom:1px solid #e0d6c8">
 <a class="brand" href="${homepage}" style="display:inline-block;vertical-align:middle;min-height:34px;padding-top:5px;padding-bottom:5px;color:#302118;text-decoration:none;font-weight:bold;font-size:20px;line-height:34px"><img src="${homepage}logo-horizontal.png" width="136" alt="i-design" style="display:block;width:136px;max-width:100%;height:auto;border:0"></a> <span class="muted" style="display:inline-block;vertical-align:middle;margin-left:8px;font-size:13px;color:#685443;white-space:nowrap">${date}</span>
 <p class="accent" style="margin:12px 0 6px;font-size:14px;color:#a63d13;font-weight:bold;overflow-wrap:anywhere">${escape(label)}</p>
 <h1 class="headline" style="text-wrap:balance;font-size:27px;line-height:38px;margin:0">${escape(headline)}</h1></td></tr>
 <tr><td style="padding:22px 6% 0">
 ${content}</td></tr>
 <tr><td style="padding:22px 6%;border-top:1px solid #e0d6c8">
 ${footer.kicker ? `<p class="accent" style="margin:0 0 8px;font-size:14px;line-height:22px;font-weight:bold;color:#a63d13">${escape(footer.kicker)}</p>` : ''}
 <h2 style="font-size:20px;line-height:30px;margin:0 0 8px">${escape(footer.title)}</h2>
 <p style="font-size:16px;line-height:26px;margin:0 0 6px">${escape(footer.description)}</p>
 <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
 <td valign="middle">
 <table role="presentation" cellpadding="0" cellspacing="0"><tr><td class="button" bgcolor="#32231a" style="border-radius:8px">
 <a class="action" href="${escape(footer.href)}" style="display:inline-block;padding:12px 20px;color:#fff8ee;font-size:16px;line-height:24px;font-weight:bold;text-decoration:none">${escape(footer.button)} →</a>
 </td></tr></table>
 </td><td width="28%" align="center" valign="middle">
 <a href="${escape(footer.imageHref || homepage)}" style="text-decoration:none;color:#302118"><img ${footer.kicker ? 'class="bean" ' : ''}src="${homepage}lazy-bean/wave-mail.png" width="96" alt="懶豆揮手" style="display:block;border:0;width:100%;max-width:96px;height:auto"></a>
 </td></tr></table>
 <p style="font-size:15px;line-height:26px;margin:8px 0 18px">${footer.helpHtml}</p>
 <p class="muted" style="border-top:1px solid #dfcdb3;padding-top:14px;margin:0;color:#685443;font-size:13px;line-height:22px">${escape(footer.note)}</p>
</td></tr></table></td></tr></table></body></html>`
}
