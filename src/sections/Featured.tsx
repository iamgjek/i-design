import { insurance } from '../content/insurance'
import { rescueCase } from '../content/rescue'
import { voice, caseStudies } from '../content/stories'
import css from './Featured.module.css'
const featured = [
  [rescueCase, '本站實作', '按了送出，詢價信去哪了？', '檢查收信流程', 'think'],
  [insurance, '文件自動化', '同一個姓名，為什麼要填 2 次？', '試填 2 份表單', 'coding'],

  [voice, 'AI 語音', '電話掛了，下一步誰接手？', '核對 AI 通話摘要', 'wave'],
] as const
export default function Featured() {
  return (
    <section className={css.featured} id="featured" aria-labelledby="featured-title">
      <div className={css.heading}>
        <div>
          <small>02　 /　 SELECTED CASES</small>
          <h2 id="featured-title">精選案例</h2>
        </div>
        <a href="/cases">看全部 {caseStudies.length} 個案例 →</a>
      </div>
      <div className={css.cards}>
        {featured.map(([item, label, title, action, pose]) => (
          <a key={item.path} href={item.path}>
            <small>{label}</small>
            <img
              loading="lazy"
              decoding="async"
              src={'/lazy-bean/' + pose + '.svg'}
              width="132"
              height="112"
              alt=""
            />
            <h3>{title}</h3>
            <strong>{action} →</strong>
          </a>
        ))}
      </div>
    </section>
  )
}
