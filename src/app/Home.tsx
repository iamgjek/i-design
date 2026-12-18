import Discovery from '../sections/Discovery'
import Hero from '../sections/Hero'
import Marquee from '../sections/Marquee'
import Game from '../features/coffee-game/CoffeeGame'
import Services from '../sections/Services'
import Featured from '../sections/Featured'
import About from '../sections/About'
import Pricing from '../sections/Pricing'
import type { PageProps } from './App'
export default function Home({ setSummary, estimate }: PageProps) {
  return (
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
  )
}
