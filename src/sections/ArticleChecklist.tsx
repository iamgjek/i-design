import { useState, type ReactNode } from 'react'
import type { GuideChecklist } from '../content/rescue'
import { CtaButton } from '../components/CtaButton'
import styles from './ArticleChecklist.module.css'

export default function ArticleChecklist({
  checklist,
  children,
}: {
  checklist: GuideChecklist & { help: string }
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
      {steps.map(({ name, title, text, pass, link, examples, jumps }, i) => (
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
          {link && <a href={link.href}>{link.label} →</a>}
          <label>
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
