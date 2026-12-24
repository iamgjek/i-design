import { groups, monthly, priceOf } from '../content/pricing'
import styles from './RateTable.module.css'
const featured = ['網站部署上線', 'AI 網站卡關救援', '詢價不漏接', 'AI 流程自動化', '外部技術顧問陪跑']
export default function RateTable({ compact = false }: { compact?: boolean }) {
  return (
    <div className={styles.rates}>
      {(compact
        ? [
            {
              title: '常見需求',
              rows: groups
                .flatMap((g) => g.rows.map((row) => row))
                .filter(([name]) => featured.includes(name))
                .sort(([a], [b]) => featured.indexOf(a) - featured.indexOf(b)),
            },
          ]
        : groups
      ).map(({ title, rows }) => (
        <table key={title}>
          <caption>{title}</caption>
          <tbody>
            {rows.map(([name, scope, url]) => (
              <tr key={name}>
                <td>
                  <a href={url}>{name}</a>
                  <span>{scope}</span>
                </td>
                <td>
                  {name === '外部技術顧問陪跑'
                    ? monthly
                    : name === '免費網站自查' || name === '免費工作流程評估'
                      ? 'NT$0'
                      : priceOf(name)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      ))}
    </div>
  )
}
