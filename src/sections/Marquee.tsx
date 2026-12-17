const copy =
  'WEB DESIGN　 ✳　 網站設計　 ✳　 AUTOMATION　 ✳　 流程自動化　 ✳　 CUSTOM SOFTWARE　 ✳　 客製工具　 ✳　 '
export default function Marquee() {
  return (
    <div className="strip">
      <div>{copy}</div>
      <div aria-hidden="true">{copy}</div>
    </div>
  )
}
