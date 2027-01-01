import { BrandWord, brandify } from '../components/layout/Brand'
import { CtaButton } from '../components/CtaButton'
import FaqItem from './FaqItem'
import { SectionHead } from '../components/Section'
import RelatedLinks from './RelatedLinks'
import { articles } from '../content/stories'
import { insurance } from '../content/insurance'
import { infrastructure, primaryGuides, type Guide } from '../content/pages'
import { Line } from '../components/layout/Line'
import RateTable from './RateTable'
import PageHead, { CtaRow } from '../components/PageHead'
import TicketCard from '../components/Ticket'
import StepsList from '../components/Steps'
import styles from './Guide.module.css'

export default function GuidePage({
  guide: g,
  estimate,
}: {
  guide: Guide
  estimate: React.ReactNode
}) {
  const rescue = g.path === '/ai-website-rescue'
  const pricing = g.path === '/pricing'
  return (
    <>
      <div className={styles.guide}>
        <PageHead
          path={g.path}
          title={g.name}
          lead={brandify(g.intro)}
          actions={
            <>
              <CtaButton href="#contact">
                {rescue ? '說說你卡在哪一步 ↓' : '免費諮詢 ↓'}
              </CtaButton>
              <Line>{pricing ? 'LINE 詢問報價' : '用 LINE 詢問'}</Line>
              {rescue ? (
                <>
                  <a href="/tools/website-checklist">先自己檢查 →</a>
                  <a href="/tools/website-checklist/sample">先看範例報告 →</a>
                </>
              ) : (
                !pricing && <a href="/pricing">比較服務費用 →</a>
              )}
            </>
          }
          aside={
            <TicketCard
              eyebrow={
                <>
                  <BrandWord />
                  　✳︎　{pricing ? 'MENU' : 'SERVICE'}
                </>
              }
              src={'/lazy-bean/' + g.pose + '.svg'}
            >
              <strong>{g.price}</strong>
            </TicketCard>
          }
        />
        {g.path === '/ai-automation' && (
          <CtaRow>
            <a href="/workflow-assessment">免費工作流程評估 →</a>
            <a href="/tools/automation-time-calculator">算算能省多少工時 →</a>
            <a href="/inquiry-follow-up">收到詢價後怎麼追蹤？ →</a>
          </CtaRow>
        )}

        {pricing && (
          <div className={styles.menu}>
            <h2>服務參考起價</h2>
            <RateTable />
          </div>
        )}
        {pricing && estimate}
        <div className={styles.example}>
          <small>✳︎　{rescue ? '懶豆網店　/　模擬驗收紀錄' : '舉個例子'}</small>
          <p>{brandify(g.example)}</p>
          {rescue && (
            <>
              <ol className={styles.proof}>
                <li>
                  <b>09:00　查單</b>同一筆 A017，金流已付款，官網卻顯示待付款
                </li>
                <li>
                  <b>10:15　複測</b>修好後在測試環境送 2 次相同付款通知，只產生一張出貨單
                </li>
                <li>
                  <b>10:20　核對</b>補回 A017，逐筆核對 20 筆付款與 20 張出貨單，無漏單或重複
                </li>
              </ol>
              <p>交付時會附上修改前後的設定、遮掉個資的驗收截圖，以及再出問題時的聯絡方式。</p>
              <a className={styles.caseLink} href="/#work">
                玩一回「懶豆的一天」 →
              </a>
              <br />
            </>
          )}
          {infrastructure.includes(g) && (
            <a className={styles.caseLink} href="/cases/website-from-zero">
              看 <BrandWord /> 如何從開發到上線 →
            </a>
          )}
          {primaryGuides.includes(g) &&
            !infrastructure.includes(g) &&
            g.path !== '/inquiry-follow-up' && (
              <a className={styles.caseLink} href="/cases/ai-website-inquiry">
                看本站如何驗收詢價表單 →
              </a>
            )}
          {['/ai-automation', '/custom-development', '/inquiry-follow-up'].includes(g.path) && (
            <a className={styles.caseLink} href={insurance.path}>
              看實作案例　一次填寫 2 份投保表單 →
            </a>
          )}
        </div>
        <div className={styles.split}>
          <h2>{rescue ? '修好怎麼證明？' : pricing ? '報價前一起確認' : '從哪裡開始？'}</h2>
          <StepsList
            variant="split"
            items={g.steps.map(([title, body]) => ({ title, body: brandify(body) }))}
          />
        </div>
        {g.scope && (
          <div className={styles.split}>
            <h2>包含什麼</h2>
            <div className={styles.scope}>
              <ul>
                {g.scope.included.map((item) => (
                  <li key={item}>{brandify(item)}</li>
                ))}
              </ul>
              <h3>不包含，需要另外報價</h3>
              <ul>
                {g.scope.excluded.map((item) => (
                  <li key={item}>{brandify(item)}</li>
                ))}
              </ul>
              <h3>驗收方式</h3>
              <p>{brandify(g.scope.acceptance)}</p>
              <p>{brandify(g.scope.difference)}</p>
            </div>
          </div>
        )}
        <div className={styles.split}>
          <SectionHead title="常見問題" />
          <div>
            {g.questions.map(([q, a]) => (
              <FaqItem key={q} question={q}>
                <p>{brandify(a)}</p>
              </FaqItem>
            ))}
          </div>
        </div>
        <RelatedLinks
          title="延伸閱讀"
          links={articles
            .filter((a) => a.service === g.path)
            .map((a) => ({ href: a.path, label: a.headline }))}
        />
      </div>
    </>
  )
}
