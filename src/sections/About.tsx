import MotionToggle from '../components/MotionToggle'
import StepsList from '../components/Steps'
import styles from './Editorial.module.css'
export default function About() {
  return (
    <section id="about" className={styles.edit}>
      <small>03　 /　 BEHIND THE CUP</small>
      <div className={styles.story}>
        <div className={styles.badge}>
          <MotionToggle name="徽章旋轉" />
          <svg viewBox="0 0 340 340" aria-hidden="true">
            <defs>
              <path id="ring" d="M170 170m-135 0a135 135 0 1 1 270 0a135 135 0 1 1 -270 0"></path>
            </defs>
            <text
              fontSize="21"
              fontWeight="bold"
              letterSpacing="3"
              fontFamily="'Space Grotesk', Arial, sans-serif"
            >
              <textPath href="#ring" textLength="845">
                i-design ✳︎ GOOD IDEAS OVER COFFEE ✳︎ TAIWAN ✳︎{' '}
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
          <span className={styles.badgeTitle}>懶豆 Lazy Bean　／　首席偷懶官</span>
        </div>
        <div>
          <h2>
            「一直以來
            <br />
            {'　都這樣做啊」'}
          </h2>
          <h3>每次聽到這句話，我就不睏了</h3>
          <p>
            有家仲介公司幫客人辦投保，同一個名字要在好幾張表上重寫。我忍不住問：「寫一次，剩下的讓電腦填，行不行？」
          </p>
          <p>工作室主人把這個想法做成了系統。現在填一次、核對一次，整套表單就能一起匯出。</p>
          <p>我負責問「這一步能不能省？」他負責動手，還得確認省了這一步，事情照樣做得好。</p>
          <div className={styles.related}>
            <a href="/about">認識懶豆與工作室主人 →</a>
            <a href="/cases">看實作案例 →</a>
          </div>
        </div>
      </div>
      <h3>工作室主人的經歷</h3>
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
      <StepsList
        variant="inline"
        title="合作怎麼開始？"
        items={['聊聊困擾', '確認報價與時程', '試用與調整', '驗收與教學']}
      />
    </section>
  )
}
