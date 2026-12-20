import { website } from '../content/website'
import { workGuides } from '../content/workGuides'
import { Land, Members, Assistant } from './SystemExamples'
import { CheckoutExample, PassportExample } from './TravelExamples'
import { WarehouseExample, RiskExample } from './CaseExamples'
import { useState } from 'react'
import {
  articles,
  readingPairs,
  insights,
  shop,
  voice,
  warehouse,
  risk,
  checkout,
  tourism,
  land,
  members,
  assistant,
  type Story,
} from '../content/stories'
import guide from './Guide.module.css'
import styles from './Story.module.css'

export function ReadingList({ items }: { items: Story[] }) {
  return (
    <div className={styles.list}>
      {items.map((item) => (
        <a href={item.path} key={item.path}>
          <img
            loading="lazy"
            decoding="async"
            src={'/lazy-bean/' + item.pose + '.svg'}
            alt=""
            width="112"
            height="112"
          />
          <div>
            <small>{item.label}</small>
            <h2>{item.headline}</h2>
            <p>{item.description}</p>
            <strong>閱讀　{item.name} →</strong>
          </div>
        </a>
      ))}
    </div>
  )
}
export function Insights() {
  return (
    <div className={guide.guide}>
      <div className={styles.intro}>
        <a href="/">首頁</a>　/　{insights.name}
        <h1>{insights.name}</h1>
        <p>{insights.description}</p>
        <div className={guide.actions}>
          <a className="cta" href="#contact">
            免費諮詢 ↓
          </a>
          <a href="/cases">實作案例 →</a>
        </div>
      </div>
      <section className={styles.shortcuts} aria-labelledby="work-topics">
        <h2 id="work-topics">哪件事最常耽誤你？</h2>
        <ul>
          {workGuides.map((item) => (
            <li key={item.path}>
              <a href={item.path}>
                {item.prompt}
                <span aria-hidden="true">→</span>
              </a>
            </li>
          ))}
        </ul>
      </section>
      <ReadingList items={articles} />
      <div className={guide.split}>
        <h2>讀完怎麼開始？</h2>
        <div>
          <details>
            <summary>需要先整理整間公司的流程嗎？</summary>
            <p>挑一件每週重複的工作，記下開始和結束的時間，帶一個正常例子和一個例外來討論。</p>
          </details>
          <details>
            <summary>可以先看一個實例嗎？</summary>
            <p>
              <a className={guide.more} href="/cases/insurance-automation">
                看兩份投保文件怎麼共用資料 →
              </a>
            </p>
          </details>
        </div>
      </div>
    </div>
  )
}

function QuickCheck({ article }: { article: Extract<Story, { checks: string[] }> }) {
  const [done, setDone] = useState<string[]>([])
  const next = article.checks.findIndex((c) => !done.includes(c))
  return (
    <div className={styles.checks}>
      <small>自我檢查　/　勾選已完成的項目</small>
      <h2>下一步先做什麼？</h2>
      {article.checks.map((c) => (
        <label key={c}>
          <input
            type="checkbox"
            checked={done.includes(c)}
            onChange={(e) => setDone(e.target.checked ? [...done, c] : done.filter((v) => v !== c))}
          />
          {c}
        </label>
      ))}
      <p role="status">
        已完成 {done.length} / {article.checks.length}　
        {next < 0 ? article.finish : article.tips[next]}
      </p>
      <button type="button" onClick={() => setDone([])}>
        重新檢查
      </button>
    </div>
  )
}
function WebsiteExample() {
  const [choice, choose] = useState(1)
  const paths = [
    ['只展示服務', '瀏覽器 → 靜態頁面', '把介紹和作品部署到靜態主機，加上聯絡連結就能開始。'],
    [
      '接收詢問',
      '表單 → 後端 API → Resend → 信箱',
      '這是 i-design 的做法。瀏覽器透過 Cloudflare 取得 Vercel 上的頁面，送出時才呼叫寄信 API。',
    ],
    [
      '查詢進度',
      '登入 → 權限檢查 → 案件資料庫',
      '客戶要回來查上次的案件，就要保存紀錄。後端每次查詢都要確認這筆案件屬於登入者。',
    ],
  ]
  return (
    <>
      <small>架構選擇　/　試著換一個需求</small>
      <h2>你希望客戶能做什麼？</h2>
      {paths.map(([label], i) => (
        <button key={label} type="button" aria-pressed={i === choice} onClick={() => choose(i)}>
          {label}
        </button>
      ))}
      <div role="status">
        <h3>{paths[choice][1]}</h3>
        <p>{paths[choice][2]}</p>
      </div>
    </>
  )
}

