import { useState, useRef, useEffect } from 'react'

export default function Header({ inner }: { inner: boolean }) {
  const [open, setOpen] = useState(false)
  const button = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (!open) return
    function close(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setOpen(false)
        button.current?.focus()
      }
    }
    document.addEventListener('keydown', close)
    return () => document.removeEventListener('keydown', close)
  }, [open])
  return (
    <header id="top">
      <a className="logo" href={inner ? '/' : '#top'} onClick={() => setOpen(false)}>
        i-design<span>✳</span>
      </a>
      <button
        ref={button}
        id="menu"
        aria-expanded={open}
        aria-controls="navigation"
        onClick={() => setOpen(!open)}
      >
        {open ? '關閉 ×' : '選單 ＋'}
      </button>
      <nav id="navigation" className={open ? 'open' : ''} aria-label="主要選單">
        {[
          ['work', '懶豆的一天'],
          ['services', '服務項目'],
          ['about', '關於我們'],
          ['price', '費用與問答'],
        ].map(([id, label]) => (
          <a key={id} href={(inner ? '/' : '') + '#' + id} onClick={() => setOpen(false)}>
            {label}
          </a>
        ))}
      </nav>
      <a className="talk" href="#contact" onClick={() => setOpen(false)}>
        一起聊聊　↗
      </a>
    </header>
  )
}
