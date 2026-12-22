import { BrandWord } from '../components/layout/Brand'
import { track } from '../app/analytics'
import { LazyBean } from '../features/lazy-bean/LazyBean'
export default function Hero({ onReview }: { onReview: () => void }) {
  return (
    <section className={'hero'}>
      {'\n'}
      <div className={'copy'}>
        <small>
          <i></i>
          {' 我是懶豆，'}
          <BrandWord />
          {' 的首席偷懶官'}
        </small>
        {'\n'}
        <h1>
          網站做好了，
          <br />
          <span>
            接下來呢？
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
          上不了線、Google 搜不到，還是表單收不到信？
          <br className="wide" />
          你用 AI 做，我幫你上線、被找到、收到詢問。
        </p>{' '}
        <div className={'actions'}>
          <a
            className={'cta'}
            href={'#contact'}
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
            {'傳網址，免費確認能不能修 '}
            <b>{'↓'}</b>
          </a>
          <a href="/tools/website-checklist">先做免費八項自查 →</a>
        </div>
        <aside>初談免費 · 部署 NT$3,000 起 · 單項救援 NT$8,000 起</aside>
        <a
          className="workLink"
          href="#daily"
          onClick={() => {
            onReview()
            track('select_service_category', undefined, undefined, 'automation')
          }}
        >
          每天重複的工作太多？看流程自動化 ↓
        </a>
      </div>{' '}
      <LazyBean />
    </section>
  )
}
