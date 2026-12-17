import { insurance } from './content/insurance'
import { renderToString, renderToStaticMarkup } from 'react-dom/server'
import App from './app/App'
import { guides, pageTitle } from './content/pages'

export const site = 'https://www.i-design.app/'
export const paths = ['/', ...guides.map((g) => g.path), insurance.path]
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
  const isCase = path === insurance.path
  const guide = guides.find((g) => g.path === path)
  const url = new URL(path, site).href
  const title = pageTitle(path)
  const description = isCase
    ? insurance.description
    : guide
      ? guide.price + '。' + guide.intro
      : 'i-design 協助台灣中小企業與工作室建立一頁式網站、企業形象網站與客製管理系統，透過 AI 簡化表單、訂單與客戶追蹤。查看服務費用，預約免費諮詢與 AI 工具示範。'
  const publisher = { '@id': organization['@id'] }
  const graph: object[] = [
    organization,
    { '@type': 'WebSite', url: site, name: 'i-design', inLanguage: 'zh-TW', publisher },
  ]
  if (guide || isCase) {
    graph.push({
      '@type': 'BreadcrumbList',
      itemListElement: ['首頁', guide?.name ?? insurance.name].map((name, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name,
        item: i ? url : site,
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
  const data = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(
    /</g,
    '\\u003c',
  )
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
      <meta content={site + 'avatar.png'} property="og:image" />
      <meta content="summary" name="twitter:card" />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: data }} />
    </>,
  )
  return { head, markup: renderToString(<App path={path} />) }
}
