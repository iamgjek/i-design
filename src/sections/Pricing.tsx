import styles from './Editorial.module.css'
import { prices, faq } from '../content/pricing'
export default function Pricing({ estimate }: { estimate: React.ReactNode }) {
  return (
    <section id="price" className={styles.edit}>
      <small>07　 /　 PRICING & FAQ</small>
      <h2>
        談錢之前，
        <wbr />
        先交個朋友
      </h2>
      {estimate}
      <div className={styles.prices}>
        <div className={styles.coupon}>
          <small>FIRST COFFEE　 /　 初次交流</small>
          <h3>
            NT$0 <em>一起試試看</em>
          </h3>
          <p>網站有問題，帶上網址。想省下重複工作，帶一個去掉個資的範例。</p>
          <p>自查與初談免費。要我動手修，先約好怎麼測、交付哪些紀錄，以及後續支援多久。</p>
          <a href="#contact">填寫諮詢表單 ↓</a>
        </div>
        <div className={styles.bill}>
          <small>i-design ✳　/　SERVICE MENU</small>
          <h3>想交給 i-design 動手做？</h3>
          <table aria-label="服務參考起價">
            <tbody>
              {prices.map(([name, price]) => (
                <tr key={name}>
                  <td>{name}</td>
                  <td>{price}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p>以上為參考起價，確認範圍和報價後再開始。</p>
          <a className={styles.more} href="/pricing">
            比較費用與報價項目 →
          </a>
        </div>
      </div>
      <div className={styles.questions}>
        <h3>你可能想問</h3>
        <div>
          {faq.map(([question, answer]) => (
            <details key={question}>
              <summary>{question}</summary>
              {answer}
            </details>
          ))}
          <a className={styles.more} href="/faq">
            查看完整常見問題 →
          </a>
        </div>
      </div>
    </section>
  )
}
