import { companyPages, questions } from './content/company'
import { insurance } from './content/insurance'
import { renderToString, renderToStaticMarkup } from 'react-dom/server'
import App from './app/App'
import { guides, pageTitle } from './content/pages'

export const site = 'https://www.i-design.app/'
export const paths = [
  '/',
  '/privacy',
  ...[...guides, ...companyPages].map((g) => g.path),
  insurance.path,
]
const organization = {
  '@type': 'Organization',
  '@id': site + '#organization',
  name: 'i-design',
  url: site,
  logo: site + 'avatar.png',
  email: 'service@i-design.app',
  description:
    'i-design 協助台灣中小企業與工作室建立一頁式網站、企業形象網站與客製管理系統，透過 AI 簡化表單、訂單與客戶追蹤。',
  areaServed: 'TW',
  knowsAbout: ['網站設計', '流程自動化', '客製化系統開發'],
}
export function render(path: string) {
  const info = companyPages.find((p) => p.path === path)
  const isCase = path === insurance.path
  const guide = guides.find((g) => g.path === path)
  const url = new URL(path, site).href
  const title = pageTitle(path)
  const description =
    path === '/privacy'
      ? '了解 i-design 如何使用詢價資料、保留詢價信、使用網站分析及處理資料相關要求。'
      : info
        ? info.description
        : isCase
          ? insurance.description
          : guide
            ? guide.price + '。' + guide.intro
            : 'i-design 協助台灣中小企業與工作室建立一頁式網站、企業形象網站與客製管理系統，透過 AI 簡化表單、訂單與客戶追蹤。查看服務費用，預約免費諮詢與 AI 工具示範。'
  const publisher = { '@id': organization['@id'] }
  const graph: object[] = [
    organization,
    { '@type': 'WebSite', url: site, name: 'i-design', inLanguage: 'zh-TW', publisher },
  ]
  if (info || guide || isCase || path === '/privacy') {
    graph.push({
      '@type': 'BreadcrumbList',
      itemListElement: [
        { name: '首頁', item: site },
        ...(isCase ? [{ name: '實作案例', item: site + 'cases' }] : []),
        {
          name: path === '/privacy' ? '隱私權說明' : (info?.name ?? guide?.name ?? insurance.name),
          item: url,
        },
      ].map(({ name, item }, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name,
        item,
      })),
    })
    if (guide && path !== '/pricing')
      graph.push({
        '@type': 'Service',
        name: guide.name,
        url,
        description,
        provider: publisher,
        areaServed: 'TW',
      })
  }
  if (isCase)
    graph.push({
      '@type': 'Article',
      headline: insurance.title,
      description,
      url,
      mainEntityOfPage: url,
      author: publisher,
      publisher,
      inLanguage: 'zh-TW',
    })
  if (info) {
    const mainEntity =
      info.path === '/faq'
        ? questions['/faq'].flatMap((group) =>
            group.items.map(([name, text]) => ({
              '@type': 'Question',
              name,
              acceptedAnswer: { '@type': 'Answer', text },
            })),
          )
        : info.path === '/about'
          ? {
              '@type': 'Person',
              name: 'Ian',
              url,
              knowsAbout: ['網站設計', '前端開發', '產品管理'],
            }
          : {
              '@type': 'ItemList',
              itemListElement: [
                {
                  '@type': 'ListItem',
                  position: 1,
                  name: insurance.name,
                  url: new URL(insurance.path, site).href,
                },
              ],
            }
    graph.push({
      '@type': info.type,
      name: info.name,
      url,
      description,
      publisher,
      mainEntity,
      inLanguage: 'zh-TW',
    })
  }
  const data = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(
    /</g,
    '\\u003c',
  )
  if (path === '/404')
    return {
      head: renderToStaticMarkup(
        <>
          <title>{title}</title>
          <meta name="robots" content="noindex" />
        </>,
      ),
      markup: renderToString(<App path={path} />),
    }
  const image =
    site + 'social/' + (path === '/' ? 'home' : path.slice(1).replaceAll('/', '-')) + '.jpg'
  const head = renderToStaticMarkup(
    <>
      <title>{title}</title>
      <meta content={description} name="description" />
      <link href={url} rel="canonical" />
      <meta content={isCase ? 'article' : 'website'} property="og:type" />
      <meta content="zh_TW" property="og:locale" />
      <meta content="i-design" property="og:site_name" />
      <meta content={title} property="og:title" />
      <meta content={description} property="og:description" />
      <meta content={url} property="og:url" />
      <meta content={image} property="og:image" />
      <meta content="1200" property="og:image:width" />
      <meta content="630" property="og:image:height" />
      <meta content={title} property="og:image:alt" />
      <meta content={image} name="twitter:image" />
      <meta content="summary_large_image" name="twitter:card" />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: data }} />
    </>,
  )
  return { head, markup: renderToString(<App path={path} />) }
}
