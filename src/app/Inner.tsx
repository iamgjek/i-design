import { stories, insights } from '../content/stories'
import StoryPage, { Insights } from '../sections/Story'
import Privacy from '../sections/Privacy'
import { companyPages } from '../content/company'
import { insurance } from '../content/insurance'
import InsuranceCase from '../sections/InsuranceCase'
import Company from '../sections/Company'
import GuidePage from '../sections/Guide'
import { guides } from '../content/pages'
import type { PageProps } from './App'
export default function Inner({ path, estimate }: PageProps) {
  const story = stories.find((s) => s.path === path)
  const info = companyPages.find((p) => p.path === path)
  const isCase = path === insurance.path
  const guide = guides.find((g) => g.path === path)

  if (story) return <StoryPage story={story} />
  if (path === insights.path) return <Insights />
  if (path === '/privacy') return <Privacy />
  if (info) return <Company page={info} />
  if (isCase) return <InsuranceCase />
  if (guide) return <GuidePage guide={guide} estimate={estimate} />
  throw new Error('Unknown page: ' + path)
}
