import { BrandWord, brandify } from '../components/layout/Brand'
import { CtaButton } from '../components/CtaButton'
import FaqItem from './FaqItem'
import { SectionHead } from '../components/Section'
import RelatedLinks from './RelatedLinks'
import { CaseFilter } from './CaseDiscovery'
import Profile from './Profile'
import { questions, type CompanyPage } from '../content/company'
import { insurance } from '../content/insurance'

import PageHead from '../components/PageHead'
import TicketCard from '../components/Ticket'
import styles from './Guide.module.css'

function Cases() {
  return (
    <div className={styles.example}>
      <small>精選案例　/　人力仲介　✳︎　文件自動化</small>
      <h2 className={styles.feature}>{insurance.name}</h2>
      <p>
        雇主姓名改了一個字，確認表和要保書就得跟著改。把 2
        張表共用的資料放在一起，承辦人只需要修改一次。
      </p>
      <p>
        進入案例頁就能試著改一次姓名，看看 2 份表單如何同步更新。文中也說明為什麼 OCR
        辨識原型還要保留人工複核。
      </p>
      <a className={styles.caseLink} href={insurance.path}>
        閱讀案例，試試看同步更新 →
      </a>
    </div>
  )
}

export default function Company({ page }: { page: CompanyPage }) {
  const groups = questions[page.path]
  return (
    <>
      <div className={styles.guide}>
        {page.path === '/about' ? (
          <Profile headline={page.headline} />
        ) : (
          <PageHead
            crumbs={[{ label: '首頁', href: '/' }, { label: page.name }]}
            title={page.headline}
            lead={brandify(page.description)}
            actions={
              <>
                <CtaButton href="#contact">
                  免費諮詢 ↓
                </CtaButton>
                {page.path === '/faq' ? (
                  <a href="/pricing">服務費用 →</a>
                ) : (
                  <a href="/faq">合作前常見問題 →</a>
                )}
              </>
            }
            aside={
              <TicketCard
                eyebrow={
                  <>
                    <BrandWord />
                    　✳︎　{page.label}
                  </>
                }
                src={'/lazy-bean/' + page.pose + '.svg'}
              >
                <strong>{page.name}</strong>
              </TicketCard>
            }
          />
        )}
        {page.path === '/cases' && (
          <CaseFilter>
            <Cases />
          </CaseFilter>
        )}

        {groups.map((group) => (
          <div className={styles.split} key={group.title}>
            <SectionHead title={group.title} variant="editorial" />
            <div>
              {group.items.map(([q, a]) => (
                <FaqItem key={q} question={q}>
                  <p>{a}</p>
                </FaqItem>
              ))}
            </div>
          </div>
        ))}
        <RelatedLinks links={groups.map((group) => ({ href: group.link, label: group.label }))} />
      </div>
    </>
  )
}
