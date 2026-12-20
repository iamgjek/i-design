import styles from './CoffeeGame.module.css'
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
            ✳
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
        ? '三枚章集滿！找回漏信、確認收發、跟進報價。'
        : '親手' + progress + '　·　選還沒完成的關卡補章。'
    if (solved) return (manualWin ? progress + ' · ' : '') + current.result
    return wrong !== null ? current.miss + ' 再選一次。' : ''
  }
  return (
    <section id="work" aria-labelledby="gameTitle">
      <div className={styles.counter}>
        <div>
          <small>05　/　懶豆的一天　·　THE COFFEE SHIFT</small>
          <h2 id="gameTitle">差點漏掉的包場詢問</h2>
          <p className={styles.intro}>
            咖啡店店長懶豆剛沖好第一杯咖啡，電話就響了。「昨天的包場詢問，你們收到了嗎？」
          </p>
          <p className={styles.intro}>
            陪懶豆找回這封信，把報價交到阿晴手上。每關親手答對就能集一枚章。
          </p>
          <a className={styles.skip} href="/ai-website-rescue">
            直接看網站救援 →
          </a>
          <div className={styles.set} data-scene={scene}>
            <div className={styles.sun} />
            <img id="starBean" key={actor.pose} src={actor.image} alt={'懶豆・' + actor.pose} />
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
              {current.time}　/　{auto ? '示範中，不計章' : last ? '打烊' : '選答案集章'}
            </small>
            <button id="auto" onClick={() => dispatch({ type: 'toggle' })}>
              {auto ? '暫停示範' : '觀看示範'}
            </button>
          </div>
          <h3 id="task">{current.title}</h3>
          <p id="hint">{current.hint}</p>
          <div id="play">
            {last ? (
              <>
                <a className="cta" href="/ai-website-rescue">
                  收不到信，找 Ian 修 →
                </a>
                <a className={styles.follow} href="/inquiry-follow-up">
                  常忘了回，設定跟進提醒 →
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
