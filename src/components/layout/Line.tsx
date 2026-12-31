import { lineUrl } from '../../../shared/line.js'
export { lineUrl }
export function Line({
  children = '用 LINE 聊聊',
  onClick,
}: {
  children?: string
  onClick?: () => void
}) {
  return (
    <a
      className="lineLink"
      href={lineUrl}
      onClick={onClick}
      target="_blank"
      rel="noopener noreferrer"
    >
      {children} ↗
    </a>
  )
}
