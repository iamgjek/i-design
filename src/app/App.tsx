import { useState } from 'react'
import Estimate from '../sections/Estimate'
import { Footer, FloatingContact, NotFound } from '../components/layout/SiteExtras'
import Header from '../components/layout/Header'
import Contact from '../features/contact/Contact'
export type PageProps = {
  path: string
  estimate: React.ReactNode
  setSummary: (message: string) => void
}
export default function App({
  path,
  Page,
}: {
  path: string
  Page: React.ComponentType<PageProps>
}) {
  const [summary, setSummary] = useState('')
  const estimate = <Estimate onSelect={setSummary} />
  if (path === '/404') return <NotFound />
  return (
    <>
      <a className="skip-main" href="#main-content">
        跳至主要內容
      </a>
      <Header path={path} />
      <main id="main-content" tabIndex={-1}>
        <Page path={path} estimate={estimate} setSummary={setSummary} />
        <Contact path={path} summary={summary} />
      </main>
      <FloatingContact />
      <Footer />
    </>
  )
}
