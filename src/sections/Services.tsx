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
      <small>01　 /　 SERVICES</small>
      <h2>
        你卡在哪一步？<span>✳︎</span>
      </h2>{' '}
      <div className={styles.offers}>
        {services.map(({ label, title, price, description, path, action }, i) => (
          <article key={label}>
            <div className={styles.poster}>
              {i === 1 ? (
                <svg
                  viewBox="0 0 260 182"
                  aria-hidden="true"
                  stroke="var(--ink)"
                  strokeWidth="4"
                  strokeLinejoin="round"
                  fill="var(--cream)"
                >
                  <g transform="rotate(-7 130 91)">
                    <rect x="48" y="39" width="165" height="108" rx="12" />
                    <path d="m49 45 81 62 81-62M52 141l56-51m99 51-55-51" />
                    <circle cx="202" cy="47" r="30" fill="var(--honey)" />
                    <path d="m188 47 10 10 18-21" fill="none" />
                  </g>
                </svg>
              ) : (
                posters[i === 0 ? 0 : 1]
              )}
            </div>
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
      <div className={styles.serviceLinks}>
        <div>
          <h3>已有網站</h3>
          <div>
            <a href="/website-services">依網站問題找解法</a>
            <a href="/tools/website-checklist">開始 8 項自查</a>
            <a href="/website-deployment">部署上線</a>
            <a href="/website-migration">網站搬家</a>
            <a href="/website-security">資安防護</a>
            <a href="/website-care">看陪跑內容</a>
          </div>
        </div>
        <div>
          <h3>從零開始</h3>
          <div>
            <a href="/one-page-website">一頁式網站</a>
            <a href="/web-design">企業網站</a>
            <a href="/custom-development">產品原型與客製系統</a>
          </div>
        </div>
      </div>
    </section>
  )
}
