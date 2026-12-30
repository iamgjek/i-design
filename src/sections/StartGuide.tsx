import { BrandWord, brandify } from '../components/layout/Brand'
import { CtaButton } from '../components/CtaButton'
import { Line } from '../components/layout/Line'
import PageHead, { CtaRow } from '../components/PageHead'
import { Section, SectionHead } from '../components/Section'
import StepsList from '../components/Steps'
import TicketCard from '../components/Ticket'
import FaqItem from './FaqItem'
import { checklist } from '../content/hubs'
import { startGuide } from '../content/start'
import guideStyles from './Guide.module.css'
import styles from './StartGuide.module.css'

export default function StartGuide() {
  return (
    <div className={`${guideStyles.guide} ${styles.page}`}>
      <PageHead
        path={startGuide.path}
        eyebrow="START HERE"
        title={brandify(startGuide.title)}
        lead={brandify(startGuide.lead)}
        actions={
          <>
            <CtaButton href={checklist}>免費 8 項自查 →</CtaButton>
            <Line>用 LINE 說你的症狀</Line>
          </>
        }
        aside={
          <TicketCard
            eyebrow={
              <>
                <BrandWord />
                　✳︎　START HERE
              </>
            }
            src="/lazy-bean/wave.svg"
          >
            <strong>先認出你卡在哪</strong>
          </TicketCard>
        }
      />
      <Section>
        <SectionHead title="你是哪一種？" />
        <div className={styles.cards}>
          {startGuide.situations.map((situation, index) => (
            <article key={situation.title} className={styles.card}>
              <small className={styles.number}>{index + 1}</small>
              <h3>{situation.title}</h3>
              <p>{situation.symptom}</p>
              <p>
                <b>第一步</b>
                {situation.firstStep}
              </p>
              <p>
                <b>找懶豆修</b>
                {situation.fix}
              </p>
              <div className={styles.cardLinks}>
                <a href={situation.firstStepHref}>{situation.firstStepLabel}</a>
                <a href={situation.fixHref}>{situation.fixLabel}</a>
              </div>
            </article>
          ))}
        </div>
      </Section>
      <div className={guideStyles.split}>
        <SectionHead title="找懶豆怎麼進行" />
        <StepsList
          variant="split"
          items={startGuide.steps.map(([title, body]) => ({ title, body }))}
        />
      </div>
      <div className={guideStyles.split}>
        <SectionHead title="為什麼是懶豆" />
        <div>
          {startGuide.reasons.map((reason) => (
            <p key={reason}>{reason}</p>
          ))}
        </div>
      </div>
      <div className={guideStyles.split}>
        <SectionHead title="第一次來常問" />
        <div>
          {startGuide.questions.map(([question, answer]) => (
            <FaqItem key={question} question={question}>
              <p>{answer}</p>
            </FaqItem>
          ))}
        </div>
      </div>
      {/* 結尾與其他 split 同版型：標題左、內容右；右欄尾端放懶豆錨定容器右緣，補視覺重量不留白 */}
      <div className={`${guideStyles.split} ${styles.lastSplit}`}>
        <SectionHead title="還不確定？" />
        <div className={styles.lastContent}>
          <div>
            <p>先做免費 8 項自查，結果會告訴你卡在哪。</p>
            <p>或加 LINE，把你的症狀丟過來，{brandify('i-design 懶豆')}回你第一步。</p>
            <CtaRow>
              <CtaButton href={checklist}>免費 8 項自查 →</CtaButton>
              <Line>LINE @421apuag</Line>
            </CtaRow>
            <p className={styles.after}>網站順了之後，還可以讓它自己跑。</p>
          </div>
          <img
            className={styles.lastMascot}
            src="/lazy-bean/think.svg"
            width="1024"
            height="1024"
            alt=""
            loading="lazy"
          />
        </div>
      </div>
    </div>
  )
}
