import type { ReactNode } from 'react'

/** Brand name in the logo typeface (Space Grotesk 700, tight tracking). */
export function BrandWord() {
  return <span className="brand-word">i-design</span>
}

/**
 * Wrap every standalone i-design in a text string with the brand typeface.
 * 「i-design 懶豆」is one brand unit: keep it on one line so headings never
 * break between 懶 and 豆.
 */
export function brandify(text: string): ReactNode {
  const parts = text.split(/(i-design 懶豆|i-design(?!\.app))/)
  if (parts.length === 1) return text
  return parts.map((part, i) =>
    part === 'i-design 懶豆' ? (
      <span key={i} className="brand-phrase">
        <BrandWord /> 懶豆
      </span>
    ) : part === 'i-design' ? (
      <BrandWord key={i} />
    ) : (
      part
    ),
  )
}
