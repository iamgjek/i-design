import styles from './CoffeeGame.module.css'
import { CtaButton } from '../../components/CtaButton'
import { poses } from '../lazy-bean/poses'
import { finalScene } from './gameReducer'
import { useCoffeeGame } from './useCoffeeGame'
import { scenes } from './scenes'
import { Pictogram } from './Pictogram'

function Stamps({ earned }: { earned: number[] }) {
  return (
    <div className={styles.stamps} aria-label="親手完成任務集章">
      {scenes.slice(0, finalScene).map(({ tab }, i) =>
        earned.includes(i) ? (
          <span
            key={tab}
            className={styles.inked}
            data-testid="inked"
            aria-label={'第' + (i + 1) + '枚已取得'}
          >
            ✳︎
          </span>
        ) : (
          <span key={tab}>{String(i + 1).padStart(2, '0')}</span>
        ),
      )}
    </div>
  )
}

export default function CoffeeGame() {
  const { state, go, dispatch, board, swipe } = useCoffeeGame()
  const { scene, auto, phase, earned, wrong, manualWin } = state
  const current = scenes[scene]
  const last = scene === finalScene
  const solved = phase === 'solved'
  const actor = poses[solved ? 5 : wrong !== null ? 6 : current.pose]
  const quote = solved ? current.win : wrong !== null ? current.miss : current.quote
  const progress = '集章 ' + earned.length + ' / ' + finalScene
  function feedback() {
    if (last)
      return earned.length === finalScene
        ? '三枚章集滿！找回漏單、避免重複出貨、通知客人'
        : '親手' + progress + '　·　選還沒完成的關卡補章'
    if (solved) return (manualWin ? progress + ' · ' : '') + current.result
    return wrong !== null ? current.miss + ' 再選一次' : ''
  }
  return (
    <section id="work" aria-labelledby="gameTitle">
      <div className={styles.counter}>
        <div>
          <small>07　 /　 懶豆的一天　·　電商出貨篇</small>
          <h2 id="gameTitle">已經付款了，怎麼還沒出貨？</h2>
          <p className={styles.intro}>
            網店店長懶豆今天有 20 筆訂單。客人阿晴買了 2 個保溫杯，錢扣了，倉庫卻找不到她的出貨單。
          </p>
          <p className={styles.intro}>
            跟著 A017 這筆訂單，從付款查到快遞收件。每關親手答對就能集一枚章。
          </p>
          <a className={styles.skip} href="/ai-website-rescue">
            直接看網站救援 →
          </a>
          <div className={styles.set} data-scene={scene}>
            <div className={styles.sun} />
            <img
              id="starBean"
              key={actor.pose}
              src={actor.image}
              width="1024"
              height="1024"
              alt={'懶豆・' + actor.pose}
            />
            <b id="quote">{quote}</b>
          </div>
          <div className={styles.collect}>
            <Stamps earned={earned} />
            <button id="resetGame" onClick={() => dispatch({ type: 'reset' })}>
              重新集章
            </button>
          </div>
        </div>
        <div className={styles.board} data-testid="board" ref={board} {...swipe}>
          <div className={styles.chapters}>
            {scenes.map(({ tab }, i) => (
              <button key={tab} aria-pressed={i === scene} onClick={() => go(i)}>
                {tab}
              </button>
            ))}
          </div>
          <div className={styles.transport}>
            <small id="clock">
              {current.time}　/　{auto ? '示範中，不計章' : last ? '收工' : '選答案集章'}
            </small>
            <button id="auto" onClick={() => dispatch({ type: 'toggle' })}>
              {auto ? '暫停示範' : '觀看示範'}
            </button>
          </div>
          <div className={styles.order} aria-label="模擬訂單狀態">
            <svg
              viewBox="0 0 52 52"
              width="46"
              height="46"
              aria-hidden="true"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinejoin="round"
            >
              <path fill="#ffbf51" d="M4 14 26 4l22 10v25L26 49 4 39Z" />
              <path fill="#ffdf9d" d="M4 14 26 4l22 10-22 10Z" />
              <path d="M4 14l22 10 22-10M26 24v25" />
              <path fill="#fff6e3" d="m12 10 6-3 22 11v10l-6 3V21Z" />
            </svg>
            <div>
              <strong>A017　保溫杯 × 2</strong>
              <div>{(solved ? current.after : current.status).join('　/　')}</div>
            </div>
          </div>
          <h3 id="task">{current.title}</h3>
          <p id="hint">{current.hint}</p>
          <div id="play">
            {last ? (
              <>
                <CtaButton href="/ai-website-rescue">
                  付款後漏單，看看怎麼修 →
                </CtaButton>
                <a className={styles.follow} href="/ai-automation">
                  每天手動對單，看看怎麼省 →
                </a>
              </>
            ) : solved ? (
              current.tickets.map(([label, value]) => (
                <div className={styles.ticket} data-testid="ticket" key={label}>
                  {label}
                  <b>{value}</b>
                </div>
              ))
            ) : (
              current.answers.map((label, k) => (
                <button
                  key={label}
                  data-testid="option"
                  aria-invalid={wrong === k}
                  className={
                    styles.option +
                    (wrong === k
                      ? ' ' + styles.miss
                      : phase === 'highlight' && current.correct === k
                        ? ' ' + styles.picked
                        : '')
                  }
                  onClick={() => dispatch({ type: 'answer', choice: k })}
                >
                  <Pictogram scene={scene} choice={k} />
                  <span>{label}</span>
                </button>
              ))
            )}
          </div>
          <div id="reply" role="status" className={solved ? styles.good : undefined}>
            {feedback()}
          </div>
          <div className={styles.foot}>
            <button id="prev" onClick={() => go(scene - 1)}>
              上一關
            </button>
            <button id="take" hidden={last || (!auto && !solved)} onClick={() => go(scene)}>
              {solved && manualWin ? '再答一次' : '自己答題'}
            </button>
            <button id="next" onClick={() => go(scene + 1)}>
              {last
                ? '回到第一關'
                : !solved
                  ? '跳過'
                  : scene === finalScene - 1
                    ? '看結果'
                    : '下一關'}
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
