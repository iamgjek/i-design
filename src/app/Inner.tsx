import Hub from '../sections/Hub'
import { SampleReport } from '../sections/Checklist'
import guideStyles from '../sections/Guide.module.css'
import { hubs } from '../content/hubs'
import { stories, insights } from '../content/stories'
import StoryPage, { Insights } from '../sections/Story'
import Privacy from '../sections/Privacy'
import { companyPages } from '../content/company'
import { insurance } from '../content/insurance'
import InsuranceCase from '../sections/InsuranceCase'
import Company from '../sections/Company'
import GuidePage from '../sections/Guide'
import { guides } from '../content/pages'
import { portfolioCases, portfolioIndex } from '../content/portfolio'
import { PortfolioCasePage, PortfolioList } from '../sections/Portfolio'
import type { PageProps } from './App'
export default function Inner({ path, estimate, setSummary }: PageProps) {
  if (path === '/tools/website-checklist/sample')
    return (
      <div className={guideStyles.guide}>
        <div className={guideStyles.coverNarrow}>
          <div>
            <div className={guideStyles.crumb}>
              <a href="/">首頁</a>
              <span aria-hidden="true">/</span>
              <a href="/tools/website-checklist">網站自查表</a>
              <span aria-hidden="true">/</span>
              <span>範例報告</span>
            </div>
            <h1>網站自查範例報告</h1>
            <p>八項檢查做完會拿到什麼？先看一份模擬報告，再決定要不要開始。</p>
          </div>
        </div>
        <SampleReport />
      </div>
    )
  if (path === portfolioIndex.path) return <PortfolioList />
  const portfolioCase = portfolioCases.find((c) => c.path === path)
  if (portfolioCase) return <PortfolioCasePage item={portfolioCase} />
  const hub = hubs.find((h) => h.path === path)
  if (hub) return <Hub hub={hub} onSelect={setSummary} />
  const story = stories.find((s) => s.path === path)
  const info = companyPages.find((p) => p.path === path)
  const isCase = path === insurance.path
  const guide = guides.find((g) => g.path === path)

  if (story) return <StoryPage story={story} />
  if (path === insights.path) return <Insights />
  if (path === '/privacy' || path === '/terms') return <Privacy terms={path === '/terms'} />
  if (info) return <Company page={info} />
  if (isCase) return <InsuranceCase />
  if (guide) return <GuidePage guide={guide} estimate={estimate} />
  throw new Error('Unknown page: ' + path)
}
