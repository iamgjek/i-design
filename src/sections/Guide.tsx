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
  const self = g.path === '/ai-website-checkup'
  const rescue = g.path === '/ai-website-rescue'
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
                {rescue ? '跟 Ian 說哪裡卡住了 ↓' : '免費諮詢 ↓'}
              </a>
              {self ? (
                <>
                  <a href="/tools/website-checklist">開啟免費自查表 →</a>
                  <a href="/ai-website-rescue">修不好？看單項救援 →</a>
                </>
              ) : rescue ? (
                <a href="/tools/website-checklist">先自己檢查 →</a>
              ) : (
                !pricing && <a href="/pricing">比較服務費用 →</a>
              )}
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
          <small>✳　{rescue ? '懶豆網店　/　模擬驗收紀錄' : '舉個例子'}</small>
          <p>{g.example}</p>
          {rescue && (
            <>
              <ol className={styles.proof}>
                <li>
                  <b>09:00　查單</b>同一筆 A017，金流已付款，官網卻顯示待付款。
                </li>
                <li>
                  <b>10:15　複測</b>修好後在測試環境送兩次相同付款通知，只產生一張出貨單。
                </li>
                <li>
                  <b>10:20　核對</b>補回 A017，逐筆核對 20 筆付款與 20 張出貨單，無漏單或重複。
                </li>
              </ol>
              <p>交付時會附上修改前後的設定、遮掉個資的驗收截圖，以及再出問題時的聯絡方式。</p>
              <a className={styles.caseLink} href="/#work">
                玩一回「懶豆的一天」 →
              </a>
              <br />
            </>
          )}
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
          <h2>{rescue ? '修好怎麼證明？' : pricing ? '報價怎麼比？' : '從哪裡開始？'}</h2>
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
