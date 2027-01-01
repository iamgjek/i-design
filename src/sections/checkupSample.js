import { homepage } from '../../shared/mail-layout.js'
import { report } from '../../worker/report.js'

// Only fixed example data goes into the HTML embedded on the public page.
export function checkupSample() {
  const url = 'https://example.com/'
  const { html } = report(
    {
      url,
      flags: { email: true, title: true, description: true },
      meta: {
        title: '懶豆咖啡｜企業咖啡豆供應與客製禮盒',
        description: '提供辦公室咖啡豆定期配送與企業禮盒客製服務，歡迎索取報價。',
        canonical: url,
      },
      links: [
        { path: '/contact', status: '找不到頁面' },
        ...['/about', '/coffee', '/gifts', '/faq'].map((path) => ({ path, status: '正常' })),
      ],
      views: [375, 1440].map((width) => ({
        width,
        scroll: width,
        h1: true,
        anchors: [['#contact', true]],
        inquiry: { button: true, required: true },
        cta: { label: '立即詢價', width: 112, height: 44, clear: width === 1440 },
      })),
      devices: [
        { width: 375, ms: 1530 },
        { width: 1440, ms: 1024 },
      ],
      elapsed: 1220,
      samples: [1290, 1160, 1220],
      missing: [],
    },
    '2027-01-01',
  )

  // Embed the email body under the page heading. Example paths are illustrative only.
  return html
    .match(/<body[^>]*>([\s\S]+)<\/body>/)[1]
    .replaceAll(/<(\/?)h2\b/g, '<$1h3')
    .replaceAll(/<(\/?)h1\b/g, '<$1h2')
    .replaceAll(/>([^<>]+。)<\/td>/g, '><p style="margin:0;font:inherit">$1</p></td>')
    .replaceAll('width="136" alt=', 'width="136" height="34" alt=')
    .replaceAll('width="96" alt=', 'width="96" height="96" alt=')
    .replaceAll('src="' + homepage, 'src="/')
    .replaceAll('href="' + homepage, 'href="/')
    .replaceAll(/ href="https:\/\/example\.com\/[^"]*"/g, '')
}
