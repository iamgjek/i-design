import { useState } from 'react'
import styles from './Story.module.css'

const pallets = [
  { name: 'B 零數板', stock: 20 },
  { name: 'C 零數板', stock: 80 },
  { name: 'A 整板', stock: 100 },
]
const capacity = pallets.reduce((sum, p) => sum + p.stock, 0)

export function WarehouseExample() {
  const [quantity, setQuantity] = useState('170')
  const count = Number(quantity)
  const valid = quantity !== '' && Number.isInteger(count) && count >= 0 && count <= capacity
  let demand = valid ? count : 0
  const rows = pallets.map(({ name, stock }) => {
    const take = Math.min(stock, demand)
    demand -= take
    return { name, stock, take, left: stock - take }
  })
  return (
    <>
      <small>出庫試算　/　先取數量較少的零數板</small>
      <h2>
        <label htmlFor="quantity">這次要出幾件？</label>
      </h2>
      <input
        className={styles.field}
        id="quantity"
        type="number"
        min="0"
        max={capacity}
        inputMode="numeric"
        value={quantity}
        aria-invalid={!valid}
        aria-describedby="allocation"
        onChange={(e) => setQuantity(e.target.value)}
      />
      <input
        aria-label="調整出貨件數"
        type="range"
        min="0"
        max={capacity}
        value={valid ? count : 0}
        onChange={(e) => setQuantity(e.target.value)}
      />
      <div role="status" id="allocation">
        {valid ? (
          <>
            <strong>
              出貨 {count} 件，剩下 {capacity - count} 件，占用{' '}
              {rows.filter((r) => r.left > 0).length} 個儲位
            </strong>
            <ul>
              {rows.map(({ name, stock, take, left }) => (
                <li key={name}>
                  <b>
                    {name} · {stock} 件
                  </b>
                  <br />
                  取出 {take} 件，剩 {left} 件
                  <div className={styles.track} aria-hidden="true">
                    <span style={{ width: take + '%' }} />
                    <span style={{ width: left + '%' }} />
                  </div>
                </li>
              ))}
            </ul>
            <small>黃色為取出量，米白為剩餘量。每格滿板 100 件。</small>
          </>
        ) : (
          '請輸入 0 到 ' + capacity + ' 之間的整數。'
        )}
      </div>
    </>
  )
}

const records = [
  { title: '展覽開幕，設計師受訪', year: 1986 },
  { title: '物流公司負責人出席說明會', year: 1972 },
  { title: '地方協會代表參與座談', year: null },
]

export function RiskExample() {
  const [year, setYear] = useState('1986')
  const matches = records.filter((r) => r.year === Number(year)).length
  return (
    <>
      <small>同名比對　/　虛構新聞與固定規則</small>
      <h2>哪一則提到的林小禾可能是客戶？</h2>
      <p>三則報導都出現同一個名字。修改客戶出生年，看看哪些報導需要再查。</p>
      <label htmlFor="birthYear">客戶出生年</label>
      <select
        id="birthYear"
        className={styles.field}
        value={year}
        onChange={(e) => setYear(e.target.value)}
      >
        {['1972', '1986', '1995'].map((y) => (
          <option key={y} value={y}>
            {y} 年
          </option>
        ))}
      </select>
      <div role="status">
        <strong>{matches} 筆年份相符，1 筆缺少年份</strong>
        <ul>
          {records.map(({ title, year: source }) => (
            <li key={title}>
              <b>{title}</b>
              <br />
              <small>
                {source === null
                  ? '報導未提供出生年，保留待查'
                  : source === Number(year)
                    ? source + ' 年相符，仍須核對身分'
                    : source + ' 年與客戶資料矛盾，暫時排除'}
              </small>
            </li>
          ))}
        </ul>
      </div>
    </>
  )
}
