import styles from './Editorial.module.css'
import { services } from '../content/services'
const posters = [
  <svg
    aria-hidden="true"
    viewBox="0 0 260 182"
    stroke="#291d16"
    strokeWidth="4.5"
    fill="none"
    strokeLinejoin="round"
    strokeLinecap="round"
  >
    <path
      d="M18 48q15 0 15-19 0 19 15 19-15 0-15 18 0-18-15-18M219 130q11 0 11-14 0 14 11 14-11 0-11 14 0-14-11-14"
      fill="#291d16"
    ></path>
    <g transform="rotate(-9 130 85)">
      <rect x="49" y="26" width="164" height="118" rx="12" fill="#fff6e3"></rect>
      <path d="M50 52H212M63 39h1m11 0h1m11 0h1"></path>
      <circle cx="99" cy="92" r="25" fill="#ffbf51"></circle>
      <path d="M88 92q10 18 21 0M92 82v4m12-4v4M142 79h48m-48 17h28"></path>
      <path d="M151 105l58 29-26 5 10 24-15 6-11-24-16 18z" fill="#fb5a26"></path>
    </g>
  </svg>,
  <svg
    aria-hidden="true"
    viewBox="0 0 260 182"
    stroke="#291d16"
    strokeWidth="4.5"
    fill="none"
    strokeLinejoin="round"
    strokeLinecap="round"
  >
    <path
      d="M18 48q15 0 15-19 0 19 15 19-15 0-15 18 0-18-15-18M219 130q11 0 11-14 0 14 11 14-11 0-11 14 0-14-11-14"
      fill="#291d16"
    ></path>
    <g transform="rotate(9 130 85)">
      <path fill="#fff6e3" d="M61 55h135v95H61z"></path>
      <path fill="#ffbf51" d="M79 36h135v95H79z"></path>
      <path fill="#fff6e3" d="M47 19h135v95H47z"></path>
      <path d="M65 44h69M65 63h85M65 82h45"></path>
      <path fill="#fb5a26" d="M180 49L124 114H161L149 161L211 90H174Z"></path>
    </g>
  </svg>,
  <svg
    aria-hidden="true"
    viewBox="0 0 260 182"
    stroke="#291d16"
    strokeWidth="4.5"
    fill="none"
    strokeLinejoin="round"
    strokeLinecap="round"
  >
    <path
      d="M18 48q15 0 15-19 0 19 15 19-15 0-15 18 0-18-15-18M219 130q11 0 11-14 0 14 11 14-11 0-11 14 0-14-11-14"
      fill="#291d16"
    ></path>
    <g fill="#fff6e3" transform="rotate(-6 130 85)">
      <path d="M45 101l84-40 85 40v20l-85 43-84-43z"></path>
      <path fill="#fb5a26" d="M45 78l84-40 85 40v20l-85 43-84-43z"></path>
      <path d="M45 55l84-40 85 40v20l-85 43-84-43z"></path>
      <path d="M46 56l83 41 83-41m-83 41v20"></path>
      <path fill="#ffbf51" d="M92 55l37-18 38 18-38 19z"></path>
    </g>
  </svg>,
]
export default function Services() {
  return (
    <section id="services" className={styles.edit}>
      <small>02　 /　 WHAT WE DO</small>
      <h2>
        你想自己學，
        <wbr />
        還是交給我做？<span>✳</span>
      </h2>
      <p>
        想自己學，我可以拿日常工作示範 AI
        工具。想和團隊一起做，我可以當外部技術顧問，協助整理流程、挑工具。沒有工程師，也可以把規劃和開發交給我。
      </p>
      <div className={styles.offers}>
        {services.map(({ label, title, description, path, action }, i) => (
          <article key={label}>
            <div className={styles.poster}>{posters[i]}</div>
            <div className={styles.info}>
              <small>{label}</small>
              <h3>{title}</h3>
              <p>{description}</p>
              <a href={path}>{action} →</a>
            </div>
          </article>
        ))}
      </div>
      <div className={styles.related}>
        <a href="/one-page-website">只需要一頁式網站？ →</a>
        <a href="/technical-consulting">先找技術顧問討論 →</a>
      </div>
    </section>
  )
}
