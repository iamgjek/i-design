import { hubs } from './content/hubs'
import { articles, caseStudies, insights } from './content/stories'
import { companyPages, questions } from './content/company'
import { renderToString, renderToStaticMarkup } from 'react-dom/server'
import App from './app/App'
import Home from './app/Home'
import Inner from './app/Inner'
import { guides, pageTitle } from './content/pages'
import { articleDates } from './content/articleDates'
import { portfolioCases, portfolioIndex } from './content/portfolio'

export { articleDates }

export const site = 'https://www.i-design.app/'
export const paths = [
  '/',
  '/privacy',
  '/terms',
  ...hubs.map((h) => h.path),
  '/tools/website-checklist/sample',
  ...[...guides, ...companyPages].map((g) => g.path),
  ...caseStudies.map((s) => s.path),
  insights.path,
  ...articles.map((s) => s.path),
  portfolioIndex.path,
  ...portfolioCases.map((c) => c.path),
]
const organization = {
  '@type': 'Organization',
  '@id': site + '#organization',
  name: 'i-design',
  url: site,
  logo: site + 'avatar.png',
  email: 'service@i-design.app',
  description:
    'i-design 是提供全台遠端服務的個人工作室，由工作室主人親自執行網站救援、部署、維護與流程自動化。懶豆是品牌角色。',
  areaServed: 'TW',
  sameAs: [
    'https://www.facebook.com/idesign.lazybean',
    'https://www.instagram.com/i.design2027',
    'https://www.threads.com/@i.design2027',
    'https://line.me/R/ti/p/@421apuag',
  ],
  contactPoint: [
    {
      '@type': 'ContactPoint',
      contactType: 'customer support',
      email: 'service@i-design.app',
      url: 'https://line.me/R/ti/p/@421apuag',
      areaServed: 'TW',
      availableLanguage: 'zh-TW',
    },
  ],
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
  const portfolioCase = portfolioCases.find((c) => c.path === path)
  const isPortfolio = path === portfolioIndex.path
  const url = new URL(path, site).href
  const image =
    site +
    'social/' +
    (path === '/' ? 'home' : path.slice(1).replaceAll('/', '-')) +
    '.jpg?v=20261222'
  const title = pageTitle(path)
  const description =
    path === '/tools/website-checklist/sample'
      ? '模擬範例：用懶豆網店示範八項網站自查報告的格式，含分類燈號、優先處理順序與驗收標準。做完免費自查會拿到同格式報告。'
      : isPortfolio
        ? portfolioIndex.description
        : portfolioCase
          ? portfolioCase.description
          : hub
            ? hub.description
            : path === '/terms'
              ? '了解 i-design 個人工作室的全台遠端服務、免費諮詢、銀行轉帳、修復驗收、同問題保固及終止退款原則。'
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
                        : '用 AI 做好網站，卻卡在部署、Google 搜尋或表單收信？懶豆協助網站上線、問題排查與後續維護。傳公開網址免費初談，也可以先做八項自查。'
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
  if (
    hub ||
    info ||
    isPortfolio ||
    portfolioCase ||
    guide ||
    story ||
    column ||
    path === '/terms' ||
    path === '/privacy' ||
    path === '/tools/website-checklist/sample'
  ) {
    graph.push({
      '@type': 'BreadcrumbList',
      itemListElement: [
        { name: '首頁', item: site },
        ...(isArticle
          ? [{ name: insights.name, item: site + 'insights' }]
          : story
            ? [{ name: '實作案例', item: site + 'cases' }]
            : portfolioCase
              ? [{ name: portfolioIndex.name, item: site + 'portfolio' }]
              : []),
        {
          name:
            path === '/terms'
              ? '服務條款'
              : path === '/privacy'
                ? '隱私權說明'
                : path === '/tools/website-checklist/sample'
                  ? '範例報告'
                  : (hub?.name ??
                    info?.name ??
                    guide?.name ??
                    story?.name ??
                    portfolioCase?.name ??
                    (isPortfolio ? portfolioIndex.name : insights.name)),
          item: url,
        },
      ].map(({ name, item }, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name,
        item,
      })),
    })
    if (guide && path !== '/pricing') {
      const amount = guide.price.match(/NT\$([\d,]+)/)?.[1].replaceAll(',', '')
      graph.push({
        '@type': 'Service',
        name: guide.name,
        url,
        description,
        provider: publisher,
        mainEntityOfPage: url,
        areaServed: 'TW',
        ...(amount
          ? {
              offers: {
                '@type': 'Offer',
                price: Number(amount),
                priceCurrency: 'TWD',
                description: guide.price,
                url,
                areaServed: 'TW',
              },
            }
          : {}),
      })
    }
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
      author: { '@id': author['@id'] },
      ...(articleDates[path]
        ? {
            datePublished: articleDates[path].published,
            dateModified: articleDates[path].modified,
          }
        : {}),
      publisher,
      inLanguage: 'zh-TW',
    })
  if (portfolioCase)
    graph.push({
      '@type': 'CreativeWork',
      name: portfolioCase.name,
      headline: portfolioCase.title,
      genre: portfolioCase.tag,
      image,
      description,
      url,
      mainEntityOfPage: url,
      author: { '@id': author['@id'] },
      datePublished: '2026-12-23',
      dateModified: '2026-12-23',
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
  if (isPortfolio)
    graph.push({
      '@type': 'CollectionPage',
      '@id': url,
      isPartOf: { '@id': site + '#website' },
      name: portfolioIndex.name,
      url,
      description,
      publisher,
      mainEntity: list(portfolioCases),
      inLanguage: 'zh-TW',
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
