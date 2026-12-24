import FaqItem from './FaqItem'
import { CtaButton } from '../components/CtaButton'
import { Section, SectionHead } from '../components/Section'
import { useState } from 'react'
import {
  hubs,
  toolPages,
  toolsHome,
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
import { Check } from './Checklist'
import { OtherTools, ToolHead } from './ToolHead'
import PageHead, { Breadcrumb } from '../components/PageHead'
import { FormField, ResultBlock, ResultDetail, ResultLine, ResultNumber, SegmentedControl } from '../components/Form'
import css from './Hub.module.css'
import guide from './Guide.module.css'

function Budget() {
  const [kind, choose] = useState<keyof typeof rates>('一頁式網站')
  const [fees, set] = useState(['600', '300'])
  const valid = fees.every((v) => /^\d{1,7}$/.test(v))
  const annual = Number(fees[0]) + 12 * Number(fees[1])
  return (
    <div className={css.toolPanel}>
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
          '請輸入 0 至 9,999,999 的整數。'
        )}
      </ResultBlock>
      <p className={css.toolNote}>年費與月費預填示例，可自行修改。未含額外開發、維護與第三方用量。</p>
      <a className={css.toolLink} href={kind === '一頁式網站' ? '/one-page-website' : '/web-design'}>
        了解{kind}規劃 →
      </a>
    </div>
  )
}
export function Tools() {
  return (
    <div className={css.cards}>
      {toolPages.map((item, i) => (
        <a key={item.path} href={item.path}>
          <small>免費工具</small>
          <h3>{item.name} →</h3>
          <span>
            {
              [
                '8 個問題，找出優先確認的 3 件事',
                '把每天重複的幾分鐘，換算成一年的工時',
                '分開算建置費、第 1 年預算和每年續費',
              ][i]
            }
          </span>
        </a>
      ))}
    </div>
  )
}
export default function Hub({
  hub,
  onSelect,
}: {
  hub: (typeof hubs)[number]
  onSelect: (s: string) => void
}) {
  const { path, name, description, questions } = hub
  const work = path === workflow || path === timeCost
  const isTool = path === toolsHome || path.startsWith('/tools/')
  const toolEyebrow =
    path === toolsHome
      ? 'FREE TOOLS'
      : path === checklist
        ? 'WEBSITE CHECKLIST'
        : path === timeCost
          ? 'AUTOMATION TIME CALCULATOR'
          : 'WEBSITE COST CALCULATOR'
  return (
    <div className={guide.guide + (isTool ? ' ' + guide.narrowPage : '')}>
      {isTool ? (
        <ToolHead
          eyebrow={toolEyebrow}
          title={name}
          subtitle={
            path === checklist
              ? '8 個問題，親自測過再回答。做完拿到一份檢查報告。'
              : description
          }
        >
          <Breadcrumb
            items={[
              { label: '首頁', href: '/' },
              ...(path !== toolsHome ? [{ label: '免費工具', href: toolsHome }] : []),
              { label: name },
            ]}
          />
        </ToolHead>
      ) : (
        <PageHead
          variant="narrow"
          crumbs={[
            { label: '首頁', href: '/' },
            ...(path.startsWith('/tools/') ? [{ label: '免費工具', href: toolsHome }] : []),
            { label: name },
          ]}
          title={name}
          lead={description}
        />
      )}
      {path === toolsHome && (
        <>
          <SectionHead level={3} title="選一項工具開始" />
          <div className={css.toolList}>
            <Tools />
          </div>
          <p>
            <a className={css.toolLink} href="/tools/website-checklist/sample">
              先看範例報告 →
            </a>
          </p>
        </>
      )}
      {path === website && (
        <>
          <div className={css.links}>
            <CtaButton href="/ai-website-rescue">
              網站卡關了？看看怎麼修 →
            </CtaButton>
            <a href={checklist}>先免費自查 →</a>
          </div>
          <h2>依網站問題找解法</h2>
          <div className={css.cards}>
            {rescueGuides.map((g) => (
              <a key={g.path} href={g.path}>
                <h3>{g.name} →</h3>
                <span>{g.tips[0]}</span>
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
      {path === checklist && (
        <>
          <div id="check-start">
            <Check onSelect={onSelect} />
          </div>
          <Section narrow>
            <SectionHead level={3} title="先走一次客人的詢問流程" />
            <p>
              挑一個希望客人找到的服務頁。先在 Search Console
              確認收錄，再用手機從該頁送一筆有日期的詢問。核對信箱裡的測試代號，直接回覆，確認對方也收得到。卡住的步驟先別選「正常」。
            </p>
          </Section>
        </>
      )}
      {path === timeCost && (
        <div className={css.toolPanel}>
          <Savings expanded tool />
        </div>
      )}
      {path === siteCost && <Budget />}
      <div
        className={
          css.links +
          (isTool ? ' ' + css.toolLinks : '') +
          (path === checklist ? ' ' + css.afterSection : '')
        }
      >
        {path !== toolsHome && (
          <>
            <a
              href={
                work
                  ? '/cases/insurance-automation'
                  : path === siteCost
                    ? '/cases/website-from-zero'
                    : '/cases/ai-website-inquiry'
              }
            >
              看實作案例 →
            </a>
            <a
              onClick={() => {
                if (path.startsWith('/tools/')) track('tool_to_service')
              }}
              href={
                work ? '/ai-automation' : path === siteCost ? '/web-design' : '/ai-website-rescue'
              }
            >
              {work
                ? '了解流程自動化'
                : path === siteCost
                  ? '了解企業網站設計'
                  : '看修復與驗收方式'}{' '}
              →
            </a>
          </>
        )}
        <CtaButton variant={path === checklist ? 'quiet' : 'default'} href="#contact">
          免費諮詢 ↓
        </CtaButton>
      </div>
      {isTool ? (
        <Section narrow>
          <SectionHead level={3} title="常見問題" />
          <div className={css.toolFaq}>
            {questions.map(([q, a]) => (
              <FaqItem key={q} question={q}>
                <p>{a}</p>
              </FaqItem>
            ))}
          </div>
        </Section>
      ) : (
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
      {isTool && path !== toolsHome && <OtherTools current={path} />}
    </div>
  )
}
