import FaqItem from './FaqItem'
import { CtaButton } from '../components/CtaButton'
import { Section, SectionHead } from '../components/Section'
import ToolActions from './ToolActions'
import { useRef, useState } from 'react'
import {
  hubs,
  checkup,
  websiteAudit,
  toolPages,
  toolsHome,
  sampleReport,
  website,
  workflow,
  checklist,
  timeCost,
  siteCost,
} from '../content/hubs'
import { rescueGuides } from '../content/rescue'
import { money, rates } from '../content/pricing'
import { track } from '../app/analytics'
import Discovery, { Savings } from './Discovery'
import { checkupLive } from '../../shared/checkup-phase.js'
import { WebsiteAudit } from './WebsiteAudit'
import { Checkup, Preview } from './Checkup'
import { Check, SampleReport } from './Checklist'
import RelatedLinks from './RelatedLinks'
import PageHead from '../components/PageHead'
import {
  FormField,
  ResultBlock,
  ResultDetail,
  ResultLine,
  ResultNumber,
  SegmentedControl,
} from '../components/Form'
import css from './Hub.module.css'
import guide from './Guide.module.css'

const defaultFees = ['600', '300']
function Budget() {
  const panel = useRef<HTMLDivElement>(null)
  function edit() {
    panel.current?.querySelector<HTMLInputElement>('input:checked')?.focus()
    panel.current?.scrollIntoView({ block: 'start' })
  }
  const [kind, choose] = useState<keyof typeof rates>('一頁式網站')
  const [fees, set] = useState(defaultFees)
  const valid = fees.every((v) => /^\d{1,7}$/.test(v))
  const annual = Number(fees[0]) + 12 * Number(fees[1])
  return (
    <div ref={panel} className={css.toolPanel}>
      <fieldset className={css.toolGroup}>
        <legend className={css.toolLegend}>
          <span className={css.toolNumber} aria-hidden="true">
            01
          </span>
          想做哪一種網站？
        </legend>
        <SegmentedControl
          variant="pills"
          name="kind"
          ariaLabel="想做哪一種網站？"
          options={(['一頁式網站', '企業形象網站'] as const).map((k) => ({
            value: k,
            label: k + ' · ' + money(rates[k]) + ' 起',
          }))}
          value={kind}
          onChange={choose}
        />
      </fieldset>
      <div className={css.toolGroup}>
        <p className={css.toolLegend}>
          <span className={css.toolNumber} aria-hidden="true">
            02
          </span>
          網域與主機費用
        </p>
        <div className={css.toolInputs}>
          {['網域年費', '主機月費'].map((n, i) => (
            <FormField key={n} label={n + '（元）'}>
              <input
                type="number"
                min="0"
                max="9999999"
                value={fees[i]}
                onChange={(e) => set(fees.map((v, j) => (i === j ? e.target.value : v)))}
              />
            </FormField>
          ))}
        </div>
      </div>
      <ResultBlock live>
        {valid ? (
          <>
            <ResultLine>
              第 1 年約 <ResultNumber>{money(annual + rates[kind])}</ResultNumber> 起
            </ResultLine>
            <ResultDetail>
              建置起價 {money(rates[kind])} ＋ 網域與主機每年 {money(annual)}
              。第 2 年起按相同費率，每年約 {money(annual)}。
            </ResultDetail>
          </>
        ) : (
          '請輸入 0 至 9,999,999 的整數'
        )}
      </ResultBlock>
      <p className={css.toolNote}>
        年費與月費預填示例，可自行修改。未含額外開發、維護與第三方用量。
      </p>
      <ToolActions
        result={{
          kind: 'calculator',
          edit,
          reset: () => {
            choose('一頁式網站')
            set(defaultFees)
            edit()
          },
          text: valid
            ? `${kind}費用試算｜建置 ${money(rates[kind])} 起，網域年費 ${money(+fees[0])}、主機月費 ${money(+fees[1])}。第 1 年約 ${money(annual + rates[kind])} 起，第 2 年起每年約 ${money(annual)}。`
            : '',
        }}
      >
        <CtaButton href="#contact">免費諮詢 ↓</CtaButton>
      </ToolActions>
    </div>
  )
}
const toolCards = [
  {
    path: checklist,
    name: '網站自查表',
    stage: '上線一陣子沒客人',
    text: '8 個問題，找出優先確認的 3 件事',
  },
  {
    path: timeCost,
    name: '自動化工時試算',
    stage: '重複工作很多',
    text: '把每天重複的幾分鐘，換算成一年的工時',
  },
  {
    path: siteCost,
    name: '網站費用試算',
    stage: '還在規劃預算',
    text: '分開算建置費、第 1 年預算和每年續費',
  },
]
const homeToolCards = [
  {
    path: '/insights/ai-website-go-live',
    name: '5 關上線驗收清單',
    stage: '剛上線',
    text: '客人打得開、找得到，你也收得到詢問',
  },
  toolCards[0],
  {
    path: checkup,
    name: '網站自動巡檢',
    stage: '不想自己查 · 即將推出',
    text: '檢查 6 項網站設定，報告寄到信箱',
  },
  toolCards[1],
  toolCards[2],
]
export function Tools({ showPreview = false, home = false } = {}) {
  const cards = home ? homeToolCards : toolCards
  return (
    <div className={css.cards}>
      {cards.map((item) => (
        <a key={item.path} href={item.path}>
          <small>{home ? item.stage : '免費工具'}</small>
          <h3>{item.name} →</h3>
          <span>{item.text}</span>
        </a>
      ))}
      {showPreview && <Preview position="tools" />}
    </div>
  )
}
function service(href: string, label: string) {
  return { href, label, onClick: () => track('tool_to_service') }
}
const toolReading: Record<string, import('../components/Section').ListLink[]> = {
  [websiteAudit]: [{ href: checklist, label: '手動檢查表單收信與手機版面' }],
  [checkup]: [{ href: sampleReport.path, label: '看 8 項手動自查範例' }],
  [checklist]: [
    { href: '/cases/ai-website-inquiry', label: '看詢價表單驗收案例' },
    service('/ai-website-rescue', '看網站修復與驗收方式'),
  ],
  [siteCost]: [
    { href: '/cases/website-from-zero', label: '看從零建站案例' },
    service('/one-page-website', '了解一頁式網站規劃'),
    service('/web-design', '了解企業形象網站規劃'),
  ],
  [timeCost]: [
    { href: '/cases/insurance-automation', label: '看保險業流程自動化案例' },
    service('/ai-automation', '了解流程自動化服務'),
  ],
}

