import { BrandWord } from '../components/layout/Brand'
import FaqItem from './FaqItem'
import { SectionHead } from '../components/Section'
import styles from './Editorial.module.css'
import RateTable from './RateTable'
import { faq, timing } from '../content/pricing'
export default function Pricing({ estimate }: { estimate: React.ReactNode }) {
  return (
    <section id="price" className={styles.edit}>
      <small>04　 /　 PRICING</small>
      <h2>先看費用，再決定怎麼做</h2>
      <div className={styles.prices}>
        <div className={styles.coupon}>
          <small>FIRST COFFEE　 /　 初次交流</small>
          <h3>
            NT$0 <em>一起試試看</em>
          </h3>
          <p>網站有問題，帶上網址。想省下重複工作，帶一個去掉個資的範例。</p>
          <p>
            自查免費，首次諮詢 {timing.consult}免費。驗收後同一問題保固 {timing.warranty}。
          </p>
          <p>
            <strong>網站帳號由你掌握</strong>
            先用公開資訊判斷，確認合作再授予我必要權限。修改前先備份，驗收後你可以移除權限。
          </p>
          <a href="#contact">填寫諮詢表單 ↓</a>
        </div>
        <div className={styles.bill}>
          <small>
            <BrandWord /> ✳︎　/　SERVICE MENU
          </small>
          <h3>
            想交給 <BrandWord /> 動手做？
          </h3>
          <RateTable compact />
          <p>以上為參考起價，確認範圍和報價後再開始。</p>
          <a className={styles.more} href="/pricing">
            比較費用與報價項目 →
          </a>
        </div>
      </div>
      {estimate}
    </section>
  )
}
export function Questions() {
  return (
    <section className={styles.edit}>
      <small>08　 /　 FAQ</small>
      <div className={styles.questions}>
        <SectionHead title="你可能想問" variant="editorial" />
        <div>
          {faq.map(([question, answer]) => (
            <FaqItem key={question} question={question}>
              {answer}
            </FaqItem>
          ))}
          <a className={styles.more} href="/faq">
            查看完整常見問題 →
          </a>
        </div>
      </div>
    </section>
  )
}
