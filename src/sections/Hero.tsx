import { track } from '../app/analytics'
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
          網站卡住了？
          <br />
          {'工作'}
          <span>
            {'做不完？'}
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
          {'我是 Ian，幫你修好網站、接到詢問，'}
          <br className={'wide'} />
          {'也教你用 AI，讓每天重複的工作少一點。'}
        </p>
        {'\n'}
        <div className={'actions'}>
          <a
            className={'cta'}
            href={'#services'}
            onClick={() => {
              onReview()
              track('select_service_category', undefined, undefined, 'website')
            }}
          >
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
            {'我的網站有問題 '}
            <b>{'↓'}</b>
          </a>
          <a
            onClick={() => {
              onReview()
              track('select_service_category', undefined, undefined, 'automation')
            }}
            href={'#daily'}
          >
            {'我想讓工作更省力 ↓'}
          </a>
        </div>
        <aside>
          首次諮詢免費，不用準備規格書。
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
