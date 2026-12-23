import { useState } from 'react'
import {
  portfolioCases,
  portfolioFilters,
  type PortfolioCase,
  type PortfolioCategory,
} from '../content/portfolio'
import FaqItem from './FaqItem'
import styles from './Portfolio.module.css'

function CaseVisual({ item, large }: { item: PortfolioCase; large?: boolean }) {
  if (item.image)
    return (
      <img
        className={styles.visual}
        src={item.image}
        alt={item.name}
        width="1600"
        height="1000"
        loading={large ? undefined : 'lazy'}
      />
    )
  // TODO: 原圖到位後改走 item.image，這裡的示意圖佔位即可移除
  return (
    <div className={styles.placeholder} role="img" aria-label={item.name + '（示意圖）'}>
      <span className={styles.sampleChip}>示意圖</span>
      <img src={'/lazy-bean/' + item.pose + '.svg'} alt="" width="180" height="180" />
      <strong>{item.name}</strong>
    </div>
  )
}

export function PortfolioList() {
  const [filter, setFilter] = useState<PortfolioCategory | 'all'>('all')
  const shown = portfolioCases.filter((c) => filter === 'all' || c.category === filter)
  return (
    <div className={styles.page}>
      <div className={styles.hero}>
        <div>
          <div className={styles.crumb}>
            <a href="/">首頁</a>
            <span aria-hidden="true">/</span>
            <span>作品集</span>
          </div>
          <p className={styles.eyebrow}>PORTFOLIO ✳︎ 作品集</p>
          <h1>做過的網站，修好的卡關</h1>
          <p className={styles.lead}>
            十年以上產品與網站專案，從官網改版、後台系統到品牌識別。每件都寫清楚問題、做了什麼與結果，不只是放圖。
          </p>
          <div className={styles.actions}>
            <a className="cta" href="#contact">
              免費諮詢 30 分鐘 ↓
            </a>
            <a href="/tools/website-checklist">先做免費自查 →</a>
          </div>
        </div>
        <img
          className={styles.mascot}
          src="/lazy-bean/cheer.svg"
          alt="懶豆吉祥物"
          width="300"
          height="300"
        />
      </div>

      <div className={styles.filters} role="group" aria-label="依類型篩選案例">
        {portfolioFilters.map((f) => (
          <button
            key={f.key}
            type="button"
            aria-pressed={filter === f.key}
            className={filter === f.key ? styles.filterActive : undefined}
            onClick={() => setFilter(f.key)}
          >
            {f.label}
          </button>
        ))}
      </div>

      <div className={styles.grid}>
        {shown.map((item) => (
          <article key={item.slug} className={styles.card}>
            <CaseVisual item={item} />
            <div className={styles.cardBody}>
              <p className={styles.tags}>
                <span>{item.industry}</span>
                <span>{item.tag}</span>
              </p>
              <h2>{item.name}</h2>
              <p>{item.problemLine}</p>
              <a href={item.path} aria-label={'看案例：' + item.name}>
                看案例 →
              </a>
            </div>
          </article>
        ))}
      </div>

      <div className={styles.notes}>
        <FaqItem question="案例圖片為什麼標示意圖？">
          <p>
            作品原圖還在整理中，先用示意圖佔位，案例的問題、做法與結果都已寫在內頁。原圖補上後會直接換掉，不影響閱讀。
          </p>
        </FaqItem>
        <FaqItem question="我的網站也有類似問題，可以找你嗎？">
          <p>
            可以先做免費自查，看看卡關在哪一步；或直接預約免費諮詢 30 分鐘，帶著你的網站網址來聊。
          </p>
        </FaqItem>
      </div>
    </div>
  )
}

export function PortfolioCasePage({ item }: { item: PortfolioCase }) {
  const index = portfolioCases.indexOf(item)
  const next = portfolioCases[(index + 1) % portfolioCases.length]
  return (
    <div className={styles.page}>
      <div className={styles.caseHero}>
        <div className={styles.crumb}>
          <a href="/">首頁</a>
          <span aria-hidden="true">/</span>
          <a href="/portfolio">作品集</a>
          <span aria-hidden="true">/</span>
          <span>{item.name}</span>
        </div>
        <p className={styles.tags}>
          <span>{item.industry}</span>
          <span>{item.tag}</span>
        </p>
        <h1>{item.name}</h1>
        <p className={styles.lead}>{item.problemLine}</p>
      </div>

      <CaseVisual item={item} large />

      <div className={styles.story}>
        <section>
          <p className={styles.eyebrow}>01　/　問題</p>
          <h2>卡在哪裡</h2>
          <p>{item.problem}</p>
        </section>
        <section>
          <p className={styles.eyebrow}>02　/　做了什麼</p>
          <h2>怎麼處理</h2>
          <p>{item.did}</p>
        </section>
        <section>
          <p className={styles.eyebrow}>03　/　結果</p>
          <h2>變成什麼樣子</h2>
          <p>{item.result}</p>
        </section>
      </div>

      <div className={styles.ctaBox}>
        <h2>你的網站也卡在類似的地方？</h2>
        <p>先做八項免費自查，或直接聊聊你的狀況。免費諮詢 30 分鐘，初次回覆 1 個工作天內。</p>
        <div className={styles.actions}>
          <a className="cta" href="#contact">
            免費諮詢 ↓
          </a>
          <a href={item.service.path}>{item.service.label} →</a>
          <a href="/tools/website-checklist">免費網站自查 →</a>
        </div>
      </div>

      <div className={styles.notes}>
        <FaqItem question="案例圖片為什麼標示意圖？">
          <p>作品原圖還在整理中，先用示意圖佔位；原圖補上後會直接換掉，內文不受影響。</p>
        </FaqItem>
      </div>

      <p className={styles.nextCase}>
        <a href="/portfolio">← 回作品集</a>
        <a href={next.path}>下一個案例：{next.name} →</a>
      </p>
    </div>
  )
}
