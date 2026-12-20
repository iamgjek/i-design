import styles from './Editorial.module.css'
export default function About() {
  return (
    <section id="about" className={styles.edit}>
      <small>03　 /　 BEHIND THE CUP</small>
      <div className={styles.story}>
        <div className={styles.badge}>
          <svg viewBox="0 0 340 340" aria-hidden="true">
            <defs>
              <path id="ring" d="M170 170m-135 0a135 135 0 1 1 270 0a135 135 0 1 1 -270 0"></path>
            </defs>
            <text fontSize="21" fontWeight="bold" letterSpacing="3">
              <textPath href="#ring" textLength="845">
                I-DESIGN ✳ GOOD IDEAS OVER COFFEE ✳ TAIWAN ✳{' '}
              </textPath>
            </text>
          </svg>
          <img
            loading="lazy"
            decoding="async"
            width="500"
            height="500"
            src="/lazy-bean/badge.svg"
            alt="懶豆 Lazy Bean"
          />
          <span className={styles.badgeTitle}>懶豆 Lazy Bean　／　首席偷懶研究員</span>
        </div>
        <div>
          <h2>
            「一直以來
            <br />
            {'　都這樣做啊」'}
          </h2>
          <h3>聽到這句話，我就好奇了</h3>
          <p>
            像是仲介公司免費幫忙辦投保，卻得有人逐張填寫、掃描、交件，才多接幾個案子，整個下午就沒了
          </p>
          <p>
            i-design
            你用 AI 做好網站，我就從客人搜尋、填表到你收到詢問，一步步找出問題。需要從零做網站、整理訂單或開發系統，我也能幫忙。
          </p>
          <div className={styles.related}>
            <a href="/about">認識 Ian →</a>
            <a href="/cases">看實作案例 →</a>
          </div>
        </div>
      </div>
      <ul className={styles.experience}>
        <li>
          <strong>10+ 年</strong>網站開發
        </li>
        <li>
          <strong>10+ 年</strong>產品管理
        </li>
        <li>
          <strong>跨職能</strong>設計、開發與產品規劃
        </li>
        <li>
          <strong>產業經驗</strong>電商、金融科技、企業軟體與 AI
        </li>
      </ul>
      <div className={styles.steps}>
        <b>合作怎麼開始？</b>
        <span>聊聊困擾</span>
        <span>確認報價與時程</span>
        <span>試用與調整</span>
        <span>驗收與教學</span>
      </div>
    </section>
  )
}
