const copy = 'AI 網站健檢　 ✳　 AI 網站救援　 ✳　 詢價不漏接　 ✳　 外部技術顧問陪跑　 ✳　 '
export default function Marquee() {
  return (
    <div className="strip">
      <div>{copy}</div>
      <div aria-hidden="true">{copy}</div>
    </div>
  )
}
