import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { CtaButton } from '../CtaButton'
import { toolsHome, workflow } from '../../content/hubs'
import styles from './Header.module.css'

// 預渲染時先依版型決定。長標題、字型載入與視窗高度都可能把內文按鈕推到首屏外。
function useHeaderTone(path: string) {
  const [secondary, setSecondary] = useState(
    ![toolsHome, workflow, '/privacy', '/terms'].includes(path) && !path.startsWith(toolsHome + '/'),
  )
  useLayoutEffect(() => {
    const main = document.querySelector('main')
    if (!main) return
    function update() {
      const action = main?.querySelector('.cta')
      const box = action?.getBoundingClientRect()
      // 以頁首為起點，避免捲動時反覆切換主次。
      setSecondary(!!box && box.height > 0 && box.bottom + window.scrollY <= window.innerHeight)
    }
    update()
    const observer = new ResizeObserver(update)
    observer.observe(main)
    window.addEventListener('resize', update)
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', update)
    }
  }, [path])
  return secondary ? 'secondary' : 'primary'
}

export default function Header({ path }: { path: string }) {
  const tone = useHeaderTone(path)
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
      <a
        key={href}
        href={href}
        aria-current={
          href === path
            ? 'page'
            : path.startsWith(href + '/') && path !== '/tools/website-checklist'
              ? 'location'
              : undefined
        }
        onClick={close}
      >
        {label}
      </a>
    )
  }
  function group(label: string, items: { path: string; name: string }[]) {
    return (
      <details className={styles.group} name="site-navigation">
        <summary>{label}</summary>
        <div className={styles.panel}>
          {' '}
          {items.map((item) =>
            item.path === '/one-page-website' ? (
              <div key={item.path}>
                <small className={styles.secondary}>需要從零開始時</small>
                {link(item.path, item.name)}
              </div>
            ) : (
              link(item.path, item.name)
            ),
          )}
        </div>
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
        i-design<span>✳︎</span>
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
        {group('網站救援', [
          { path: '/start', name: '第一次來' },
          { path: '/website-services', name: '網站問題總覽' },
          { path: '/ai-website-rescue', name: 'AI 網站卡關救援' },
          { path: '/tools/website-checklist', name: '免費網站自查表' },
          { path: '/website-deployment', name: '網站部署上線' },
          { path: '/website-migration', name: '網站搬家與遷移' },
          { path: '/website-security', name: '網站資安與防護' },

          { path: '/website-care', name: '外部技術顧問陪跑' },
        ])}
        {group('AI 自動化', [
          { path: '/workflow-assessment', name: '免費工作流程評估' },
          { path: '/ai-automation', name: 'AI 流程自動化' },
          { path: '/inquiry-follow-up', name: '詢價不漏接' },

          { path: '/technical-consulting', name: '技術顧問' },
        ])}
        {group('費用與資源', [
          { path: '/tools', name: '免費工具中心' },
          { path: '/pricing', name: '服務費用' },
          { path: '/cases', name: '實作案例' },
          { path: '/insights', name: '知識專欄' },
          { path: '/faq', name: '常見問題' },
          { path: '/one-page-website', name: '一頁式網站設計' },
          { path: '/web-design', name: '企業形象網站設計' },
          { path: '/custom-development', name: '客製系統開發' },
        ])}
        {link('/about', '關於我')}
        {link(home + '#work', '懶豆的一天')}
      </nav>
      <CtaButton variant="compact" tone={tone} href="#contact" onClick={close}>
        免費諮詢 ↓
      </CtaButton>
    </header>
  )
}
