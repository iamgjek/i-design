import { useState } from 'react'
import styles from './TravelExamples.module.css'

const cups = [
  { color: '海藍', price: 1800, swatch: '#4878a0' },
  { color: '杏桃', price: 2100, swatch: '#ed9069' },
]
const steps = ['海外商品頁', '代購網站', '購物車', '付款確認', '完成']

export function CheckoutExample() {
  const [embedded, setEmbedded] = useState(true)
  const [step, setStep] = useState(0)
  const [mismatch, setMismatch] = useState(false)
  const [cup, setCup] = useState(cups[0])
  function restart(mode: boolean) {
    setMismatch(false)
    setEmbedded(mode)
    setStep(0)
  }
  return (
    <>
      <small>流程比較　/　模擬訂單，不會扣款</small>
      <h2>挑一只懶豆咖啡杯</h2>
      <div className={styles.modes} role="group" aria-label="結帳方式">
        <button type="button" aria-pressed={embedded} onClick={() => restart(true)}>
          嵌入式結帳
        </button>
        <button type="button" aria-pressed={!embedded} onClick={() => restart(false)}>
          跨站結帳
        </button>
      </div>
      <div className={styles.paper}>
        <div role="status">
          <b>
            第 {step + 1 - Number(embedded && step > 0)} 步　/　{steps[step]}
          </b>
          <div className={styles.product}>
            <svg viewBox="0 0 100 90" width="90" aria-hidden="true" fill={cup.swatch}>
              <path
                d="M70 26h8a15 15 0 0 1 0 30h-9"
                fill="none"
                stroke={cup.swatch}
                strokeWidth="8"
              />
              <path d="M8 16h65v39q0 20-20 20H28Q8 75 8 55Z" />
              <ellipse
                cx="40.5"
                cy="16"
                rx="30"
                ry="7"
                fill="#57331e"
                stroke={cup.swatch}
                strokeWidth="5"
              />
              <path
                d="M27 43q4 6 8 0m11 0q4 6 8 0M13 81h56"
                stroke="white"
                strokeWidth="3"
                strokeLinecap="round"
                fill="none"
              />
            </svg>
            <div>
              <b>{cup.color} · 350 ml</b>
              <br />¥{cup.price} × 1
            </div>
          </div>
          <p>
            {step === 0 &&
              (embedded
                ? '商品頁會把選好的款式帶進購物車。'
                : '這個範例只帶入商品連結，換站後要重選款式。')}
            {step === 1 &&
              (mismatch ? '款式不同，請再核對。' : '') +
                '原頁選的是' +
                cup.color +
                '。請在代購網站重新選擇同款。'}
            {step === 2 && '已加入購物車，商品小計 ¥' + cup.price + '（未含運費）。'}
            {step === 3 && '訂單已建立，付款結果待確認。請勿重複下單。'}
            {step === 4 &&
              '模擬付款成功。' + (embedded ? '這次省下了重新選款。' : '這次換站後多選了一次款式。')}
          </p>
        </div>
        {step === 0 && (
          <>
            <label htmlFor="cup">商品款式</label>
            <select
              id="cup"
              value={cup.color}
              onChange={(e) => setCup(cups[e.target.selectedIndex])}
            >
              {cups.map((c) => (
                <option key={c.color}>{c.color}</option>
              ))}
            </select>
          </>
        )}
        {step === 1 ? (
          <div>
            {cups.map((c) => (
              <button
                type="button"
                key={c.color}
                onClick={() => (c === cup ? setStep(2) : setMismatch(true))}
              >
                選擇{c.color}
              </button>
            ))}
          </div>
        ) : (
          <button
            type="button"
            onClick={() =>
              step === 4 ? restart(!embedded) : setStep(step === 0 && embedded ? 2 : step + 1)
            }
          >
            {step === 0
              ? embedded
                ? '直接加入購物車'
                : '前往代購網站'
              : step === 2
                ? '模擬下單'
                : step === 3
                  ? '查看付款結果'
                  : '換另一種方式試試'}
          </button>
        )}
      </div>
    </>
  )
}

const stops = [
  ['港邊燈塔', 'wave', '清晨第一班船靠岸，懶豆在堤防上數了七隻海鷗。'],
  ['老街咖啡', 'coffee', '巷尾的老屋飄出烘豆香。老闆說，靠窗那個位子看得到海。'],
  ['山頂郵局', 'cheer', '趕上最後一班收信，懶豆寄了一張明信片給明年的自己。'],
]
export function PassportExample() {
  const [visited, setVisited] = useState<string[]>([])
  const complete = visited.length === stops.length
  const last = stops.find(([name]) => name === visited.at(-1))
  return (
    <>
      <small>小島散步　/　虛構景點，不需登入</small>
      <h2>懶豆的旅行集章卡</h2>
      <p>點選想去的地方，每站可蓋一次章。重新整理後進度會清空。</p>
      <div className={styles.stamps}>
        {stops.map(([name, pose], i) => {
          const done = visited.includes(name)
          return (
            <button
              type="button"
              key={name}
              disabled={done}
              onClick={() => setVisited([...visited, name])}
            >
              <span>
                {done ? (
                  <img src={'/lazy-bean/' + pose + '.svg'} alt="" width="78" height="70" />
                ) : (
                  '0' + (i + 1)
                )}
              </span>
              {name}
              <em>{done ? '已蓋章' : '到訪蓋章'}</em>
            </button>
          )
        })}
      </div>
      <div role="status" className={styles.paper}>
        <b>
          已集 {visited.length} / {stops.length} 枚章
        </b>
        {last && <p>{last[2]}</p>}
        {complete && (
          <div className={styles.postcard}>
            <img src="/lazy-bean/cheer.svg" width="96" height="84" alt="" />
            <div>
              <b>小島全程紀念卡</b>
              <br />
              {visited.join(' → ')}
            </div>
          </div>
        )}
      </div>
      <button type="button" disabled={!visited.length} onClick={() => setVisited([])}>
        重新集章
      </button>
    </>
  )
}
