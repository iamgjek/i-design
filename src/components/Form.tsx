import { useId } from 'react'
import type { KeyboardEvent, ReactNode } from 'react'
import styles from './Form.module.css'

export const emailField = {
  type: 'email',
  autoComplete: 'email',
  autoCapitalize: 'none',
  spellCheck: false,
  placeholder: 'you@example.com…',
} as const

// 接受未加協定的網址，維持文字欄位與網址鍵盤。
export const websiteField = {
  type: 'text',
  inputMode: 'url',
  autoComplete: 'url',
  autoCapitalize: 'none',
  spellCheck: false,
  placeholder: 'https://example.com…',
} as const

/** 單行欄位不以 Enter 送出，保留輸入法選字、多行換行與按鈕鍵盤操作。 */
export function preventImplicitSubmit(event: KeyboardEvent<HTMLFormElement>) {
  if (event.key !== 'Enter' || event.nativeEvent.isComposing) return
  if (event.target instanceof HTMLInputElement || event.target instanceof HTMLSelectElement) {
    event.preventDefault()
  }
}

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
  const id = useId()
  const joined = variant === 'joined'
  return (
    <div className={styles[variant]} role="radiogroup" aria-label={ariaLabel}>
      {options.map((option) => (
        <label
          key={option.value}
          className={
            joined
              ? styles.segment + (option.tone === 'alert' ? ' ' + styles.alert : '')
              : styles.pill
          }
        >
          <input
            type="radio"
            name={name ?? id}
            value={option.value}
            checked={value === option.value}
            onChange={() => onChange(option.value)}
          />
          {option.label}
        </label>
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