export default function Hub({
  hub,
  onSelect,
}: {
  hub: (typeof hubs)[number] | typeof sampleReport
  onSelect: (s: string) => void
}) {
  const { path, name, description, questions } = hub
  const work = path === workflow
  const isTool = path === toolsHome || path.startsWith(toolsHome + '/')
  const sample = path === sampleReport.path
  const current = sample ? checklist : path
  const content = (
    <>
      {path === toolsHome && (
        <>
          <SectionHead title="選一項工具開始" />
          <div className={css.toolList}>
            <Tools showPreview />
          </div>
          <ToolActions>
            <CtaButton href="#contact">免費諮詢 ↓</CtaButton>
            <a href={sampleReport.path}>先看範例報告 →</a>
          </ToolActions>
        </>
      )}
      {path === website && (
        <>
          <div className={css.links}>
            <CtaButton href="/ai-website-rescue">網站卡關了？看看怎麼修 →</CtaButton>
            <a href={checklist}>先免費自查 →</a>
          </div>
          <h2>依網站問題找解法</h2>
          <div className={css.cards}>
            {rescueGuides.map((g) => (
              <a key={g.path} href={g.path}>
                <h3>{g.name} →</h3>
                <p>{g.checklist.steps[0].text}</p>
              </a>
            ))}
            <a href={checklist}>
              <h3>還不確定？免費自查 →</h3>
              <span>先用 8 個問題確認網站現況</span>
            </a>
          </div>
          <div className={css.links}>
            <a href="/website-deployment">部署上線 →</a>
            <a href="/website-migration">網站搬家 →</a>
            <a href="/website-security">資安防護 →</a>

            <a href="/website-care">外部技術顧問陪跑 →</a>
            <a href={siteCost}>從零建站費用 →</a>
            <a href="/inquiry-follow-up">收信後常忘記跟進？ →</a>
          </div>
        </>
      )}
      {path === workflow && <Discovery standalone onSelect={onSelect} />}
      {path === checkup && (checkupLive ? <WebsiteAudit /> : <Checkup />)}
      {path === websiteAudit && <WebsiteAudit />}
      {path === checklist && <Check onSelect={onSelect} />}
      {path === timeCost && (
        <div className={css.toolPanel}>
          <Savings expanded tool />
        </div>
      )}
      {path === siteCost && <Budget />}
      {sample && <SampleReport />}
      {!isTool && (
        <div className={css.links}>
          <a href={work ? '/cases/insurance-automation' : '/cases/ai-website-inquiry'}>
            看實作案例 →
          </a>
          <a href={work ? '/ai-automation' : '/ai-website-rescue'}>
            {work ? '了解流程自動化' : '看修復與驗收方式'} →
          </a>
          <CtaButton href="#contact">免費諮詢 ↓</CtaButton>
        </div>
      )}
    </>
  )
  return (
    <div className={guide.guide}>
      <PageHead
        path={path}
        variant={isTool ? 'tool' : 'narrow'}
        eyebrow={hub.eyebrow}
        title={name}
        lead={
          path === checklist ? '逐項檢查網站，隨時切換到報告，看看哪些問題該先處理。' : description
        }
      />
      {isTool ? <Section narrow={path !== checkup || checkupLive}>{content}</Section> : content}
      {questions.length > 0 && (
        <div className={guide.split}>
          <SectionHead title="常見問題" />
          <div>
            {questions.map(([q, a]) => (
              <FaqItem key={q} question={q}>
                <p>{a}</p>
              </FaqItem>
            ))}
          </div>
        </div>
      )}
      {isTool && path !== toolsHome && (
        <>
          <RelatedLinks title="延伸閱讀與相關服務" links={toolReading[current]} />
          <RelatedLinks
            title="其他免費工具"
            links={toolPages
              .filter((item) => item.path !== current)
              .map((item) => ({ href: item.path, label: item.name }))}
          />
        </>
      )}
    </div>
  )
}
