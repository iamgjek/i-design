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
]
export default function Services() {
  return (
    <section id="services" className={styles.edit}>
      <small>01　 /　 WEBSITE</small>
      <h2>
        客人按了送出，
        <wbr />
        你收到信了嗎？<span>✳</span>
      </h2>
      <p>
        你用 AI
        做好網站，剩下卡住的地方我來處理。先找出哪一步讓客人離開，再把最急的那一件修好，當場測給你看。
      </p>
      <div className={styles.offers}>
        {services.map(({ label, title, price, description, path, action }, i) => (
          <article key={label}>
            <div className={styles.poster}>{posters[i]}</div>
            <div className={styles.info}>
              <small>{label}</small>
              <h3>{title}</h3>
              <strong>{price}</strong>
              <p>{description}</p>
              <a href={path}>{action} →</a>
            </div>
          </article>
        ))}
      </div>
      <div className={styles.related}>
        <a href="/website-services">依網站問題找解法 →</a>
        <a href="/ai-website-checkup">看自查步驟 →</a>
        <a href="/website-care">看陪跑內容 →</a>

        <a href="/web-design">需要從零做網站？看企業網站怎麼規劃 →</a>
      </div>
    </section>
  )
}
