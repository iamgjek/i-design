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
          {'i-design 幫小公司和工作室設計網站、開發實用工具，'}
          <br className={'wide'} />
          {'也教你用 AI 把重複的工作交給電腦'}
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
            {'請我喝杯咖啡，我們聊聊 '}
            <b>{'↗'}</b>
          </a>
          <a href={'#work'}>{'看懶豆演一齣 ↓'}</a>
        </div>
        <aside>{'首次交流 0 元，線上也可以，咖啡各自準備就好'}</aside>
      </div>
      {'\n'}
      <LazyBean />
    </section>
  )
}
