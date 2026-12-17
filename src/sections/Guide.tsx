import { companyPages } from '../content/company'
import { insurance } from '../content/insurance'
import { guides, type Guide } from '../content/pages'
import { prices } from '../content/pricing'
import styles from './Guide.module.css'

export function Directory({ current }: { current?: string }) {
  return (
    <div className={styles.directory} role="navigation" aria-label="網站導覽">
      {[...companyPages, ...guides]
        .filter((g) => g.path !== current)
        .map((g) => (
          <a key={g.path} href={g.path}>
            {g.name} ↗
          </a>
        ))}
      {current !== insurance.path && <a href={insurance.path}>投保文件自動化案例 ↗</a>}
    </div>
  )
}

export default function GuidePage({ guide: g }: { guide: Guide }) {
  const pricing = g.path === '/pricing'
  return (
    <>
      <div className={styles.guide}>
        <div className={styles.cover}>
          <div>
            <div className={styles.crumb}>
              <a href="/">首頁</a>　/　{g.name}
            </div>
            <h1>{g.name}</h1>
            <p>{g.intro}</p>
            <div className={styles.actions}>
              <a className="cta" href="#contact">
                免費諮詢 ↘
              </a>
              {!pricing && <a href="/pricing">比較服務費用 ↗</a>}
            </div>
          </div>
          <div className={styles.ticket}>
            <small>I-DESIGN　✳　{pricing ? 'MENU' : 'SERVICE'}</small>
            <img src={'/lazy-bean/' + g.pose + '.svg'} alt="" width="260" height="230" />
            <strong>{g.price}</strong>
          </div>
        </div>
        {pricing && (
          <div className={styles.menu}>
            <h2>服務參考起價</h2>
            <table aria-label="服務參考起價">
              <tbody>
                {prices.map(([label, price]) => (
                  <tr key={label}>
                    <td>{label}</td>
                    <td>{price}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <div className={styles.example}>
          <small>✳　舉個例子</small>
          <p>{g.example}</p>
          {['/ai-automation', '/custom-development'].includes(g.path) && (
            <a className={styles.caseLink} href={insurance.path}>
              看實作案例　一次填寫兩份投保表單 ↗
            </a>
          )}
        </div>
        <div className={styles.split}>
          <h2>{pricing ? '報價怎麼比？' : '從哪裡開始？'}</h2>
          <ol>
            {g.steps.map(([title, body]) => (
              <li key={title}>
                <h3>{title}</h3>
                <p>{body}</p>
              </li>
            ))}
          </ol>
        </div>
        <div className={styles.split}>
          <h2>常見問題</h2>
          <div>
            {g.questions.map(([q, a]) => (
              <details key={q}>
                <summary>{q}</summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </div>
      </div>
      <Directory current={g.path} />
    </>
  )
}
