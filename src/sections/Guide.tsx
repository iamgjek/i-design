import { articles } from '../content/stories'
import { insurance } from '../content/insurance'
import { primaryGuides, type Guide } from '../content/pages'
import { prices } from '../content/pricing'
import styles from './Guide.module.css'

export default function GuidePage({
  guide: g,
  estimate,
}: {
  guide: Guide
  estimate: React.ReactNode
}) {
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
                免費諮詢 ↓
              </a>
              {!pricing && <a href="/pricing">比較服務費用 →</a>}
            </div>
          </div>
          <div className={styles.ticket}>
            <small>I-DESIGN　✳　{pricing ? 'MENU' : 'SERVICE'}</small>
            <img src={'/lazy-bean/' + g.pose + '.svg'} alt="" width="260" height="230" />
            <strong>{g.price}</strong>
          </div>
        </div>
        {g.path === '/ai-automation' && (
          <div className={styles.actions}>
            <a href="/workflow-assessment">免費工作流程評估 →</a>
            <a href="/tools/automation-time-calculator">算算能省多少工時 →</a>
            <a href="/inquiry-follow-up">收到詢價後怎麼追蹤？ →</a>
          </div>
        )}
        {pricing && estimate}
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
          {primaryGuides.includes(g) && g.path !== '/inquiry-follow-up' && (
            <a className={styles.caseLink} href="/cases/ai-website-inquiry">
              看本站如何驗收詢價表單 →
            </a>
          )}
          {['/ai-automation', '/custom-development', '/inquiry-follow-up'].includes(g.path) && (
            <a className={styles.caseLink} href={insurance.path}>
              看實作案例　一次填寫兩份投保表單 →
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
            {articles
              .filter((a) => a.service === g.path)
              .map((a) => (
                <div key={a.path}>
                  <a className={styles.more} href={a.path}>
                    延伸閱讀　{a.headline} →
                  </a>
                </div>
              ))}
            {g.questions.map(([q, a]) => (
              <details key={q}>
                <summary>{q}</summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </div>
      </div>
    </>
  )
}
