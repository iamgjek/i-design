import Hub from '../sections/Hub'
import { hubs, sampleReport } from '../content/hubs'
import { stories, insights } from '../content/stories'
import StoryPage, { Insights } from '../sections/Story'
import Privacy from '../sections/Privacy'
import { companyPages } from '../content/company'
import { insurance } from '../content/insurance'
import InsuranceCase from '../sections/InsuranceCase'
import Company from '../sections/Company'
import GuidePage from '../sections/Guide'
import { guides } from '../content/pages'
import StartGuide from '../sections/StartGuide'
import { startGuide } from '../content/start'
import type { PageProps } from './App'
export default function Inner({ path, estimate, setSummary }: PageProps) {
  if (path === startGuide.path) return <StartGuide />
  const hub = path === sampleReport.path ? sampleReport : hubs.find((h) => h.path === path)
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
