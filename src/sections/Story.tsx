import { BrandWord, brandify } from '../components/layout/Brand'
import { CtaButton } from '../components/CtaButton'
import FaqItem from './FaqItem'
import { SectionHead } from '../components/Section'
import TicketCard from '../components/Ticket'
import RelatedLinks from './RelatedLinks'
import ArticleChecklist from './ArticleChecklist'
import ToolCrosslink from './ToolCrosslink'
import checklistStyles from './ArticleChecklist.module.css'
import { goLive, rescueGuides } from '../content/rescue'
import { articleDates } from '../content/articleDates'
import { siteGuides } from '../content/siteGuides'
import LaunchChecklist from './LaunchChecklist'
import SiteBudget from './SiteBudget'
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
import PageHead, { CtaRow } from '../components/PageHead'
import guide from './Guide.module.css'
import styles from './Story.module.css'

export function ReadingList({ items }: { items: Story[] }) {
  return (
    <div className={styles.list}>
      {items.map((item, index) => (
        <a href={item.path} key={item.path}>
          <span className={styles.number} aria-hidden="true">
            {String(index + 1).padStart(2, '0')}
          </span>
          <div>
            <small>{item.label}</small>
            <h3>{item.headline}</h3>
            <p>{brandify(item.description)}</p>
            <strong>閱讀　{item.name} →</strong>
          </div>
        </a>
      ))}
    </div>
  )
}
const grouped = new Set([...rescueGuides, ...workGuides, ...siteGuides].map((item) => item.path))
const topics: { id: string; title: string; label: string; items: Story[] }[] = [
  {
    id: 'rescue-topics',
    title: '網站做好了，卡在哪一步？',
    label: '網站救援',
    items: rescueGuides,
  },
  { id: 'site-topics', title: '第一次架站，從哪裡開始？', label: '從零建站', items: siteGuides },
  { id: 'work-topics', title: '哪件事最常耽誤你？', label: '日常工作', items: workGuides },
  {
    id: 'planning-topics',
    title: '怎麼選工具、整理需求？',
    label: '工具與規劃',
    items: articles.filter((item) => !grouped.has(item.path)),
  },
]
export function Insights() {
  const [query, setQuery] = useState('')
  const keyword = query.trim().toLowerCase()
  const results = topics
    .map((topic) => ({
      ...topic,
      items: topic.items.filter((item) =>
        [
          topic.label,
          item.name,
          item.headline,
          item.description,
          ...item.sections.map(([title]) => title),
        ]
          .join(' ')
          .toLowerCase()
          .includes(keyword),
      ),
    }))
    .filter((topic) => topic.items.length)
  const count = results.reduce((total, topic) => total + topic.items.length, 0)
  return (
    <div className={`${guide.guide} ${styles.insights}`}>
      <PageHead
        path={insights.path}
        title={insights.name}
        lead={brandify(insights.description)}
        actions={
          <>
            <CtaButton href="#contact">免費諮詢 ↓</CtaButton>
            <a href="/cases">實作案例 →</a>
          </>
        }
        aside={
          <TicketCard as="aside" eyebrow="懶豆筆記　/　GUIDES" src="/lazy-bean/think.svg">
            <strong>
              {topics.length} 個主題 · {articles.length} 篇指南
            </strong>
          </TicketCard>
        }
      />
      <div className={styles.finder} role="search" aria-label="專欄搜尋">
        <div className={styles.search}>
          <label htmlFor="article-search">找文章</label>
          <input
            type="search"
            id="article-search"
            placeholder="例如 DNS、表單、報價…"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          <span role="status">{keyword ? `找到 ${count} 篇` : `共 ${count} 篇`}</span>
        </div>
        {results.length > 0 ? (
          <div className={styles.topics} role="navigation" aria-label="文章主題">
            {results.map((t) => (
              <a key={t.id} href={'#' + t.id}>
                {t.label} · {t.items.length} ↓
              </a>
            ))}
          </div>
        ) : (
          <p>
            換個關鍵字試試，或
            <button type="button" onClick={() => setQuery('')}>
              顯示全部文章
            </button>
            。
          </p>
        )}
      </div>
      {results.map((t) => (
        <section key={t.id} className={styles.topic} aria-labelledby={t.id}>
          <h2 id={t.id} tabIndex={-1}>
            {t.title}
          </h2>
          <div className={styles.directory}>
            {t.items.map((item) => (
              <a href={item.path} key={item.path}>
                <h3>{item.headline}</h3>
                <p>{brandify(item.description)}</p>
              </a>
            ))}
          </div>
        </section>
      ))}
      <CtaRow>
        <CtaButton href="/ai-website-rescue">找人修網站 →</CtaButton>
        <a href="/tools/website-checklist">先做免費 8 項自查 →</a>
      </CtaRow>
      <div className={guide.split}>
        <h2>讀完怎麼開始？</h2>
        <div>
          <FaqItem question="需要先整理整間公司的流程嗎？">
            <p>挑一件每週重複的工作，記下開始和結束的時間，帶一個正常例子和一個例外來討論。</p>
          </FaqItem>
          <FaqItem question="可以先看一個實例嗎？">
            <p>
              <a className={guide.more} href="/cases/insurance-automation">
                看 2 份投保文件怎麼共用資料 →
              </a>
            </p>
          </FaqItem>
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
      <div role="status">
        <div className={styles.progress}>
          <strong>
            已完成 {done.length} / {article.checks.length}
          </strong>
          <span aria-hidden="true">
            {article.checks.map((check, index) => (
              <span key={check} data-filled={index < done.length} />
            ))}
          </span>
        </div>
        {(next < 0 ? article.finish : article.tips[next]).split('\n').map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>
      <button type="button" onClick={() => setDone([])}>
        重新檢查
      </button>
    </div>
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
        <SiteBudget />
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
          <h2>有一款沒賣，還要列 4 行嗎？</h2>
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
          <p>摘要草稿「明天下午 2 點回電。」</p>
          <button type="button" aria-expanded={changed} onClick={() => setChanged(!changed)}>
            {changed ? '收起複核結果' : '對照原話'}
          </button>
          <p role="status">
            {changed
              ? '「2 點到 3 點我在開會。」這段是不能打的時間。保留「明天下午，避開 14:00–15:00」，實際時段待確認。'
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
  const checklist = rescueGuides.find((item) => item.path === story.path)?.checklist
  const column = articles.includes(story)
  const siteGuide = siteGuides.find((item) => item.path === story.path)
  const workGuide = workGuides.find((item) => item.path === story.path)
  const pairs = readingPairs.filter(
    (p) => p.article.path === story.path || p.cases.some((c) => c.path === story.path),
  )
  const related = column ? pairs[0]?.cases : pairs.map((pair) => pair.article)
  const links = [{ href: story.service, label: story.action }]
  if (story.path === '/insights/google-indexing')
    links.push({ href: '/insights/ai-site-google', label: 'AI 做的網站搜不到？先比對症狀' })
  if (story.path === '/insights/ai-site-google')
    links.push({ href: '/insights/google-indexing', label: '跟著 Search Console 步驟查收錄' })
  if (story.path === '/insights/ai-search-visibility')
    links.push(
      { href: '/insights/ai-site-google', label: 'AI 做的網站搜不到？先比對症狀' },
      { href: '/insights/google-indexing', label: '跟著 Search Console 步驟查收錄' },
    )
  if (story.path === '/insights/domain-connected-site-not-opening')
    links.push(
      { href: '/insights/domain-ownership', label: '網域不在自己帳號怎麼辦' },
      { href: '/insights/ai-site-google', label: '用 AI 做網站，為什麼 Google 搜尋不到' },
    )
  if (story === goLive)
    links.push(
      { href: '/insights/domain-connected-site-not-opening', label: '網域綁好了，網站還是打不開' },
      { href: '/insights/vibe-coding-form', label: '表單顯示成功卻收不到信' },
    )
  if (story.path === '/insights/vibe-coding-form')
    links.push(
      { href: '/insights/form-spam', label: '表單垃圾訊息怎麼擋' },
      { href: '/insights/traffic-no-inquiries', label: '有流量卻沒詢問，卡在哪一步' },
    )
  if (siteGuide) {
    links.push(
      { href: siteGuide.url, label: siteGuide.source },
      { href: website.path + '#example', label: '試算網站營運費' },
      { href: website.path + '#launch', label: '開啟上線檢查表' },
      ...siteGuides
        .filter((item) => item !== siteGuide)
        .map((item) => ({ href: item.path, label: '建站指南　' + item.name })),
    )
  }
  if (workGuide) links.push({ href: workGuide.relatedPath, label: workGuide.relatedName })
  if (story.path === '/insights/line-orders')
    links.push({ href: '/insights/order-inbox', label: '又收到採購單，怎麼避免重複出貨？' })
  for (const item of related ?? [])
    links.push({ href: item.path, label: column ? '試試案例　' + item.name : item.name })
  if (column) {
    links.push({ href: '/tools/website-checklist', label: '先做免費 8 項自查' })
    links.push({ href: insights.path, label: '更多知識專欄' })
  }
  return (
    <div className={guide.guide}>
      <PageHead
        path={story.path}
        title={brandify(story.headline)}
        lead={brandify(story.description)}
        actions={
          checklist ? (
            <>
              <CtaButton href="#example">{checklist.start} ↓</CtaButton>
              <a href="#contact">{checklist.contact} ↓</a>
            </>
          ) : (
            <>
              <CtaButton href="#contact">聊聊類似需求 ↓</CtaButton>
              <a href="#example">
                {story === website
                  ? '試算營運費 ↓'
                  : 'checks' in story
                    ? '做個自我檢查 ↓'
                    : '試試看 ↓'}
              </a>
              {story === website && <a href="#launch">上線檢查表 ↓</a>}
            </>
          )
        }
        aside={
          <TicketCard eyebrow={story.label} src={'/lazy-bean/' + story.pose + '.svg'}>
            <strong>{story.name}</strong>
          </TicketCard>
        }
      >
        {'intro' in story && typeof story.intro === 'string' && <p>{brandify(story.intro)}</p>}
        {checklist ? (
          <div className={checklistStyles.byline}>
            <span>
              懶豆筆記　／　
              <a href="/about">
                <BrandWord />
              </a>
            </span>
            <span>更新 {articleDates[story.path].modified}</span>
          </div>
        ) : (
          <>
            {articleDates[story.path] && (
              <p>
                發布 {articleDates[story.path].published}
                {articleDates[story.path].modified !== articleDates[story.path].published &&
                  `　更新 ${articleDates[story.path].modified}`}
              </p>
            )}
            <p>
              {column ? '懶豆筆記' : '我的專案手記'}　／　
              <a className={guide.more} href="/about">
                <BrandWord />
              </a>
            </p>
          </>
        )}
      </PageHead>
      <div data-reading="" className={styles.reading}>
        {checklist ? (
          <ArticleChecklist checklist={checklist}>
            {story === goLive && <ToolCrosslink current="goLive" />}
          </ArticleChecklist>
        ) : (
          <>
            {story.sections.map(([title, text]) => (
              <div key={title}>
                <h2>{brandify(title)}</h2>
                {text.split('\n').map((paragraph) => (
                  <p key={paragraph}>{brandify(paragraph)}</p>
                ))}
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
            {story === website && <LaunchChecklist />}
          </>
        )}
      </div>
      <div className={guide.split}>
        <SectionHead title="常見問題" />
        <div>
          {story.faqs.map(([q, a]) => (
            <FaqItem key={q} question={q}>
              <p>{brandify(a)}</p>
            </FaqItem>
          ))}
        </div>
      </div>
      {story.path.startsWith('/insights/') ? (
        <a className={styles.signature} href="/">
          <img src="/lazy-bean/wave.svg" width="112" height="112" loading="lazy" alt="" />
          <span>
            <strong>
              <BrandWord /> 懶豆
            </strong>
            幫用 AI 做網站的人修卡關
          </span>
        </a>
      ) : (
        <p>
          <a href="/">i-design 懶豆</a>，幫用 AI 做網站的人修卡關
        </p>
      )}
      <RelatedLinks title="延伸閱讀與相關服務" links={links} />
    </div>
  )
}
