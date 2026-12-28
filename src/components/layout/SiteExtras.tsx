import { BrandWord } from './Brand'
import { CtaButton } from '../CtaButton'
import { useEffect, useState } from 'react'

import { companyPages } from '../../content/company'
import styles from './SiteExtras.module.css'

import { Line, lineUrl } from './Line'
export function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.brand}>
        <a href="/" className="logo">
          i-design<span>✳︎</span>
        </a>
        <p>
          <BrandWord /> 懶豆，幫用 AI 做網站的人修卡關。由個人工作室經營，提供全台遠端服務。
          <br />
          懶豆是品牌角色，實際服務由<span style={{ whiteSpace: 'nowrap' }}><a href="/about">工作室主人本人執行</a>。</span>
        </p>
        <a href="mailto:service@i-design.app">service@i-design.app</a>
        <br />
        <Line>LINE @421apuag</Line>
        <div className={styles.social}>
          <a href="https://www.facebook.com/idesign.lazybean" target="_blank" rel="noopener noreferrer">
            Facebook
          </a>
          <a href="https://www.instagram.com/i.design2027" target="_blank" rel="noopener noreferrer">
            Instagram
          </a>
          <a href="https://www.threads.com/@i.design2027" target="_blank" rel="noopener noreferrer">
            Threads
          </a>
        </div>
      </div>
      <div>
        <strong>服務項目</strong>
        <a href="/tools/website-checklist">免費 8 項自查</a>
        <a href="/website-services">網站問題與救援</a>
        <a href="/ai-automation">AI 流程自動化</a>
        <a href="/workflow-assessment">免費工作流程評估</a>
        <a href="/custom-development">客製系統開發</a>
        <a href="/website-care">外部技術顧問陪跑</a>
        <a href="/tools">免費工具中心</a>
      </div>
      <div>
        <strong>
          認識 <BrandWord />
        </strong>
        {companyPages.map((g) => (
          <a href={g.path} key={g.path}>
            {g.name}
          </a>
        ))}
        <a href="/insights">知識專欄</a>
        <a href="/pricing">服務費用</a>
        <a href="/terms">服務條款</a>
        <a href="/privacy">隱私權說明</a>
      </div>
      <div className={styles.bottom}>
        <span>© 2026 i-design · Taiwan Taipei</span>
        <a href="#top">回到頂端 ↑</a>
      </div>
    </footer>
  )
}

export function FloatingContact() {
  const [show, setShow] = useState(false)
  useEffect(() => {
    const hero = document.querySelector('.hero') ?? document.querySelector('h1')
    const contact = document.getElementById('contact')
    const interactive = document.querySelector('#work, [data-page-head="tool"] + [data-section]')
    if (!hero || !contact) return
    const update = () => {
      const box = interactive?.getBoundingClientRect()
      setShow(
        hero.getBoundingClientRect().bottom <= 0 &&
          contact.getBoundingClientRect().top > window.innerHeight &&
          !(box && box.top < window.innerHeight && box.bottom > 0),
      )
    }
    const mobile = window.matchMedia('(max-width: 800px)')
    let frame = 0
    const schedule = () => {
      if (!frame)
        frame = requestAnimationFrame(() => {
          frame = 0
          update()
        })
    }
    const observer = new ResizeObserver(schedule)
    function stop() {
      observer.disconnect()
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      cancelAnimationFrame(frame)
      frame = 0
    }
    function sync() {
      stop()
      if (!mobile.matches) {
        setShow(false)
        return
      }
      update()
      window.addEventListener('scroll', schedule, { passive: true })
      window.addEventListener('resize', schedule)
      observer.observe(document.body)
    }
    sync()
    mobile.addEventListener('change', sync)
    return () => {
      mobile.removeEventListener('change', sync)
      stop()
    }
  }, [])
  return show ? (
    <a
      className={styles.float}
      data-placement="floating"
      href={lineUrl}
      target="_blank"
      rel="noopener noreferrer"
    >
      LINE 諮詢 ↗
    </a>
  ) : null
}

export function NotFound() {
  return (
    <main data-not-found="" id="top" className={styles.missing}>
      <img width="230" height="230" src="/lazy-bean/sleep.svg" alt="睡著的懶豆" />
      <small>404　/　PAGE NOT FOUND</small>
      <h1>糟糕，懶豆把這一頁藏起來了</h1>
      <p>可能是網址打錯，也可能是祂又偷懶了。</p>
      <CtaButton href="/">
        回到首頁 →
      </CtaButton>
      <a href="/#contact">找我幫忙 →</a>
    </main>
  )
}
