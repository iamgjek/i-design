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
          {'你用 AI 做，'}
          <br />
          {'我幫你上線、'}
          <br />
          {'被找到、'}
          <span>
            {'收到詢問。'}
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
          {'我是 Ian。網站做好了，Google 卻搜不到？'}
          <br className={'wide'} />
          {'或是客人填了表單，你卻沒收到信？'}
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
            {'看看哪裡卡住了 '}
            <b>{'↓'}</b>
          </a>
          <a onClick={onReview} href={'#contact'}>
            {'免費諮詢 ↓'}
          </a>
        </div>
        <aside>
          帶個網址或截圖就能聊。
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
