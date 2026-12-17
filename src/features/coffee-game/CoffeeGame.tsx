import { poses } from '../lazy-bean/poses'
import { finalScene } from './gameReducer'
import { useCoffeeGame } from './useCoffeeGame'
import { scenes } from './scenes'
import { Pictogram } from './Pictogram'

function Stamps({ earned }: { earned: number[] }) {
  return (
    <div className="stamps" aria-label="親手完成任務集章">
      {scenes.slice(0, finalScene).map(({ tab }, i) =>
        earned.includes(i) ? (
          <span key={tab} className="inked" aria-label={'第' + (i + 1) + '枚已取得'}>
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
        ? '三枚章集滿！今天換你準時下班。'
        : '親手' + progress + '　·　點選任一幕就能補章。'
    if (solved) return (manualWin ? progress + ' · ' : '') + current.result
    return wrong !== null ? '再試一次，這次我幫你看。' : ''
  }
  return (
    <section id="work" aria-labelledby="gameTitle">
      <div className="counter">
        <div>
          <small>01　/　懶豆的一天　·　THE COFFEE SHIFT</small>
          <h2 id="gameTitle">趁咖啡還沒涼</h2>
          <div className="set" data-scene={scene}>
            <div className="sun" />
            <img id="starBean" key={actor.pose} src={actor.image} alt={'懶豆・' + actor.pose} />
            <b id="quote">{quote}</b>
          </div>
          <div className="collect">
            <Stamps earned={earned} />
            <button id="resetGame" onClick={() => dispatch({ type: 'reset' })}>
              重新集章
            </button>
          </div>
        </div>
        <div className="board" ref={board} {...swipe}>
          <div className="chapters">
            {scenes.map(({ tab }, i) => (
              <button key={tab} aria-pressed={i === scene} onClick={() => go(i)}>
                {tab}
              </button>
            ))}
          </div>
          <div className="transport">
            <small id="clock">
              {current.time}　/　{auto ? '示範中' : last ? '終幕' : '親手集章'}
            </small>
            <button id="auto" onClick={() => dispatch({ type: 'toggle' })}>
              {auto ? '暫停演出' : '自動播放'}
            </button>
          </div>
          <h3 id="task">{current.title}</h3>
          <p id="hint">{current.hint}</p>
          <div id="play">
            {last ? (
              <a className="cta" href="#contact">
                聊聊你想省下的工作
              </a>
            ) : solved ? (
              current.tickets.map(([label, value]) => (
                <div className="ticket" key={label}>
                  {label}
                  <b>{value}</b>
                </div>
              ))
            ) : (
              current.answers.map((label, k) => (
                <button
                  key={label}
                  className={
                    'option' +
                    (wrong === k
                      ? ' miss'
                      : phase === 'highlight' && current.correct === k
                        ? ' picked'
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
          <div id="reply" role="status" className={solved ? 'good' : undefined}>
            {feedback()}
          </div>
          <div className="foot">
            <button id="prev" onClick={() => go(scene - 1)}>
              上一幕
            </button>
            <button
              id="take"
              hidden={!last && (!auto || solved)}
              onClick={() => go(last ? 0 : scene)}
            >
              {last ? '再玩一次' : '換我玩'}
            </button>
            <button id="next" onClick={() => go(scene + 1)}>
              {last ? '回到早晨' : '下一幕'}
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
