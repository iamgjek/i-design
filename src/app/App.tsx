import { useEffect } from 'react'

import { initInteractions } from '../interactions'

import Header from '../components/layout/Header'
import Hero from '../sections/Hero'
import Marquee from '../sections/Marquee'
import Game from '../components/Game'
import Services from '../components/Services'
import About from '../components/About'
import Pricing from '../components/Pricing'
import Contact from '../components/Contact'
export default function App() {
  useEffect(() => initInteractions(), [])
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
