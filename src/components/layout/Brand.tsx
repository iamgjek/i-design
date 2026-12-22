import type { ReactNode } from 'react'

/** Brand name in the logo typeface (Space Grotesk 700, tight tracking). */
export function BrandWord() {
  return <span className="brand-word">i-design</span>
}

/** Wrap every standalone i-design in a text string with the brand typeface. */
export function brandify(text: string): ReactNode {
  const parts = text.split(/(i-design(?!\.app))/)
  if (parts.length === 1) return text
  return parts.map((part, i) => (part === 'i-design' ? <BrandWord key={i} /> : part))
}
