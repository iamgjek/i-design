import { useState } from 'react'
import styles from './Story.module.css'

const shares = [
  { lot: '101 地號', owner: '持有人甲', area: 120, parts: 2 },
  { lot: '101 地號', owner: '持有人乙', area: 120, parts: 2 },
  { lot: '102 地號', owner: '持有人甲', area: 80, parts: 1 },
]

export function Land() {
  const [owner, setOwner] = useState(false)
  const [query, search] = useState('')
  const key = owner ? 'owner' : 'lot'
  const rows = shares.filter((r) => (r.owner + r.lot).includes(query.trim()))
  const total = (items: typeof shares) => items.reduce((n, r) => n + r.area / r.parts, 0)
  return (
    <>
      <small>虛構土地　/　持分換算</small>
      <h2>
        <label htmlFor="land">想找哪筆土地或哪位持有人？</label>
      </h2>
      <input
        className={styles.field}
        id="land"
        autoComplete="off"
        spellCheck={false}
        placeholder="例如 101 或甲…"
        value={query}
        onChange={(e) => search(e.target.value)}
      />
      <button type="button" onClick={() => setOwner(!owner)}>
        {owner ? '改按地號分組' : '改按持有人分組'}
      </button>
      <div role="status">
        <p>
          按{owner ? '持有人' : '地號'}分組，共 {rows.length} 筆持分，合計 {total(rows)} 平方公尺
        </p>
        {rows.length === 0 ? (
          <p>找不到符合的資料，試試 101、102、甲或乙。</p>
        ) : (
          <ul>
            {[...new Set(rows.map((r) => r[key]))].map((group) => {
              const items = rows.filter((r) => r[key] === group)
              return (
                <li key={group}>
                  <strong>
                    {group} · {total(items)} 平方公尺
                  </strong>
                  {items.map((r) => (
                    <div key={r.lot + r.owner}>
                      {owner ? r.lot : r.owner}　{r.area} × 1/{r.parts} = {r.area / r.parts}
                    </div>
                  ))}
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </>
  )
}
const accounts = [
  ['M01', 100, 200],
  ['M02', 200, 100],
] as const
export function Members() {
  const [stage, set] = useState(0)
  return (
    <>
      <small>虛構會員　/　移轉演練</small>
      <h2>移轉前後都是 300 點</h2>
      <div role="status">
        <p>
          {
            [
              '先看總額，兩邊相同。',
              '發現 2 筆差異，暫停切換系統。',
              '已按會員編號重新配對，2 筆餘額都相符。',
            ][stage]
          }
        </p>
        <ul>
          {accounts.map(([id, old, wrong]) => (
            <li key={id}>
              <strong>{id}</strong>　原有 {old} 點<br />
              移轉後 {stage === 2 ? old : wrong} 點{' '}
              {stage > 0 && (
                <small>{stage === 2 ? '相符' : wrong > old ? '多 100 點' : '少 100 點'}</small>
              )}
            </li>
          ))}
        </ul>
      </div>
      <button type="button" onClick={() => set((stage + 1) % 3)}>
        {['逐筆核對', '模擬重新配對', '再試一次'][stage]}
      </button>
    </>
  )
}
const sites = [
  { name: '測試站', host: 'test.example', hours: 1 },
  { name: '正式站', host: 'shop.example', hours: 6 },
]
export function Assistant() {
  const [host, choose] = useState('')
  const [done, confirm] = useState(false)
  const site = sites.find((s) => s.host === host)
  return (
    <>
      <small>固定對話　/　不連線、不修改網站</small>
      <h2>「把圖片快取改成一天」</h2>
      <label htmlFor="site-choice">助手詢問　要套用在哪個站點？</label>
      <select
        className={styles.field}
        id="site-choice"
        value={host}
        onChange={(e) => {
          choose(e.target.value)
          confirm(false)
        }}
      >
        <option value="">請選擇站點</option>
        {sites.map((s) => (
          <option key={s.host} value={s.host}>
            {s.name} · {s.host}
          </option>
        ))}
      </select>
      <div role="status">
        {site ? (
          <>
            <strong>
              {done ? '模擬確認完成' : '待確認的變更'} · {site.name}
            </strong>
            <ul>
              <li>{site.host}/images/*</li>
              <li>快取時間　{site.hours} 小時 → 24 小時</li>
            </ul>
            <small>其他路徑與站點維持原設定</small>
          </>
        ) : (
          '尚未選站，沒有待確認的變更'
        )}
      </div>
      {site && (
        <button
          type="button"
          onClick={() => {
            if (done) choose('')
            confirm(!done)
          }}
        >
          {done ? '重新模擬' : '模擬確認變更'}
        </button>
      )}
    </>
  )
}
