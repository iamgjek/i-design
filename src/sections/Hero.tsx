import { LazyBean } from '../features/lazy-bean/LazyBean'
export default function Hero({ onReview }: { onReview: () => void }) {
  return (
    <section className={'hero'}>
      {'\n'}
      <div className={'copy'}>
        <small>
          <i></i>
          {' 中小企業與工作室的外部技術顧問'}
        </small>
        {'\n'}
        <h1>
          {'有些事情'}
          <br />
          {'真的不用'}
          <span>
            {'這麼累'}
            <svg viewBox={'0 0 300 22'}>
              <path
                d={'M3 19Q100 -4 297 8Q198 7 96 20'}
                fill={'none'}
                stroke={'currentColor'}
                strokeWidth={'6'}
              ></path>
            </svg>
          </span>
        </h1>
        {'\n'}
        <p>
          {'我是 Ian，幫你做網站、開發訂單管理系統，'}
          <br className={'wide'} />
          {'也教你用 AI 整理報表、回覆客戶。'}
        </p>
        {'\n'}
        <div className={'actions'}>
          <a className={'cta'} href={'#daily'}>
            <svg viewBox={'0 0 26 26'}>
              <path
                d={
                  'M2 9H19V14Q19 21 11 21Q2 21 2 14ZM19 10Q29 9 21 16H19M1 24H22M7 6Q10 4 7 1M13 6Q16 4 13 1'
                }
                fill={'none'}
                stroke={'currentColor'}
                strokeWidth={'1.8'}
              ></path>
            </svg>
            {'找出能省力的工作 '}
            <b>{'↓'}</b>
          </a>
          <a onClick={onReview} href={'#contact'}>
            {'免費工作流程健檢 ↓'}
          </a>
        </div>
        <aside>
          不懂 AI 也沒關係，先聊聊你每天怎麼工作。
          <a href="#estimate">
            <u>試算專案費用 ↓</u>
          </a>
        </aside>
      </div>
      {'\n'}
      <LazyBean />
    </section>
  )
}
