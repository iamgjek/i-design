import { insurance } from '../content/insurance'
import { checkout, voice, caseStudies } from '../content/stories'
import css from './Featured.module.css'
const featured = [
  [insurance, '文件自動化', '同一個姓名，為什麼要填兩次？', '試填兩份表單', 'coding'],
  [checkout, '跨境電商', '換個網站，選好的款式還在嗎？', '比較兩種結帳方式', 'coffee'],
  [voice, 'AI 語音', '電話掛了，下一步誰接手？', '核對 AI 通話摘要', 'wave'],
] as const
export default function Featured() {
  return (
    <section className={css.featured} id="featured" aria-labelledby="featured-title">
      <div className={css.heading}>
        <h2 id="featured-title">精選案例</h2>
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
