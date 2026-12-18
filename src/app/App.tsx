import Discovery from '../sections/Discovery'
import { useState } from 'react'
import Estimate from '../sections/Estimate'
import { stories, insights } from '../content/stories'
import StoryPage, { Insights } from '../sections/Story'
import Privacy from '../sections/Privacy'
import { Footer, FloatingContact, NotFound } from '../components/layout/SiteExtras'
import { companyPages } from '../content/company'
import { insurance } from '../content/insurance'
import InsuranceCase from '../sections/InsuranceCase'
import Company from '../sections/Company'
import Header from '../components/layout/Header'
import Hero from '../sections/Hero'
import Marquee from '../sections/Marquee'
import Game from '../features/coffee-game/CoffeeGame'
import Services from '../sections/Services'
import Featured from '../sections/CaseDiscovery'
import About from '../sections/About'
import Pricing from '../sections/Pricing'
import Contact from '../features/contact/Contact'
import GuidePage from '../sections/Guide'
import { guides } from '../content/pages'
export default function App({ path }: { path: string }) {
  const [summary, setSummary] = useState('')
  const estimate = <Estimate onSelect={setSummary} />
  if (path === '/404') return <NotFound />
  const story = stories.find((s) => s.path === path)
  const info = companyPages.find((p) => p.path === path)
  const isCase = path === insurance.path
  const guide = guides.find((g) => g.path === path)
  return (
    <>
      <a className="skip-main" href="#main-content">
        跳至主要內容
      </a>
      <Header path={path} />
      <main id="main-content" tabIndex={-1}>
        {story ? (
          <StoryPage story={story} />
        ) : path === insights.path ? (
          <Insights />
        ) : path === '/privacy' ? (
          <Privacy />
        ) : info ? (
          <Company page={info} />
        ) : isCase ? (
          <InsuranceCase />
        ) : guide ? (
          <GuidePage guide={guide} estimate={estimate} />
        ) : (
          <>
            <Hero onReview={() => setSummary('')} />
            <Marquee />
            <Discovery onSelect={setSummary} />
            <Services />
            <Featured />
            <About />
            <Pricing estimate={estimate} />
            <Game />
          </>
        )}
        <Contact path={path} summary={summary} />
      </main>
      <FloatingContact />
      <Footer />
    </>
  )
}
