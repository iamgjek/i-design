import { BrandWord } from '../components/layout/Brand'
import { useState } from 'react'
import { FormField, ResultBlock, ResultDetail, ResultLine, ResultNumber } from '../components/Form'
import css from './SiteBudget.module.css'

const features = [
  '接收表單與寄信',
  '會員登入',
  '查詢案件進度',
  '自行管理文章',
  '線上預約',
  '線上付款',
  'AI 客服',
] as const
type Feature = (typeof features)[number]
const presets: [string, Feature[]][] = [
  ['只展示服務', []],
  ['接收詢問', ['接收表單與寄信']],
  ['查詢進度', ['查詢案件進度']],
]
const defaults = {
  domain: ['網域年費', 600],
  hosting: ['主機月費', 0],
  api: ['後端月費', 0],
  db: ['資料庫月費', 500],
  other: ['其他服務月費', 0],
  traffic: ['每月傳輸量（GB）', 10],
  storage: ['儲存空間（GB）', 1],
  mail: ['每月寄信封數', 100],
  transferLimit: ['每月內含傳輸量（GB）', 100],
  storageLimit: ['內含空間（GB）', 5],
  mailLimit: ['每月內含封數', 1000],
  transferPrice: ['超額傳輸每 GB', 3],
  storagePrice: ['超額儲存每 GB', 2],
  mailPrice: ['超額每千封（按比例）', 30],
} as const
type Key = keyof typeof defaults
const money = (value: number) =>
  'NT$ ' + value.toLocaleString('en-US', { maximumFractionDigits: 2 })
export default function SiteBudget() {
  const [picked, setPicked] = useState<Feature[]>(presets[1][1])
  const [edits, setEdits] = useState<Partial<Record<Key, string>>>({})
  const has = (key: Feature) => picked.includes(key)
  const mail = has('接收表單與寄信')
  const database =
    has('會員登入') ||
    has('查詢案件進度') ||
    has('自行管理文章') ||
    has('線上預約') ||
    has('線上付款')
  const backend = picked.length > 0
  const active = (key: Key) =>
    !(
      (key.startsWith('mail') && !mail) ||
      (key === 'api' && !backend) ||
      (key === 'db' && !database)
    )
  const raw = (key: Key) => edits[key] ?? String(defaults[key][1])
  const value = (key: Key) => (active(key) ? Number(raw(key)) : 0)
  const invalid = (key: Key) =>
    active(key) &&
    (!/^\d+(\.\d{1,2})?$/.test(raw(key)) ||
      value(key) > 9999999 ||
      (['mail', 'mailLimit'].includes(key) && !Number.isInteger(value(key))))
  const valid = (Object.keys(defaults) as Key[]).every((k) => !invalid(k))
  const over = (used: Key, limit: Key, price: Key) =>
    Math.max(0, value(used) - value(limit)) * value(price)
  const usage =
    over('traffic', 'transferLimit', 'transferPrice') +
    over('storage', 'storageLimit', 'storagePrice') +
    over('mail', 'mailLimit', 'mailPrice') / 1000
  const monthly = value('hosting') + value('api') + value('db') + value('other') + usage
  const yearly = monthly * 12 + value('domain')
  function fields(keys: Key[]) {
    return (
      <div className={css.grid}>
        {keys.filter(active).map((k) => (
          <FormField key={k} label={defaults[k][0]}>
            <input
              type="text"
              inputMode="decimal"
              maxLength={10}
              value={raw(k)}
              aria-invalid={invalid(k)}
              onChange={(e) => setEdits({ ...edits, [k]: e.target.value })}
            />
          </FormField>
        ))}
      </div>
    )
  }
  return (
    <div className={css.tool}>
      <small>01　選一種情境，再加減功能</small>
      <h2>你希望客戶能做什麼？</h2>
      {presets.map(([label, items]) => (
        <button
          key={label}
          type="button"
          aria-pressed={picked.length === items.length && items.every(has)}
          onClick={() => setPicked(items)}
        >
          {label}
        </button>
      ))}
      <div className={css.options}>
        {features.map((item) => (
          <label key={item}>
            <input
              type="checkbox"
              checked={has(item)}
              onChange={() =>
                setPicked(has(item) ? picked.filter((i) => i !== item) : [...picked, item])
              }
            />
            {item}
          </label>
        ))}
      </div>
      <div role="status">
        <h3>
          {!backend
            ? '瀏覽器 → 靜態頁面'
            : database
              ? '前端 → 後端 API → ' + (has('查詢案件進度') ? '案件資料庫' : '資料庫')
              : '前端 → 後端 API'}
        </h3>
        {!backend && <p>介紹和作品可直接放在 Cloudflare Pages，用聯絡連結就能起步。</p>}
        {mail && (
          <p>
            <BrandWord /> 的表單由後端驗證，再透過 Resend 寄到信箱。單純寄信可以省下資料庫。
          </p>
        )}
        {database && (
          <p>
            自建時要保存紀錄並限制讀寫權限。若已有會員、預約或內容管理平台，可以沿用它的資料庫，避免重複計費。
          </p>
        )}
        {has('查詢案件進度') && <p>查進度需要驗證身分，後端每次都要核對案件歸屬。</p>}
        {has('線上預約') && <p>確認時段能否重複預約，並預留取消與改期流程。</p>}
        {has('線上付款') && <p>建議使用金流商託管的結帳頁，將預估交易手續費計入其他服務月費。</p>}
        {has('AI 客服') && <p>由後端保管模型金鑰。把預估模型用量費填入其他服務月費。</p>}
      </div>
      <hr />
      <small>02　營運費試算　/　新台幣</small>
      <h2>一年要準備多少錢？</h2>
      <p>
        以下是示例預算，請依實際方案修改。預填 0
        元表示假設已有額度可用，商用前請確認條款。使用平台子網域可把年費改成 0。
      </p>
      {fields(['domain', 'hosting', 'api', 'db', 'other'])}
      <h3>預估用量</h3>
      {fields(['traffic', 'storage', 'mail'])}
      <details>
        <summary>調整內含用量與超額單價</summary>
        {fields([
          'transferLimit',
          'transferPrice',
          'storageLimit',
          'storagePrice',
          'mailLimit',
          'mailPrice',
        ])}
      </details>
      <ResultBlock className={css.total}>
        <div aria-live="polite">
          {valid ? (
            <>
              <ResultLine>
                每年合計 <ResultNumber>{money(yearly)}</ResultNumber>
              </ResultLine>
              <ResultDetail>
                每月 {money(monthly)} × 12 ＋ 網域 {money(value('domain'))}
              </ResultDetail>
              <ResultDetail>月費已含超額用量 {money(usage)}</ResultDetail>
            </>
          ) : (
            '請檢查金額、用量和展開的單價設定。請填 0 到 9999999，最多 2 位小數，封數限整數'
          )}
        </div>
      </ResultBlock>
      <p>
        假設每月用量相同，僅計入上方金額。未含一次性建置、人工維護及稅金。切換情境會保留輸入，隱藏項目不計費。
      </p>
      <button
        type="button"
        onClick={() => {
          setEdits({})
          setPicked(presets[1][1])
        }}
      >
        還原示例
      </button>
    </div>
  )
}
