import { breadcrumbs } from './content/breadcrumbs'
import { hubs } from './content/hubs'
import { articles, caseStudies, insights } from './content/stories'
import { companyPages, questions } from './content/company'
import { renderToString, renderToStaticMarkup } from 'react-dom/server'
import App from './app/App'
import Home from './app/Home'
import Inner from './app/Inner'
import { guides, pageTitle } from './content/pages'
import { startGuide } from './content/start'
import { articleDates } from './content/articleDates'

export { articleDates }
// llms.txt 症狀文章清單的資料來源（scripts/prerender.mjs 注入）
export const llmsArticles = articles.map(({ path, title, description }) => ({
  path,
  title,
  description,
}))

export const site = 'https://www.i-design.app/'
export const paths = [
  '/',
  startGuide.path,
  '/privacy',
  '/terms',
  ...hubs.map((h) => h.path),
  '/tools/website-checklist/sample',
  ...[...guides, ...companyPages].map((g) => g.path),
  ...caseStudies.map((s) => s.path),
  insights.path,
  ...articles.map((s) => s.path),
]
const organization = {
  '@type': 'Organization',
  '@id': site + '#organization',
  name: 'i-design 懶豆',
  alternateName: ['懶豆', 'i-design'],
  url: site,
  logo: site + 'avatar.png',
  email: 'service@i-design.app',
  description:
    'i-design 懶豆，幫用 AI 做網站的人修卡關。個人工作室提供全台遠端服務，由工作室主人親自執行網站救援、部署、維護與流程自動化，懶豆是品牌角色。',
  areaServed: 'TW',
  sameAs: [
    'https://www.facebook.com/idesign.lazybean',
    'https://www.instagram.com/i.design2027',
    'https://www.threads.com/@i.design2027',
    'https://line.me/R/ti/p/@421apuag',
    'https://www.pro360.com.tw/service/646516/software_consultant',
    'https://www.tasker.com.tw/workroom/i-design',
    'https://i-design.tw',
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
  const url = new URL(path, site).href
  const image =
    site +
    'social/' +
    (path === '/' ? 'home' : path.slice(1).replaceAll('/', '-')) +
    '.jpg?v=20261224'
  const title = pageTitle(path)
  const description =
    path === startGuide.path
      ? startGuide.description
      : path === '/tools/website-checklist/sample'
        ? '模擬範例：用懶豆網店示範 8 項網站自查報告的格式，含分類燈號、優先處理順序與驗收標準。做完免費自查會拿到同格式報告。'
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
                      : 'i-design 懶豆，幫用 AI 做網站的人修卡關：部署上線、Google 搜不到、表單收不到信，實測驗收。先做免費 8 項自查，AI 網站卡關救援 NT$8,000 起。'
  const publisher = { '@id': organization['@id'] }
  const graph: object[] = [
    organization,
    {
      '@type': 'WebSite',
      '@id': site + '#website',
      url: site,
      name: 'i-design 懶豆',
      alternateName: ['懶豆', 'i-design'],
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
    guide ||
    story ||
    column ||
    path === '/terms' ||
    path === '/privacy' ||
    path === startGuide.path ||
    path === '/tools/website-checklist/sample'
  ) {
    graph.push({
      '@type': 'BreadcrumbList',
      itemListElement: breadcrumbs(path).map(({ label, href }, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: label,
        item: new URL(href, site).href,
      })),
    })
    const faqQuestions =
      hub?.questions ??
      guide?.questions ??
      (isArticle && story && 'faqs' in story
        ? (story.faqs as [string, string][])
        : undefined)
    if (faqQuestions?.length)
      graph.push({
        '@type': 'FAQPage',
        '@id': url + '#faq',
        url,
        inLanguage: 'zh-TW',
        mainEntity: faqQuestions.map(([name, text]) => ({
          '@type': 'Question',
          name,
          acceptedAnswer: { '@type': 'Answer', text },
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
