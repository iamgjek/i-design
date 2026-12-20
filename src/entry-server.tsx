import { hubs } from './content/hubs'
import { articles, caseStudies, insights } from './content/stories'
import { companyPages, questions } from './content/company'
import { renderToString, renderToStaticMarkup } from 'react-dom/server'
import App from './app/App'
import Home from './app/Home'
import Inner from './app/Inner'
import { guides, pageTitle } from './content/pages'

export const site = 'https://www.i-design.app/'
export const paths = [
  '/',
  '/privacy',
  ...hubs.map((h) => h.path),
  ...[...guides, ...companyPages].map((g) => g.path),
  ...caseStudies.map((s) => s.path),
  insights.path,
  ...articles.map((s) => s.path),
]
const organization = {
  '@type': 'Organization',
  '@id': site + '#organization',
  name: 'i-design',
  url: site,
  logo: site + 'avatar.png',
  email: 'service@i-design.app',
  description:
    'i-design 是中小企業與工作室的外部技術顧問。從部署、搬家到網站防護，Ian 幫你修好收信與搜尋問題並實測。每天重複整理資料，試試 AI 與流程自動化。',
  areaServed: 'TW',
  knowsAbout: [
    '網站部署上線',
    '網站搬家與遷移',
    '網站資安與防護',
    'AI 網站卡關救援',
    '詢價自動化',
    '網站設計',
    '流程自動化',
    '客製化系統開發',
  ],
}
const author = {
  '@type': 'Person',
  '@id': site + 'about#ian',
  name: 'Ian',
  url: site + 'about',
  knowsAbout: ['網站設計', '前端開發', '產品管理', '流程自動化', '客服系統整合'],
}
export function render(path: string) {
  const hub = hubs.find((h) => h.path === path)
  const info = companyPages.find((p) => p.path === path)
  const story = [...caseStudies, ...articles].find((s) => s.path === path)
  const column = path === insights.path
  const isArticle = articles.some((s) => s.path === path)
  const guide = guides.find((g) => g.path === path)
  const url = new URL(path, site).href
  const image =
    site + 'social/' + (path === '/' ? 'home' : path.slice(1).replaceAll('/', '-')) + '.jpg'
  const title = pageTitle(path)
  const description = hub
    ? hub.description
    : path === '/privacy'
      ? '了解 i-design 如何使用詢價資料、保留詢價信、使用網站分析及處理資料相關要求。'
      : info
        ? info.description
        : column
          ? insights.description
          : story
            ? story.description
            : guide
              ? guide.price + '。' + guide.intro
              : 'i-design 是中小企業與工作室的外部技術顧問。從部署、搬家到網站防護，Ian 幫你修好收信與搜尋問題並實測。每天重複整理資料，試試 AI 與流程自動化。'
  const publisher = { '@id': organization['@id'] }
  const graph: object[] = [
    organization,
    {
      '@type': 'WebSite',
      '@id': site + '#website',
      url: site,
      name: 'i-design',
      inLanguage: 'zh-TW',
      publisher,
    },
  ]
  if (!column && !info)
    graph.push({
      '@type': 'WebPage',
      '@id': url,
      url,
      name: title,
      description,
      isPartOf: { '@id': site + '#website' },
      inLanguage: 'zh-TW',
    })
  if (hub || info || guide || story || column || path === '/privacy') {
    graph.push({
      '@type': 'BreadcrumbList',
      itemListElement: [
        { name: '首頁', item: site },
        ...(isArticle
          ? [{ name: insights.name, item: site + 'insights' }]
          : story
            ? [{ name: '實作案例', item: site + 'cases' }]
            : []),
        {
          name:
            path === '/privacy'
              ? '隱私權說明'
              : (hub?.name ?? info?.name ?? guide?.name ?? story?.name ?? insights.name),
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
        mainEntityOfPage: url,
        areaServed: 'TW',
      })
  }
  if (story)
    graph.push({
      '@type': 'Article',
      headline: 'headline' in story ? story.headline : story.title,
      articleSection: isArticle ? insights.name : '實作案例',
      image,
      description,
      url,
      mainEntityOfPage: url,
      author: isArticle ? author : publisher,
      publisher,
      inLanguage: 'zh-TW',
    })
  const list = (entries: { name: string; path: string }[]) => ({
    '@type': 'ItemList',
    itemListElement: entries.map((entry, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: entry.name,
      url: new URL(entry.path, site).href,
    })),
  })
  if (column)
    graph.push({
      '@type': 'CollectionPage',
      '@id': url,
      isPartOf: { '@id': site + '#website' },
      name: insights.name,
      url,
      description,
      publisher,
      mainEntity: list(articles),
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
          ? author
          : list(caseStudies)
    graph.push({
      '@type': info.type,
      '@id': url,
      isPartOf: { '@id': site + '#website' },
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
      markup: renderToString(<App path={path} Page={Inner} />),
    }
  const head = renderToStaticMarkup(
    <>
      <title>{title}</title>
      <meta content={description} name="description" />
      <link href={url} rel="canonical" />
      <meta content={story ? 'article' : 'website'} property="og:type" />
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
  return { head, markup: renderToString(<App path={path} Page={path === '/' ? Home : Inner} />) }
}
