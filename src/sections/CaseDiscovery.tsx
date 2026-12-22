import { rescueCase } from '../content/rescue'
import { website } from '../content/website'
import { useState } from 'react'
import { insurance } from '../content/insurance'
import {
  caseStories,
  caseStudies,
  shop,
  checkout,
  tourism,
  warehouse,
  voice,
  risk,
  assistant,
  land,
  members,
} from '../content/stories'
import { ReadingList } from './Story'
import css from './CaseDiscovery.module.css'

const topics = [
  { name: '全部', items: caseStudies },
  { name: '網站與電商', items: [rescueCase, website, shop, checkout, tourism] },
  { name: '流程自動化', items: [insurance, warehouse] },
  { name: 'AI 應用', items: [voice, risk, assistant] },
  { name: '企業系統', items: [land, members] },
]
export function CaseFilter({ children }: { children: React.ReactNode }) {
  const [active, select] = useState(topics[0])
  const items: typeof caseStudies = active.items
  return (
    <div id="case-list">
      <h2>依需求找案例</h2>
      <div className={css.filters} role="group" aria-label="案例分類">
        {topics.map((t) => (
          <button key={t.name} type="button" aria-pressed={t === active} onClick={() => select(t)}>
            {t.name} · {t.items.length}
          </button>
        ))}
      </div>
      <p role="status">
        {active.name}，共 {items.length} 個案例
      </p>
      {items.includes(insurance) && children}
      <ReadingList items={caseStories.filter((s) => items.includes(s))} />
    </div>
  )
}
