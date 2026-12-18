import { LazyBean } from '../features/lazy-bean/LazyBean'
export default function Hero() {
  return (
    <section className={'hero'}>
      {'\n'}
      <div className={'copy'}>
        <small>
          <i></i>
          {' WEB DESIGN & AUTOMATION　 /　 TAIWAN'}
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
          {'幫小公司與工作室做能接到詢問的網站，'}
          <br className={'wide'} />
          {'也教你用 AI 整理訂單、少填幾次表。'}
        </p>
        {'\n'}
        <div className={'actions'}>
          <a className={'cta'} href={'#contact'}>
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
            {'免費聊聊你的需求 '}
            <b>{'↓'}</b>
          </a>
          <a href={'#estimate'}>{'先試算專案費用 ↓'}</a>
        </div>
        <aside>
          首次線上諮詢免費。
          <a href="#work">
            <u>玩懶豆的咖啡店小遊戲 ↓</u>
          </a>
        </aside>
      </div>
      {'\n'}
      <LazyBean />
    </section>
  )
}
