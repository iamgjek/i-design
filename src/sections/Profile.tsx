import { BrandWord } from '../components/layout/Brand'
import { CtaButton } from '../components/CtaButton'
import { insurance } from '../content/insurance'
import PageHead, { CtaRow } from '../components/PageHead'
import TicketCard from '../components/Ticket'
import styles from './Guide.module.css'
import profile from './Profile.module.css'

export default function Profile({ headline }: { headline: string }) {
  return (
    <>
      <PageHead
        path="/about"
        titleId="ian"
        title={
          <>
            {headline}
            <br />
            <span className={profile.pun}>討厭的「厭」</span>
          </>
        }
        lead={
          <span className={profile.intro}>
            <BrandWord /> 是我經營的個人工作室。懶豆是品牌角色，從諮詢到交付都由我本人執行。
          </span>
        }
        aside={
          <TicketCard
            as="aside"
            ariaLabel="懶豆的悄悄話"
            eyebrow="LAZY BEAN　✳︎　懶豆偷偷說"
            src="/lazy-bean/coffee.svg"
            alt="懶豆端著咖啡"
          >
            <blockquote className={profile.quote}>
              「他說他很懶，但為了每天少做 5 分鐘的工作，他可以花 3 天寫程式。」
            </blockquote>
          </TicketCard>
        }
      >
        <CtaRow>
          <CtaButton href="#contact">聊聊你的網站 ↓</CtaButton>
          <a href="/cases">看實作案例 →</a>
        </CtaRow>
        <div className={profile.meta}>
          <span>全台遠端服務</span>
          <a href="/terms">服務條款</a>
          <a href="mailto:service@i-design.app">service@i-design.app</a>
        </div>
      </PageHead>
      <section className={styles.split}>
        <h2>做網站二十多年</h2>
        <div>
          <p>我從網路泡沫化之前就開始做網站了。Delta、矽品的第一代網站，都是我設計的。</p>
          <p>
            一路走過入口網站、Flash、手機版、響應式，到現在大家用 AI
            做網站。從血氣方剛的少年郎，變成沈穩內斂的中年男子，網站的坑，我大概都踩過一輪了。
          </p>
          <p>現在想把這些年累積的經驗，分享給正在卡關的你。</p>
        </div>
      </section>
      <section className={profile.approach}>
        <div className={profile.questions}>
          <div>
            <h2>「難道沒有更簡單的做法嗎？」</h2>
            <p>
              我討厭日復一日的重複工作，討厭繁瑣的流程，尤其討厭明明電腦就能做的事情，卻還要人來做。
            </p>
          </div>
          <ul className={profile.list}>
            <li>
              同一份資料，為什麼要填 <strong>3 次</strong>？
            </li>
            <li>
              改一個價格，為什麼要更新 <strong>5 個地方</strong>？
            </li>
            <li>
              每天花 <strong>2 個小時</strong>整理報表，就只為了讓主管看 <strong>5 分鐘</strong>？
            </li>
          </ul>
        </div>
        <div className={profile.roles}>
          <div>
            <small>✳︎　從設計師、前端工程師，到產品經理</small>
            <h2>我一直在找更簡單的做法</h2>
          </div>
          <div>
            <p>做設計時，我在想，怎麼讓人一看就懂。</p>
            <p>寫程式時，我在想，怎麼讓電腦多做一點。</p>
            <p>做產品時，我開始思考，這件事情真的有必要做嗎？</p>
            <p>後來 AI 出現了，我又多了一個偷懶的好幫手。</p>
          </div>
        </div>
      </section>
      <section className={styles.split} id="lazy-bean" aria-labelledby="bean-title">
        <div>
          <small>LAZY BEAN　／　首席偷懶官</small>
          <h2 id="bean-title">認識我的工作夥伴，懶豆</h2>
          <figure className={profile.partner}>
            <blockquote>「我很懶，但我對偷懶這件事很認真。」</blockquote>
            <img
              src="/lazy-bean/leave.svg"
              alt="準備下班的懶豆"
              loading="lazy"
              width="156"
              height="156"
            />
          </figure>
        </div>
        <div>
          <p>懶豆的咖啡杯造型，靈感來自 Buy Me a Coffee。至於祂愛吐槽的個性，嗯……這點隨我。</p>
          <p>祂最怕聽到的 3 個字是「再貼上」，最愛聽的 3 個字是「下班囉」。</p>
          <p>
            想像一下，下午 4 點半，快遞已經掃了 19 箱。你正拿著 2
            張清單，從第一筆訂單開始對。懶豆探頭看了一眼，問我：「少了一箱，為什麼要把另外 19
            箱也查一遍？」
          </p>
          <p>這就是我們的分工。懶豆負責問，我負責讓系統把單號對好，只提醒你去找漏掉的那一箱。</p>
          <p>
            <strong>省下來的時間，你想多陪客人聊兩句，或跟懶豆一起準時下班，都很好</strong>
          </p>
          <a className={styles.more} href="/#work">
            體驗懶豆的一天，找回漏掉的訂單 →
          </a>
        </div>
      </section>
      <div className={styles.split}>
        <h2>我怎麼找出可以省掉的步驟？</h2>
        <div>
          <p>
            做網站二十多年，我也做過十多年的產品管理，擔任過前端技術主管，參與電商、金融科技與企業軟體專案。碰到一個新問題，我習慣先請對方帶我走一遍最近處理的案子，尤其想看中途出了狀況，大家怎麼補救。
          </p>
          <p>
            以前做客服系統整合，我得把電話接通、掛斷、回電這些動作，對應到客服人員在畫面上看到的狀態。只記下「客戶要回電」還不夠，下一班同事也得看得出來，誰要在什麼時候打回去。
          </p>
          <a className={styles.more} href="/cases/ai-customer-service">
            看看客服交接怎麼做 →
          </a>
        </div>
      </div>
      <div className={styles.split}>
        <h2>有時候，你只需要少做一點</h2>
        <div>
          <p>
            你可能已經用 AI 做好網站，只差綁好網址、讓 Google
            讀到服務內容，或是確認每一封詢價信都寄得到。
          </p>
          <p>也可能只是改一張 Excel、調整一個流程，就能解決困擾你好幾年的問題。</p>
          <p>如果一行公式就能搞定，我也不想花 3 個月幫你開發一套系統。</p>
          <p>
            <strong>畢竟，我很懶</strong>
          </p>
          <a className={styles.more} href={insurance.path}>
            看我怎麼處理重複填表 →
          </a>
        </div>
      </div>
      <div className={styles.split}>
        <h2>
          所以，我成立了 <BrandWord />
        </h2>
        <div>
          <p>我想把這些年累積的設計、開發與產品經驗，拿來幫助那些每天忙得不可開交的人。</p>
          <p>
            讓老闆有時間想想生意，讓員工可以準時下班，也讓一個人創業的你，不必活得像一整間公司。
          </p>
          <p>
            <strong>工作可以認真，但有些事情，真的不用這麼累</strong>
          </p>
          <CtaRow>
            <CtaButton href="#contact">跟 Ian 聊聊 ↓</CtaButton>
            <a href="/faq">合作前常見問題 →</a>
          </CtaRow>
        </div>
      </div>
    </>
  )
}
