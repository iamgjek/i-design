import { questions, type CompanyPage } from '../content/company'
import { insurance } from '../content/insurance'
import { Directory } from './Guide'
import styles from './Guide.module.css'

function Cases() {
  return (
    <div className={styles.example}>
      <small>01　/　人力仲介　✳　文件自動化</small>
      <h2 className={styles.feature}>{insurance.name}</h2>
      <p>
        雇主姓名改了一個字，確認表和要保書就得跟著改。把兩張表共用的資料放在一起，承辦人只需要修改一次。
      </p>
      <p>
        你可以點一下按鈕，看看兩份表單如何同步更新，也說明 PDF 套版已做到哪裡，以及為什麼 OCR
        辨識原型還要保留人工複核。
      </p>
      <a className={styles.caseLink} href={insurance.path}>
        閱讀案例，試試看同步更新 ↗
      </a>
    </div>
  )
}

function Profile() {
  return (
    <>
      <div className={styles.example}>
        <small>✳　我會先問的一件事</small>
        <h2 className={styles.feature}>上一次，你是怎麼做完這件事的？</h2>
        <p>
          有人說想做一套管理系統，我會先請他帶我走一遍。假如麻煩只出在每天下班前，要把三張表的數字再抄一次，那我們就先試著省掉這一步。
        </p>
      </div>
      <div className={styles.split}>
        <h2>從畫面到流程</h2>
        <ol>
          <li>
            <h3>做設計，先看人怎麼用</h3>
            <p>
              我習慣先畫出操作畫面。像是填表時缺了一份文件，使用者要知道少了什麼、能不能稍後再補，以及剛才填的資料還在不在。
            </p>
          </li>
          <li>
            <h3>寫前端，把例外也想進去</h3>
            <p>
              我做過前端開發，也帶過前端團隊。規劃客服系統時，我會追問電話進來那一刻，客服需要先看到哪些資料，以及資料還沒載入時該怎麼接手。
            </p>
          </li>
          <li>
            <h3>做產品，決定先解決什麼</h3>
            <p>
              從電商、企業軟體到 AI
              應用，我常在使用者、業務和工程團隊之間確認需求。以文件自動化為例，先做好一次輸入、多處套用，就能讓大家試用，再決定哪些欄位值得加入辨識功能。
            </p>
            <a className={styles.more} href="/cases">
              看我怎麼處理重複填表 ↗
            </a>
          </li>
        </ol>
      </div>
    </>
  )
}

export default function Company({ page }: { page: CompanyPage }) {
  const groups = questions[page.path]
  return (
    <>
      <div className={styles.guide}>
        <div className={styles.cover}>
          <div>
            <div className={styles.crumb}>
              <a href="/">首頁</a>　/　{page.name}
            </div>
            <h1>{page.headline}</h1>
            <p>{page.description}</p>
            <div className={styles.actions}>
              <a href="#contact" className="cta">
                免費諮詢 ↘
              </a>
              {page.path === '/faq' ? (
                <a href="/pricing">服務費用 ↗</a>
              ) : (
                <a href="/faq">合作前常見問題 ↗</a>
              )}
            </div>
          </div>
          <div className={styles.ticket}>
            <small>I-DESIGN　✳　{page.label}</small>
            <img src={'/lazy-bean/' + page.pose + '.svg'} alt="" width="260" height="230" />
            <strong>{page.name}</strong>
          </div>
        </div>
        {page.path === '/cases' && <Cases />}
        {page.path === '/about' && <Profile />}
        {groups.map((group) => (
          <div className={styles.split} key={group.title}>
            <h2>{group.title}</h2>
            <div>
              {group.items.map(([q, a]) => (
                <details key={q}>
                  <summary>{q}</summary>
                  <p>{a}</p>
                </details>
              ))}
              <a className={styles.more} href={group.link}>
                {group.label} ↗
              </a>
            </div>
          </div>
        ))}
      </div>
      <Directory current={page.path} />
    </>
  )
}
