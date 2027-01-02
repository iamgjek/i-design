import { useState } from 'react'
import { goLive, launchSteps } from '../content/rescue'
import { CtaButton } from '../components/CtaButton'
import styles from './GoLive.module.css'
import ToolCrosslink from './ToolCrosslink'

export default function GoLive() {
  const [done, setDone] = useState<string[]>([])
  const next = launchSteps.find((step) => !done.includes(step.name))
  const [helpTitle, help] = goLive.sections[goLive.sections.length - 1]
  return (
    <div id="example" className={styles.sheet}>
      <div className={styles.index}>
        <div className={styles.row}>
          <h2>上線驗收清單</h2>
          <strong role="status">
            已完成 {done.length} / {launchSteps.length}
          </strong>
        </div>
        <div className={styles.tabs}>
          {launchSteps.map(({ name }, i) => (
            <a href={'#step-' + (i + 1)} key={name} data-done={done.includes(name)}>
              <span>{done.includes(name) ? '✓' : '0' + (i + 1)}</span>
              {name}
            </a>
          ))}
        </div>
        <p>點選關卡可跳轉。重新整理會清空進度。</p>
      </div>
      {launchSteps.map(({ name, title, text, pass, link }, i) => (
        <div className={styles.step} id={'step-' + (i + 1)} key={name}>
          <h2>
            <span>0{i + 1}</span>
            {title}
          </h2>
          {text.split('\n').map((line) => (
            <p key={line}>{line}</p>
          ))}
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
          <a href={'#step-' + (launchSteps.indexOf(next) + 1)}>繼續檢查「{next.name}」 ↑</a>
        ) : (
          <strong>五關都完成了！</strong>
        )}
        <button type="button" onClick={() => setDone([])}>
          重新檢查
        </button>
      </div>
      <div className={styles.help}>
        <h2>{helpTitle}</h2>
        {help.split('\n').map((line) => (
          <p key={line}>{line}</p>
        ))}
        <CtaButton href="#contact">聊聊上線問題 ↓</CtaButton>
      </div>
      <ToolCrosslink current="goLive" />
    </div>
  )
}
