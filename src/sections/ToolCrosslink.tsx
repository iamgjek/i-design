import { toolCrosslinks, type ToolCrosslinkId } from '../content/hubs'
import css from './ToolCrosslink.module.css'

/** 三工具交叉導流（次要）：依分工定版列出另外兩個工具，不蓋各頁主 CTA。資料單一來源在 content/hubs。 */
export default function ToolCrosslink({ current }: { current: ToolCrosslinkId }) {
  return (
    <div className={css.crosslink}>
      <h3>下一步看你卡在哪</h3>
      <ul>
        {toolCrosslinks
          .filter((tool) => tool.id !== current)
          .map((tool) => (
            <li key={tool.id}>
              <span>{tool.situation}</span>
              <a href={tool.href}>{tool.label} →</a>
            </li>
          ))}
      </ul>
    </div>
  )
}
