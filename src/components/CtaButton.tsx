import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react'
import css from './CtaButton.module.css'

type Props = {
  children: ReactNode
  variant?: 'default' | 'compact' | 'quiet'
  /** secondary：紙白底次要樣式，同屏已有主 CTA 時降級用，每屏只留一個橘色主 CTA */
  tone?: 'primary' | 'secondary'
  className?: string
} & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'className'> &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'className'>

/** 全站主 CTA：橘底膠囊、墨棕粗邊框、右下硬陰影，樣式只在 CtaButton.module.css 定義 */
export function CtaButton({
  children,
  variant = 'default',
  tone = 'primary',
  className,
  href,
  type,
  ...rest
}: Props) {
  const classes = [
    'cta',
    css.cta,
    variant !== 'default' ? css[variant] : '',
    tone === 'secondary' ? css.secondary : '',
    className,
  ]
    .filter(Boolean)
    .join(' ')
  if (href !== undefined) {
    return (
      <a className={classes} href={href} {...rest}>
        {children}
      </a>
    )
  }
  return (
    <button className={classes} type={type ?? 'button'} {...rest}>
      {children}
    </button>
  )
}
