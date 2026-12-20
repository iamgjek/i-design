import { primaryGuides } from './pages'
const cards = [
  [
    '01 / CHECKUP',
    '檢查收錄、表單、手機版、速度、安全、分析和帳號歸屬。你會拿到優先修正的三件事，費用可折抵後續修正。',
    '看健檢清單',
  ],
  [
    '02 / RESCUE',
    'Google 搜不到、收不到信、手機跑版或垃圾訊息太多？選最急的一項，約好怎麼驗收，修好再一起測。',
    '看單項救援',
  ],
]
export const services = primaryGuides.slice(0, 2).map(({ name: title, price, path }, i) => {
  const [label, description, action] = cards[i]
  return { title, price, path, label, description, action }
})
