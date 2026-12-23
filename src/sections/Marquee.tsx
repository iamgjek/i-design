const copy =
  '部署上線　 ✳︎　 網站搬家　 ✳︎　 資安防護　 ✳︎　 AI 網站卡關救援　 ✳︎　 免費網站自查　 ✳︎　 AI 與流程自動化　 ✳︎　 客製開發　 ✳︎　 外部技術顧問陪跑　 ✳︎　 '
export default function Marquee() {
  return (
    <div className="strip">
      <div>{copy}</div>
      <div aria-hidden="true">{copy}</div>
    </div>
  )
}
