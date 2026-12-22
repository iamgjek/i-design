import FaqItem from './FaqItem'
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
import css from './Hub.module.css'
import guide from './Guide.module.css'
import forms from './Discovery.module.css'

function Budget() {
  const [kind, choose] = useState<keyof typeof rates>('一頁式網站')
  const [fees, set] = useState(['600', '300'])
  const valid = fees.every((v) => /^\d{1,7}$/.test(v))
  const annual = Number(fees[0]) + 12 * Number(fees[1])
  return (
    <div className={css.panel}>
      <fieldset>
        <legend>想做哪一種網站？</legend>
        {(['一頁式網站', '企業形象網站'] as const).map((k) => (
          <label key={k}>
            <input type="radio" name="kind" checked={kind === k} onChange={() => choose(k)} />
            {k} · {money(rates[k])} 起
          </label>
        ))}
      </fieldset>
      <div className={forms.calc}>
        <div className={forms.inputs}>
          {['網域年費', '主機月費'].map((n, i) => (
            <label key={n}>
              {n}（元）
              <input
                type="number"
                min="0"
                max="9999999"
                value={fees[i]}
                onChange={(e) => set(fees.map((v, j) => (i === j ? e.target.value : v)))}
              />
            </label>
          ))}
        </div>
      </div>
      <div role="status">
        {valid ? (
          <>
            <strong>第一年約 {money(annual + rates[kind])} 起</strong>
            <p>
              建置起價 {money(rates[kind])} ＋ 網域與主機每年 {money(annual)}
              。第二年起按相同費率，每年約 {money(annual)}。
            </p>
          </>
        ) : (
          '請輸入 0 至 9,999,999 的整數。'
        )}
      </div>
      <p>年費與月費預填示例，可自行修改。未含額外開發、維護與第三方用量。</p>
      <a href={kind === '一頁式網站' ? '/one-page-website' : '/web-design'}>了解{kind}規劃 →</a>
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
                '八個問題，找出優先確認的三件事。',
                '把每天重複的幾分鐘，換算成一年的工時。',
                '分開算建置費、第一年預算和每年續費。',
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
  return (
    <div className={guide.guide}>
      <div className={path === checklist ? guide.cover : css.head}>
        <div>
          <div className={guide.crumb}>
            <a href="/">首頁</a>
            {path.startsWith('/tools/') && (
              <>
                <span aria-hidden="true">/</span>
                <a href={toolsHome}>免費工具</a>
              </>
            )}
            <span aria-hidden="true">/</span>
            <span>{name}</span>
          </div>
          <h1>{name}</h1>
          <p>{description}</p>
          {path === checklist && (
            <div className={guide.actions}>
              <a className="cta" href="#check-start">
                開始自查 ↓
              </a>
              <a href="/tools/website-checklist/sample">先看範例報告 →</a>
              <a href="/ai-website-rescue">看看怎麼修 →</a>
            </div>
          )}
        </div>
        {path === checklist && (
          <aside className={guide.ticket}>
            <small>懶豆工具箱　/　CHECKLIST</small>
            <img src="/lazy-bean/coding.svg" width="260" height="230" alt="" />
            <strong>八項自查 · 不必登入</strong>
          </aside>
        )}
      </div>
      {path === toolsHome && (
        <>
          <h2>選一項工具開始</h2>
          <Tools />
          <p>
            <a href="/tools/website-checklist/sample">先看範例報告 →</a>
          </p>
        </>
      )}
      {path === website && (
        <>
          <div className={css.links}>
            <a className="cta" href="/ai-website-rescue">
              網站卡關了？看看怎麼修 →
            </a>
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
              <span>先用八個問題確認網站現況。</span>
            </a>
          </div>
          <div className={css.links}>
            <a href="/website-deployment">部署上線 →</a>
            <a href="/website-migration">網站搬家 →</a>
            <a href="/website-security">資安防護 →</a>

            <a href="/website-care">每月維護 →</a>
            <a href={siteCost}>從零建站費用 →</a>
            <a href="/inquiry-follow-up">收信後常忘記跟進？ →</a>
          </div>
        </>
      )}
      {path === workflow && <Discovery standalone onSelect={onSelect} />}
      {path === checklist && (
        <>
          <h2 id="check-start" tabIndex={-1}>
            先走一次客人的詢問流程
          </h2>
          <p>
            挑一個希望客人找到的服務頁。先在 Search Console
            確認收錄，再用手機從該頁送一筆有日期的詢問。核對信箱裡的測試代號，直接回覆，確認對方也收得到。卡住的步驟先別勾。
          </p>
          <Check onSelect={onSelect} />
        </>
      )}
      {path === timeCost && (
        <div className={css.panel}>
          <Savings expanded />
        </div>
      )}
      {path === siteCost && <Budget />}
      <div className={css.links}>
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
        <a className="cta" href="#contact">
          免費諮詢 ↓
        </a>
      </div>
      <div className={guide.split}>
        <h2>常見問題</h2>
        <div>
          {questions.map(([q, a]) => (
            <FaqItem key={q} question={q}>
              <p>{a}</p>
            </FaqItem>
          ))}
        </div>
      </div>
    </div>
  )
}
