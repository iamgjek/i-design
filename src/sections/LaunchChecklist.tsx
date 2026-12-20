import { useEffect, useState } from 'react'
import css from './LaunchChecklist.module.css'

const stages = [
  {
    title: '網址與部署',
    tasks: [
      [
        'domain',
        '確認網域登記在自己能管理的帳號，記下續約日和費用。',
        'ICANN 查詢',
        'https://lookup.icann.org/',
      ],
      [
        'host',
        '確認部署方案允許網站的用途，記下免費額度和超額費率。',
        'Cloudflare Pages',
        'https://pages.cloudflare.com/',
        'Vercel 條款',
        'https://vercel.com/legal/terms',
      ],
      [
        'url',
        '分別輸入有、沒有 www 的網址，確認都能到同一個 HTTPS 首頁。',
        'SSL Labs',
        'https://www.ssllabs.com/ssltest/',
      ],
    ],
  },
  {
    title: '訪客體驗',
    tasks: [
      [
        'mobile',
        '用手機打開首頁和服務頁，確認字能讀完、按鈕點得到，畫面不會左右滑動。',
        'PageSpeed Insights',
        'https://pagespeed.web.dev/',
      ],
      [
        'contact',
        '走一次主要聯絡流程，確認收得到測試訊息，並試試填錯欄位能否修正。',
        'Resend 寄信額度',
        'https://resend.com/pricing',
      ],
      [
        'links',
        '點過選單和主要按鈕，並用不存在的網址確認能從錯誤頁回首頁。',
        'W3C 連結檢查',
        'https://validator.w3.org/checklink',
      ],
    ],
  },
  {
    title: '搜尋與數據',
    tasks: [
      [
        'index',
        '確認公開頁面允許索引，提交 Sitemap，再用網址檢查查看首頁狀態。',
        'Search Console',
        'https://search.google.com/search-console/',
        'Bing Webmaster',
        'https://www.bing.com/webmasters/',
      ],
      [
        'events',
        '若有安裝分析工具，確認一次成功詢問只計一次，送出失敗不算成功。',
        'Google Analytics',
        'https://analytics.google.com/',
      ],
      [
        'privacy',
        '檢查隱私說明是否符合實際收集內容。若有錄影，用假資料測試遮罩。',
        'Clarity 遮罩說明',
        'https://learn.microsoft.com/en-us/clarity/clarity-masking',
      ],
    ],
  },
  {
    title: '安全與維護',
    tasks: [
      [
        'access',
        '替網域、主機和原始碼管理帳號開啟多因素驗證，確認能安全取回帳號。',
        '帳號安全指南',
        'https://www.cisa.gov/secure-our-world/turn-mfa',
      ],
      [
        'api',
        '檢查公開程式碼沒有密鑰。若有表單，在後端驗證輸入並限制重複提交。',
        'OWASP 輸入驗證',
        'https://cheatsheetseries.owasp.org/cheatsheets/Input_Validation_Cheat_Sheet.html',
        'Workers 額度',
        'https://developers.cloudflare.com/workers/platform/pricing/',
      ],
      [
        'backup',
        '在測試環境還原上一版網站和必要資料，記下由誰負責復原。',
        'GitHub 備份指南',
        'https://docs.github.com/en/repositories/archiving-a-github-repository/backing-up-a-repository',
      ],
    ],
  },
] as const
const tasks = stages.flatMap((stage) => [...stage.tasks])
const key = 'i-design.launch.v1'
export default function LaunchChecklist() {
  const [done, setDone] = useState<string[]>([])
  const [local, setLocal] = useState(true)
  const [pending, setPending] = useState(false)
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(key) ?? '[]')
      if (Array.isArray(saved)) setDone(tasks.map(([id]) => id).filter((id) => saved.includes(id)))
    } catch {
      setLocal(false)
    }
  }, [])
  function update(next: string[]) {
    setPending(false)
    setDone(next)
    try {
      localStorage.setItem(key, JSON.stringify(next))
      setLocal(true)
    } catch {
      setLocal(false)
    }
  }
  return (
    <section className={css.panel} id="launch">
      <small>免費資源　/　上線前後</small>
      <h2>我的網站可以上線了嗎？</h2>
      <p>
        逐項實測後再勾選。下方提供免費工具、文件和方案說明，商用限制和額度以各平台為準。
        {local ? '勾選進度只存在這個瀏覽器。' : '目前無法儲存進度，重新整理後可能遺失。'}
      </p>
      <div className={css.meter}>
        <strong role="status">
          {done.length === tasks.length
            ? '已完成全部自查，記得安排下次複查。'
            : '已完成 ' + done.length + ' / ' + tasks.length + ' 項'}
        </strong>
        <progress aria-label="上線檢查進度" value={done.length} max={tasks.length} />
      </div>
      {stages.map(({ title, tasks: items }, index) => (
        <fieldset key={title}>
          <legend>
            0{index + 1}　{title}
          </legend>
          {items.map(([id, text, name, url, second, link]) => (
            <div key={id} className={css.row}>
              <label>
                <input
                  type="checkbox"
                  checked={done.includes(id)}
                  onChange={(e) =>
                    update(e.target.checked ? [...done, id] : done.filter((x) => x !== id))
                  }
                />
                <span>{text}</span>
              </label>
              <div>
                <a href={url} target="_blank" rel="noopener noreferrer">
                  {name} ↗
                </a>
                {second && (
                  <a href={link} target="_blank" rel="noopener noreferrer">
                    {second} ↗
                  </a>
                )}
              </div>
            </div>
          ))}
        </fieldset>
      ))}
      <footer>
        {pending ? (
          <>
            <button type="button" onClick={() => setPending(false)}>
              保留進度
            </button>
            <button type="button" onClick={() => update([])}>
              確認清除
            </button>
          </>
        ) : (
          <button type="button" disabled={!done.length} onClick={() => setPending(true)}>
            重設檢查表
          </button>
        )}
        <a href="/insights/website-brief">準備網站詢價資料 →</a>
      </footer>
    </section>
  )
}
