import { useEffect, useRef, useState } from 'react'
import { guides } from '../../content/pages'
import { caseStudies, insights, articles } from '../../content/stories'
import styles from './Header.module.css'

export default function Header({ path }: { path: string }) {
  const [open, setOpen] = useState(false)
  const root = useRef<HTMLElement>(null)
  const menu = useRef<HTMLButtonElement>(null)
  const home = path === '/' ? '' : '/'
  function close() {
    root.current?.querySelectorAll('details[open]').forEach((d) => d.removeAttribute('open'))
    setOpen(false)
  }
  useEffect(() => {
    function outside(e: Event) {
      if (!root.current?.contains(e.target as Node)) close()
    }
    const media = window.matchMedia('(max-width: 800px)')
    media.addEventListener('change', close)
    document.addEventListener('pointerdown', outside)
    document.addEventListener('focusin', outside)
    return () => {
      media.removeEventListener('change', close)
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('focusin', outside)
    }
  }, [])
  function link(href: string, label: string) {
    return (
      <a key={href} href={href} aria-current={href === path ? 'page' : undefined} onClick={close}>
        {label}
      </a>
    )
  }
  function group(label: string, items: { path: string; name: string }[]) {
    return (
      <details className={styles.group} name="site-navigation">
        <summary>{label}</summary>
        <div className={styles.panel}>{items.map((item) => link(item.path, item.name))}</div>
      </details>
    )
  }
  return (
    <header
      id="top"
      ref={root}
      onKeyDown={(e) => {
        if (e.key === 'Tab') {
          const group = root.current?.querySelector<HTMLDetailsElement>('details[open]')
          if (group)
            requestAnimationFrame(() => {
              if (!group.contains(document.activeElement)) group.open = false
            })
          return
        }
        if (e.key !== 'Escape') return
        const expanded = root.current?.querySelector<HTMLDetailsElement>('details[open]')
        if (expanded) {
          expanded.open = false
          expanded.querySelector('summary')?.focus()
        } else if (open) {
          close()
          menu.current?.focus()
        }
      }}
    >
      <a className="logo" href={home || '#top'} onClick={close}>
        i-design<span>✳</span>
      </a>
      <button
        ref={menu}
        id="menu"
        aria-expanded={open}
        aria-controls="navigation"
        onClick={() => (open ? close() : setOpen(true))}
      >
        {open ? '關閉 ×' : '選單 ＋'}
      </button>
      <nav id="navigation" className={(open ? 'open ' : '') + styles.nav} aria-label="主要選單">
        {group('服務項目', [
          { path: home + '#services', name: '服務總覽' },
          ...guides.filter((g) => g.path !== '/pricing'),
        ])}
        {group('實作案例', [{ path: '/cases', name: '全部案例' }, ...caseStudies])}
        {group('費用與資源', [
          { path: '/pricing', name: '服務費用' },
          { path: '/faq', name: '常見問題' },
          insights,
          ...articles,
        ])}
        {link('/about', '關於我')}
        {link(home + '#work', '懶豆的一天')}
      </nav>
      <a className="talk" href="#contact" onClick={close}>
        免費諮詢 ↓
      </a>
    </header>
  )
}
