import type { ReactNode } from 'react'
import styles from './Form.module.css'

/** 表單欄位：label 15px/500 在上、輸入 48px 高圓角 12、淡邊框、focus 橘框。variant contact 為深底諮詢表單。 */
export function FormField({
  label,
  variant,
  className,
  children,
}: {
  label: ReactNode
  variant?: 'contact'
  className?: string
  children: ReactNode
}) {
  return (
    <label
      className={
        styles.field + (variant ? ' ' + styles[variant] : '') + (className ? ' ' + className : '')
      }
    >
      {label}
      {children}
    </label>
  )
}

export type SegmentOption<T extends string> = { value: T; label: ReactNode; tone?: 'alert' }

/**
 * Segmented 選項：選中墨棕底（tone alert 橘底）。
 * variant joined 為連體 pill（自查三態），pills 為分離 pill（試算選項，radio 保鍵盤焦點）。
 */
export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
  variant = 'joined',
  name,
}: {
  options: SegmentOption<T>[]
  value: T | null
  onChange: (value: T) => void
  ariaLabel: string
  variant?: 'joined' | 'pills'
  name?: string
}) {
  if (variant === 'pills')
    return (
      <div className={styles.pills} role="radiogroup" aria-label={ariaLabel}>
        {options.map((option) => (
          <label key={option.value} className={styles.pill}>
            <input
              type="radio"
              name={name}
              checked={value === option.value}
              onChange={() => onChange(option.value)}
            />
            {option.label}
          </label>
        ))}
      </div>
    )
  return (
    <div className={styles.joined} role="radiogroup" aria-label={ariaLabel}>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          role="radio"
          aria-checked={value === option.value}
          className={
            styles.segment +
            (value === option.value
              ? ' ' + styles.selected + (option.tone === 'alert' ? ' ' + styles.alert : '')
              : '')
          }
          onClick={() => onChange(option.value)}
        >
          {option.label}
        </button>
      ))}
    </div>
  )
}

/** 試算結果區：結果數字 40px 橘 Space Grotesk、明細分隔線、結論 17/500。 */
export function ResultBlock({
  children,
  className,
  live,
}: {
  children: ReactNode
  className?: string
  live?: boolean
}) {
  return (
    <div
      className={styles.result + (className ? ' ' + className : '')}
      {...(live ? { role: 'status' } : {})}
    >
      {children}
    </div>
  )
}

export function ResultLine({ children }: { children: ReactNode }) {
  return <p className={styles.resultLine}>{children}</p>
}

export function ResultNumber({ children }: { children: ReactNode }) {
  return <span className={styles.resultNumber}>{children}</span>
}

export function ResultDetail({ children }: { children: ReactNode }) {
  return <p className={styles.resultDetail}>{children}</p>
}

export function ResultRow({ label, value }: { label: ReactNode; value: ReactNode }) {
  return (
    <div className={styles.resultRow}>
      {label} <span>{value}</span>
    </div>
  )
}
