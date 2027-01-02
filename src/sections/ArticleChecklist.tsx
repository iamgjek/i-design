import { useState, type ReactNode } from 'react'
import type { GuideChecklist } from '../content/guideChecklist'
import { CtaButton } from '../components/CtaButton'
import styles from './ArticleChecklist.module.css'

function MonthlyHours() {
  const [count, setCount] = useState(120)
  const hours = (count * 4) / 60 - 2
  return (
    <div className={styles.hours}>
      <label htmlFor="volume">每月件數</label>
      <strong>{count} 件</strong>
      <input
        id="volume"
        type="range"
        min="0"
        max="600"
        step="10"
        value={count}
        onChange={(e) => setCount(Number(e.target.value))}
        aria-valuetext={count + ' 件'}
      />
      <p>每件省 4 分鐘，扣掉每月維護 2 小時。</p>
      <output htmlFor="volume">
        {hours === 0
          ? '剛好抵銷維護時間'
          : (hours < 0 ? '每月多花' : '每月省下') +
            ' ' +
            Number(Math.abs(hours).toFixed(1)) +
            ' 小時'}
      </output>
    </div>
  )
}

export default function ArticleChecklist({
  checklist,
  children,
}: {
  checklist: GuideChecklist
  children?: ReactNode
}) {
  const { steps, title, finish, help, contact } = checklist
  const hrefFor = (name: string) => '#step-' + (steps.findIndex((step) => step.name === name) + 1)
  const [done, setDone] = useState<string[]>([])
  const next = steps.find((step) => !done.includes(step.name))
  return (
    <div id="example" className={styles.sheet}>
      <div className={styles.index}>
        <div className={styles.row}>
          <h2>{title}</h2>
          <strong role="status">
            已完成 {done.length} / {steps.length}
          </strong>
        </div>
        <div className={styles.tabs}>
          {steps.map(({ name }, i) => (
            <a href={'#step-' + (i + 1)} key={name} data-done={done.includes(name)}>
              <span>{done.includes(name) ? '✓' : '0' + (i + 1)}</span>
              {name}
            </a>
          ))}
        </div>
        <p>點選關卡可跳轉。重新整理會清空進度。</p>
      </div>
      {steps.map(({ name, title, text, pass, link, examples, jumps, tip, calculator }, i) => (
        <div className={styles.step} id={'step-' + (i + 1)} key={name}>
          <h2>
            <span>0{i + 1}</span>
            {title}
          </h2>
          {text.split('\n').map((line) => (
            <p key={line}>{line}</p>
          ))}
          {examples && (
            <ul className={styles.examples}>
              {examples.map((example) => (
                <li key={example}>
                  <p>{example}</p>
                </li>
              ))}
            </ul>
          )}
          {jumps && (
            <div className={styles.jumps}>
              {jumps.map(({ label, target }) => (
                <a key={target} href={hrefFor(target)}>
                  {label}
                  <strong>{target} ↓</strong>
                </a>
              ))}
            </div>
          )}
          {calculator && <MonthlyHours />}
          {tip && (
            <details className={styles.tip}>
              <summary>怎麼試？</summary>
              <p>{tip}</p>
            </details>
          )}
          {link && <a href={link.href}>{link.label} →</a>}
          <label className={styles.confirm}>
            <input
              type="checkbox"
              checked={done.includes(name)}
              onChange={(e) =>
                setDone(e.target.checked ? [...done, name] : done.filter((item) => item !== name))
              }
            />
            {pass}
          </label>
        </div>
      ))}
      <div className={styles.row}>
        {next ? (
          <a href={hrefFor(next.name)}>繼續檢查「{next.name}」 ↑</a>
        ) : (
          <strong>{finish}</strong>
        )}
        <button type="button" onClick={() => setDone([])}>
          重新檢查
        </button>
      </div>
      <div className={styles.help}>
        <h2>還卡著？讓我接手</h2>
        {help.split('\n').map((line) => (
          <p key={line}>{line}</p>
        ))}
        <CtaButton href="#contact">{checklist.helpAction ?? contact} ↓</CtaButton>
      </div>
      {children}
    </div>
  )
}
