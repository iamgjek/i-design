import { caseStudies } from '../../content/stories'
import { CtaButton } from '../../components/CtaButton'
import { timing } from '../../content/pricing'
import { Line } from '../../components/layout/Line'
import { useRef, useState } from 'react'
import { track } from '../../app/analytics'
import { FormField } from '../../components/Form'
import StepsList from '../../components/Steps'
import styles from './Contact.module.css'
import { limits, choices, workIssues, websiteIssues } from '../../../shared/contact.js'
import { useContactForm } from './useContactForm'
export default function Contact({ path, summary }: { path: string; summary: string }) {
  const rescue = [
    '/website-deployment',
    '/website-migration',
    '/website-security',
    '/ai-website-rescue',
    '/website-services',
    '/tools/website-checklist',
  ].includes(path)
  const work =
    [
      '/workflow-assessment',
      '/ai-automation',
      '/inquiry-follow-up',
      '/tools/automation-time-calculator',
    ].includes(path) || summary.startsWith('我想預約免費諮詢')
  const review = (path === '/' || work) && (!summary || summary.startsWith('我想預約免費諮詢'))
  const source = caseStudies.find((item) => item.path === path)
  const defaults: Record<string, string> = {
    '/website-deployment': '網站部署上線',
    '/website-security': '網站資安與防護',
    '/website-migration': '網站搬家與遷移',
    '/inquiry-follow-up': '詢價不漏接',
    '/cases/ai-website-inquiry': '表單收不到信',
    '/cases/insurance-automation': '重複填表',
    '/insights/form-spam': '網站資安與防護',
    '/tools/website-cost-calculator': '從零建站',
    '/cases/warehouse-automation': '整理訂單',
    '/cases/shopee2multi': '流程自動化',
    '/cases/ai-customer-service': '回覆客戶',
    '/insights/line-orders': '整理訂單',
    '/insights/daily-excel-report': '製作報表',
    '/insights/form-autofill': '重複填表',
    '/insights/ai-site-google': 'Google 搜不到',
    '/insights/google-indexing': 'Google 搜不到',
    '/insights/vibe-coding-form': '表單收不到信',
    '/custom-development': '客製管理系統',
    '/web-design': '從零建站',
    '/one-page-website': '從零建站',
  }
  const [line, setLine] = useState(false)
  const checklist = path === '/tools/website-checklist' && summary.startsWith('網站自查：')
  const initial =
    (!checklist && choices.issue.find((i) => summary.includes(i))) ||
    (/一頁式網站|企業形象網站|產品原型/.test(summary) ? '從零建站' : '') ||
    defaults[path] ||
    (work ? '流程自動化' : rescue ? 'AI 網站卡關救援' : '')
  const [selection, select] = useState<{ summary: string; issue: string } | null>(null)
  const issue = selection?.summary === summary ? selection.issue : initial
  const isWorkflow = workIssues.includes(issue)
  const started = useRef(false)
  const invalid = useRef(false)
  const {
    form,
    turnstile,
    pending,
    status,
    failed,
    fallback,
    length,
    setLength,
    setStatus,
    setFallback,
    submit,
    copy,
  } = useContactForm(path)
  return (
    <section id="contact">
      {path === '/' ? (
        <small className={styles.homeLabel}>09　 /　 COFFEE TIME</small>
      ) : (
        <small>COFFEE TIME</small>
      )}
      <h2>免費諮詢</h2>
      {review ? (
        <>
          {work ? (
            <p>說說平常怎麼做、一天幾次、用哪些工具。免費諮詢，可以先用去掉個資的範例討論。</p>
          ) : (
            <>
              <p>先聊 30 分鐘。帶上網址，說說哪一步不順，或是你想改善的工作流程。</p>
              <p>自查與諮詢免費，確認修復範圍、費用和驗收方式後再開始。</p>
            </>
          )}
          {summary && (
            <p>
              {summary}　
              {length ? '請核對下方需求，選定的問題與下方欄位會一併寄出' : '可用下方按鈕帶入需求'}
            </p>
          )}
        </>
      ) : checklist ? (
        <p>自查摘要會隨表單送出。還沒測代表尚待確認。</p>
      ) : summary ? (
        <>
          <p>{summary}</p>
          <p>
            {length
              ? '送出前請確認下方需求欄位，選定的問題與下方欄位會一併寄出'
              : '點選下方按鈕，將試算結果加入需求欄位'}
          </p>
        </>
      ) : rescue ? (
        <p>
          貼上公開網址，說說你在哪一步卡住、原本希望看到什麼結果。免費諮詢，先確認處理範圍和驗收方式。
        </p>
      ) : source ? (
        <p>正在看「{source.name}」。免費諮詢時，先說說目前怎麼做、哪一步最花時間就好。</p>
      ) : path === '/about' ? (
        <>
          <p>
            每天最不想重做的事是什麼？說來聽聽，搞不好我也討厭。
            <br />
            我陪你一起找出可以省下的步驟。
          </p>
        </>
      ) : (
        <p>有網站可以附上公開網址，說說你卡在哪一步。還在規劃也可以先聊。</p>
      )}
      {path === '/about' && (
        <p>
          我是{' '}
          <a className={styles.privacy} href="/about#ian">
            Ian
          </a>
          。從第一次回覆到報價、簽約，都由我親自跟你談。
        </p>
      )}
      <Line>用 LINE 免費諮詢 @421apuag</Line>
      <p>或填表留下 Email 或 LINE ID。請勿提供密碼、金鑰或客戶個資。</p>
      <div className={styles.layout}>
        <form
          data-clarity-mask="true"
          ref={form}
          id="letter"
          className={styles.form}
          method="post"
          onSubmit={submit}
          onKeyDown={(event) => {
            // Enter in a select/input must not submit early; only the submit button sends.
            const target = event.target as HTMLElement
            if (
              event.key === 'Enter' &&
              target.tagName !== 'TEXTAREA' &&
              target.tagName !== 'BUTTON'
            )
              event.preventDefault()
          }}
          onReset={() => {
            setLine(false)
            select(null)
            started.current = false
          }}
          aria-busy={pending}
          onInvalid={() => {
            if (invalid.current) return
            invalid.current = true
            track('form_error', 'invalid')
            queueMicrotask(() => {
              invalid.current = false
            })
          }}
          onInput={(event) => {
            if (event.target instanceof HTMLElement) event.target.removeAttribute('aria-invalid')
            if (!started.current) {
              started.current = true
              track('consultation_start')
            }
            setStatus('')
            setFallback('')
          }}
        >
          <FormField variant="contact" label="怎麼稱呼你？">
            <input
              name="nickname"
              autoComplete="name"
              maxLength={limits.nickname}
              placeholder="小林"
              required
              readOnly={pending}
            />
          </FormField>
          <FormField variant="contact" label="希望怎麼回覆？">
            <select
              disabled={pending}
              value={line ? 'line' : 'email'}
              onChange={(e) => setLine(e.target.value === 'line')}
            >
              <option value="email">Email</option>
              <option value="line">LINE ID</option>
            </select>
          </FormField>
          {line ? (
            <FormField variant="contact" label="LINE ID（請允許透過 ID 加入好友）">
              <input
                key="line"
                name="lineId"
                autoComplete="off"
                autoCapitalize="none"
                maxLength={limits.lineId}
                required
                readOnly={pending}
              />
            </FormField>
          ) : (
            <FormField variant="contact" label="回覆信箱">
              <input
                key="email"
                type="email"
                name="reply"
                autoComplete="email"
                maxLength={limits.reply}
                placeholder="hello@example.com"
                required
                readOnly={pending}
              />
            </FormField>
          )}
          <FormField variant="contact" label="你想解決什麼問題？">
            <select
              name="issue"
              value={issue}
              disabled={pending}
              onChange={(e) => select({ summary, issue: e.target.value })}
            >
              <option value="">選一項，或在下方直接描述</option>
              <optgroup label="網站">
                {websiteIssues.map((i) => (
                  <option key={i}>{i}</option>
                ))}
              </optgroup>
              <optgroup label="工作流程">
                {workIssues.map((i) => (
                  <option key={i}>{i}</option>
                ))}
              </optgroup>
              <option>其他需求</option>
            </select>
          </FormField>
          <FormField variant="contact" label="公開網址（選填，請移除問號後的參數）">
            <input
              type="text"
              autoComplete="url"
              autoCapitalize="none"
              spellCheck={false}
              inputMode="url"
              placeholder="例如 www.example.com"
              maxLength={limits.website}
              name="website"
              readOnly={pending}
            />
          </FormField>
          {isWorkflow ? (
            <FormField variant="contact" label="目前使用的工具（選填）">
              <select name="tool" disabled={pending}>
                <option value="">請選擇</option>
                {choices.tool.map((i) => (
                  <option key={i}>{i}</option>
                ))}
              </select>
            </FormField>
          ) : (
            <>
              <FormField variant="contact" label="使用裝置（選填）">
                <select name="device" disabled={pending}>
                  <option value="">請選擇</option>
                  {choices.device.map((i) => (
                    <option key={i}>{i}</option>
                  ))}
                </select>
              </FormField>
            </>
          )}
          {checklist && (
            <FormField variant="contact" label="自查摘要（隨表單送出）">
              <textarea name="checklist" value={summary} readOnly />
            </FormField>
          )}
          {!checklist && (source || summary) && !length && (
            <button
              type="button"
              className={styles.starter}
              disabled={pending}
              onClick={() => {
                const field = form.current?.querySelector<HTMLTextAreaElement>(
                  'textarea[name="message"]',
                )
                if (!field || field.value) return
                field.focus()
                field.setRangeText(
                  summary || '我想了解「' + source?.name + '」的做法。我們目前的流程是',
                  0,
                  0,
                  'end',
                )
                field.dispatchEvent(new Event('input', { bubbles: true }))
                setLength(field.value.length)
              }}
            >
              {review
                ? '帶入選好的工作困擾 ↓'
                : summary
                  ? '將試算結果加入需求 ↓'
                  : '用這個案例開頭，接著寫需求 ↓'}
            </button>
          )}
          <FormField
            variant="contact"
            label={
              <>
                補充說明（選填）
                <span className={styles.count}>
                  {length} / {limits.message}
                </span>
              </>
            }
          >
            <textarea
              name="message"
              maxLength={limits.message}
              readOnly={pending}
              onChange={(event) => setLength(event.target.value.length)}
              placeholder={
                isWorkflow
                  ? '每天要花 2 小時，把 LINE 訂單整理到 Excel'
                  : '我用 AI 做好網站，表單顯示成功，信箱卻沒收到信'
              }
            />
          </FormField>
          <p>
            請勿填寫密碼或付款資訊。
            <a className={styles.privacy} href="/privacy" target="_blank" rel="noopener">
              隱私權說明（另開視窗）
            </a>
          </p>
          {turnstile.enabled && <div ref={turnstile.container} />}
          <CtaButton type="submit" disabled={pending}>
            {pending ? '送出中…' : '送出諮詢'}
          </CtaButton>
          <div role="status" id="status">
            {status}
            {failed && (
              <button type="button" id="copy" onClick={copy} disabled={pending}>
                送出失敗？複製內容寄到 service@i-design.app
              </button>
            )}
          </div>
          <textarea
            hidden={!fallback}
            value={fallback}
            readOnly
            aria-label="手動複製信件"
            id="fallback"
            onFocus={(event) => event.target.select()}
          />
        </form>
        <aside className={styles.aside}>
          <div className={styles.card}>
            <h3>送出後，接下來怎麼做？</h3>
            <StepsList
              variant="plain"
              items={[
                '免費諮詢，先了解哪一步卡住了',
                '列出處理範圍、費用和驗收方式',
                '你同意後才開始，完成後一起測試',
              ]}
            />
            <p>帳號由你保管。免費諮詢只需要公開資訊，請別傳密碼或金鑰。</p>
          </div>
          <div className={styles.trust}>
            <img
              loading="lazy"
              decoding="async"
              src="/lazy-bean/think.svg"
              width="120"
              height="104"
              alt="懶豆"
            />
            <h3>先說清楚，再開始</h3>
            <ul>
              <li>
                初次回覆<strong>{timing.reply}</strong>
              </li>
              <li>
                免費諮詢<strong>{timing.consult}</strong>
              </li>
              <li>
                一般單項修復<strong>{timing.repair}</strong>
              </li>
              <li>
                同問題保固<strong>{timing.warranty}</strong>
              </li>
            </ul>
            <p>未達約定驗收標準，不收該項修復費，另約定的診斷費除外。</p>
            <p className={styles.contactLine}>
              也可以直接寄信 <a href="mailto:service@i-design.app">service@i-design.app</a> · LINE{' '}
              <a href="https://line.me/R/ti/p/@421apuag">@421apuag</a>
            </p>
          </div>
        </aside>
      </div>
    </section>
  )
}
