import MotionToggle from '../components/MotionToggle'
const services = [
  '部署上線',
  '網站搬家',
  '資安防護',
  'AI 網站卡關救援',
  '免費網站自查',
  'AI 流程自動化',
  '客製開發',
  '外部技術顧問陪跑',
]

export default function Marquee() {
  const items = services.map((service) => <span key={service}>{service}</span>)
  return (
    <div className="strip">
      <MotionToggle name="跑馬燈" />
      <div className="track">
        <div>{items}</div>
        <div aria-hidden="true">{items}</div>
      </div>
    </div>
  )
}