function Example({ story }: { story: Story }) {
  const [changed, setChanged] = useState(false)
  const [count, setCount] = useState(120)
  return (
    <div className={styles.demo}>
      {'checks' in story ? (
        <QuickCheck article={story} />
      ) : story === website ? (
        <WebsiteExample />
      ) : story === land ? (
        <Land />
      ) : story === members ? (
        <Members />
      ) : story === assistant ? (
        <Assistant />
      ) : story === checkout ? (
        <CheckoutExample />
      ) : story === tourism ? (
        <PassportExample />
      ) : story === warehouse ? (
        <WarehouseExample />
      ) : story === risk ? (
        <RiskExample />
      ) : story === shop ? (
        <>
          <small>虛構商品　/　規格練習</small>
          <h2>有一款沒賣，還要列四行嗎？</h2>
          <button type="button" aria-pressed={changed} onClick={() => setChanged(!changed)}>
            {changed ? '恢復深藍 500 ml' : '移除深藍 500 ml'}
          </button>
          <p role="status">匯出預覽共 {changed ? 3 : 4} 列</p>
          <ul>
            {[
              '奶油白 · 350 ml · $280',
              '奶油白 · 500 ml · $320',
              '深藍 · 350 ml · $280',
              '深藍 · 500 ml · $320',
            ]
              .slice(0, changed ? 3 : 4)
              .map((s) => (
                <li key={s}>{s}</li>
              ))}
          </ul>
        </>
      ) : story === voice ? (
        <>
          <small>AI 摘要示範　/　固定範例</small>
          <h2>這筆紀錄能直接排回電嗎？</h2>
          <p>摘要草稿「明天下午兩點回電。」</p>
          <button type="button" aria-expanded={changed} onClick={() => setChanged(!changed)}>
            {changed ? '收起複核結果' : '對照原話'}
          </button>
          <p role="status">
            {changed
              ? '「兩點到三點我在開會。」這段是不能打的時間。保留「明天下午，避開 14:00–15:00」，實際時段待確認。'
              : ''}
          </p>
        </>
      ) : (
        <>
          <small>每月工時試算　/　每件省 4 分鐘，每月維護 2 小時</small>
          <h2>
            <label htmlFor="volume">每月處理幾件？</label>
          </h2>
          <input
            id="volume"
            type="range"
            min="0"
            max="600"
            step="10"
            value={count}
            onChange={(e) => setCount(Number(e.target.value))}
          />
          <p role="status">
            {count} 件，{count === 30 ? '剛好抵銷維護時間' : count < 30 ? '每月多花' : '每月省下'}
            {count !== 30 && ' ' + Number(Math.abs(count / 15 - 2).toFixed(1)) + ' 小時'}
          </p>
        </>
      )}
    </div>
  )
}

export default function StoryPage({ story }: { story: Story }) {
  const column = articles.includes(story)
  const workGuide = workGuides.find((item) => item.path === story.path)
  const pairs = readingPairs.filter(
    (p) => p.article.path === story.path || p.cases.some((c) => c.path === story.path),
  )
  const related = column ? pairs[0]?.cases : pairs.map((pair) => pair.article)
  const parent = column ? insights : { path: '/cases', name: '實作案例' }
  return (
    <div className={guide.guide}>
      <div className={guide.cover}>
        <div>
          <div className={guide.crumb}>
            <a href="/">首頁</a>　/　<a href={parent.path}>{parent.name}</a>
          </div>
          <h1>{story.headline}</h1>
          <p>{story.description}</p>
          {column && (
            <p>
              作者　
              <a className={guide.more} href="/about">
                Ian
              </a>
              　／　產品經理、前端工程師
            </p>
          )}
          <div className={guide.actions}>
            <a className="cta" href="#contact">
              跟 Ian 聊聊 ↓
            </a>
            <a href="#example">{'checks' in story ? '做個自我檢查 ↓' : '試試看 ↓'}</a>
          </div>
        </div>
        <div className={guide.ticket}>
          <small>{story.label}</small>
          <img width="260" height="230" src={'/lazy-bean/' + story.pose + '.svg'} alt="" />
          <strong>{story.name}</strong>
        </div>
      </div>
      <div className={styles.reading}>
        {story.sections.map(([title, text]) => (
          <div key={title}>
            <h2>{title}</h2>
            <p>{text}</p>
          </div>
        ))}
        <div id="example">
          <Example story={story} />
          {!column && (
            <a className={guide.more} href="#contact">
              {story === website ? '聊聊我想做的網站 ↓' : '我的流程也類似，免費諮詢 ↓'}
            </a>
          )}
        </div>
      </div>
      <div className={guide.split}>
        <h2>常見問題</h2>
        <div>
          {story === website && (
            <p>
              建站資源　<a href="https://lookup.icann.org/">查詢網域</a>　
              <a href="https://pages.cloudflare.com/">靜態部署</a>　
              <a href="https://developers.cloudflare.com/workers/platform/pricing/">後端免費額度</a>
              　<a href="https://resend.com/pricing">寄信方案</a>　
              <a href="https://vercel.com/legal/terms">Vercel 條款</a>　
              <a href="/insights/website-brief">網站詢價準備</a>
            </p>
          )}
          {story.faqs.map(([q, a]) => (
            <details key={q}>
              <summary>{q}</summary>
              <p>{a}</p>
            </details>
          ))}
          <a className={guide.more} href={story.service}>
            {story.action} →
          </a>
          <br />
          {workGuide && (
            <div>
              <a className={guide.more} href={workGuide.relatedPath}>
                {workGuide.relatedName} →
              </a>
            </div>
          )}
          {story.path === '/insights/line-orders' && (
            <div>
              <a className={guide.more} href="/insights/order-inbox">
                又收到採購單，怎麼避免重複出貨？ →
              </a>
            </div>
          )}
          {related?.map((item) => (
            <div key={item.path}>
              <a className={guide.more} href={item.path}>
                {column ? '試試案例' : '延伸閱讀'}　{item.name} →
              </a>
            </div>
          ))}
          {column && (
            <a className={guide.more} href={insights.path}>
              更多知識專欄 →
            </a>
          )}
        </div>
      </div>
    </div>
  )
}
