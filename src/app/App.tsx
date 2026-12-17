import Header from '../components/layout/Header'
import Hero from '../sections/Hero'
import Marquee from '../sections/Marquee'
import Game from '../features/coffee-game/CoffeeGame'
import Services from '../sections/Services'
import About from '../sections/About'
import Pricing from '../sections/Pricing'
import Contact from '../features/contact/Contact'
import GuidePage, { Directory } from '../sections/Guide'
import { guides } from '../content/pages'
export default function App({ path }: { path: string }) {
  const guide = guides.find((g) => g.path === path)
  return (
    <>
      <Header inner={!!guide} />
      <main>
        {guide ? (
          <GuidePage guide={guide} />
        ) : (
          <>
            <Hero />
            <Marquee />
            <Game />
            <Services />
            <About />
            <Pricing />
          </>
        )}
        <Contact />
      </main>
      {!guide && <Directory />}
    </>
  )
}
