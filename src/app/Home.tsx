import { Tools } from '../sections/Hub'
import css from '../sections/Editorial.module.css'
import Discovery from '../sections/Discovery'
import Hero from '../sections/Hero'
import Marquee from '../sections/Marquee'
import Game from '../features/coffee-game/CoffeeGame'
import Services from '../sections/Services'
import Featured from '../sections/Featured'
import About from '../sections/About'
import Pricing, { Questions } from '../sections/Pricing'
import type { PageProps } from './App'
export default function Home({ setSummary, estimate }: PageProps) {
  return (
    <>
      <Hero onReview={() => setSummary('')} />
      <Marquee />
      <Services />
      <Featured />
      <About />
      <Pricing estimate={estimate} />
      <Discovery onSelect={setSummary} />
      <section className={css.edit}>
        <small>06　 /　 FREE TOOLS</small>
        <h2>先自己試試看</h2>
        <Tools home />
        <a href="/tools">所有免費工具 →</a>
      </section>
      <Game />
      <Questions />
    </>
  )
}
