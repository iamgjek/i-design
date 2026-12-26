import { Breadcrumb } from '../components/PageHead'
import { BrandWord, brandify } from '../components/layout/Brand'
import { serviceTerms } from '../content/pricing'
import styles from './Privacy.module.css'

const sections = [
  [
    '詢價時會收到哪些資料？',
    'i-design 在你送出表單時，會收到稱呼、回覆信箱或 LINE ID、訊息、選填的網址、需求類型、裝置或工具，以及送出表單的頁面名稱，用於回覆、了解需求與討論報價。你可以使用暱稱。若不提供必要欄位，表單無法送出，仍可直接來信。請不要提供證件、密碼或客戶機密。',
  ],
  [
    '誰會處理資料？',
    '若改用 LINE 聯絡，訊息由 LINE 處理，網站不會自動轉送表單內容。Cloudflare 提供網站與表單服務，並透過 Turnstile 分析 IP 位址、瀏覽器和裝置訊號，以防止自動化濫用。切換至備用環境時，Vercel 可能處理網頁與表單請求。Resend 負責寄信，i-design 透過電子信箱接收，再依你選的方式回覆。上述服務及郵件服務商可能在台灣以外的地區傳輸、處理或儲存資料。',
  ],
  [
    '詢價信會保存多久？',
    '詢價處理完畢後，i-design 會保留詢價信 6 個月，期滿後手動刪除。這項期限適用於 i-design 管理的詢價信箱。服務商的系統紀錄與備份依各自政策保存。',
  ],
  [
    '網站如何使用 Cookie？',
    '正式站使用 Google Analytics 4（GA4）了解瀏覽頁面、裝置、遊戲互動和諮詢流程。也使用 Microsoft Clarity 產生點擊熱圖及瀏覽工作階段回放，了解訪客如何捲動頁面與操作網站。諮詢表單已設定內容遮罩。若能辨識 AI 平台來源，網站會在這個分頁暫存平台名稱，並在分析事件中標記來源及諮詢入口。Google 和 Microsoft 可能使用 Cookie 和裝置識別碼，在境外處理分析資料。我的自訂分析事件不含表單中的稱呼、信箱、LINE ID、網址與留言。網站也會向 Google Fonts 請求字型。你可透過瀏覽器管理 Cookie 或封鎖分析工具，仍可使用諮詢表單。',
  ],
  [
    '如何管理自己的資料？',
    '如要查詢、閱覽、取得複本、補充或更正資料，或要求停止蒐集、處理、利用或刪除，請寄信給 i-design，註明原詢價日期與需求。我會在確認身分後回覆。',
  ],
]
export default function Privacy({ terms }: { terms: boolean }) {
  return (
    <div className={styles.policy}>
      <Breadcrumb path={terms ? '/terms' : '/privacy'} />
      <h1>{terms ? '服務條款' : '隱私權說明'}</h1>
      {terms ? (
        <p>
          <BrandWord />{' '}
          由個人工作室經營。以下說明合作前如何確認費用、驗收成果，以及遇到問題時如何處理。
        </p>
      ) : (
        <p>
          這裡說明你瀏覽 <BrandWord /> 或填寫免費諮詢表單時，哪些資料會被使用。
        </p>
      )}
      <p>
        <a href="/about#ian">
          <BrandWord /> 負責人
        </a>
        的聯絡信箱為 <a href="mailto:service@i-design.app">service@i-design.app</a>。
      </p>
      {(terms ? serviceTerms : sections).map(([q, a], index) => (
        <div key={q} className={styles.topic}>
          <h2>
            <span aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
            {q}
          </h2>
          <p>{brandify(a)}</p>
        </div>
      ))}
    </div>
  )
}
