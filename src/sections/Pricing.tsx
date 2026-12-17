import styles from './Editorial.module.css'
import { prices, faq } from '../content/pricing'
export default function Pricing() {
  return (
    <section id="price" className={styles.edit}>
      <small>04　 /　 PRICING & FAQ</small>
      <h2>
        談錢之前，
        <wbr />
        先交個朋友
      </h2>
      <div className={styles.prices}>
        <div className={styles.coupon}>
          <small>FIRST COFFEE　 /　 初次交流</small>
          <h3>
            NT$0 <em>一起試試看</em>
          </h3>
          <p>
            預算有限也沒關係，帶一件工作來聊聊，比如收到一長串客戶來信，該怎麼整理？我們可以用範例教你請
            AI 列出重點和待辦，讓你下次自己就會做
          </p>
          <p>分享經驗、推薦工具和初次示範都免費，聊完不用急著決定合作</p>
          <a href="#contact">一起聊聊　↗</a>
        </div>
        <div className={styles.bill}>
          <small>i-design ✳　/　SERVICE MENU</small>
          <h3>
            <a href="/pricing">想交給 i-design 動手做？</a>
          </h3>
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
          <p>以上為參考起價，確認範圍和報價後再開始</p>
        </div>
      </div>
      <div className={styles.questions}>
        <h3>
          <a href="/faq">你可能想問</a>
        </h3>
        <div>
          {faq.map(([question, answer]) => (
            <details key={question}>
              <summary>{question}</summary>
              {answer}
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}
