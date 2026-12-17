import Header from '../components/layout/Header'
import Hero from '../sections/Hero'
import Marquee from '../sections/Marquee'
import Game from '../features/coffee-game/CoffeeGame'
import Services from '../components/Services'
import About from '../components/About'
import Pricing from '../components/Pricing'
import Contact from '../features/contact/Contact'
export default function App() {
  return (
    <>
      <Header />
      <main>
        <Hero />
        <Marquee />
        <Game />
        <Services />
        <About />
        <Pricing />
        <Contact />
      </main>
    </>
  )
}
