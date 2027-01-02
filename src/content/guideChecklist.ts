export type GuideChecklist = {
  title: string
  start: string
  contact: string
  helpAction?: string
  finish: string
  help: string
  steps: {
    name: string
    title: string
    text: string
    pass: string
    tip?: string
    calculator?: boolean
    examples?: string[]
    jumps?: { label: string; target: string }[]
    link?: { href: string; label: string }
  }[]
}
