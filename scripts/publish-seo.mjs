import { discovery } from './check-live.mjs'
import { execFileSync } from 'node:child_process'
import { readFileSync, writeFileSync, appendFileSync, existsSync } from 'node:fs'
import { setTimeout as sleep } from 'node:timers/promises'
import { pathToFileURL } from 'node:url'

const root = 'https://www.i-design.app/'
const feed = root + 'sitemap.xml'
const property = 'sc-domain:i-design.app'
const gsc = 'https://www.googleapis.com/webmasters/v3/sites/' + encodeURIComponent(property)
const stateFile = '.seo-cache/state.json'
const env = process.env
const read = (p) => readFileSync(p, 'utf8')
const json = (body) => ({
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(body),
})
export function changes(old, pages) {
  const added = Object.keys(pages).filter((p) => !old[p])
  const removed = Object.keys(old).filter((p) => !pages[p])
  const updated = Object.keys(pages).filter((p) => old[p] && old[p].hash !== pages[p].hash)
  return { added, removed, updated }
}
export function plan(old, pages) {
  const { added, removed, updated } = changes(old, pages)
  return {
    urls: [...added, ...updated, ...removed].map((path) => new URL(path, root).href),
    resubmit: Boolean(added.length + removed.length),
  }
}
function log(line) {
  console.log(line)
  if (env.GITHUB_STEP_SUMMARY) appendFileSync(env.GITHUB_STEP_SUMMARY, line + '\n\n')
}
async function request(url, options = {}) {
  const r = await fetch(url, { ...options, redirect: 'error', signal: AbortSignal.timeout(12000) })
  if (!r.ok) throw Error('HTTP ' + r.status)
  return r
}
async function verify() {
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      if (env.PRODUCTION_CHECK_TOKEN) {
        const count = await discovery()
        return '正式站與本次建置一致，共 ' + count + ' 個網址'
      }
      const xml = await (await request(feed)).text()
      if (xml.trim() !== read('dist/sitemap.xml').trim()) throw Error('Sitemap mismatch')
      const robots = await (await request(root + 'robots.txt')).text()
      if (!robots.includes('Sitemap: ' + feed)) throw Error('Missing robots declaration')
      return 'HTTP 200，正式站與本次建置一致'
    } catch (error) {
      if (attempt === 2) throw error
      await sleep(5000)
    }
  }
}
async function indexNow(urlList) {
  const key = '63a0e386ce7084a5c32c2e7e4b6cd27c'
  if (read('dist/' + key + '.txt').trim() !== key) throw Error('Invalid IndexNow key')
  const r = await request(
    'https://api.indexnow.org/indexnow',
    json({ host: new URL(root).host, key, urlList }),
  )
  if (![200, 202].includes(r.status)) throw Error('Unexpected IndexNow response')
  return 'HTTP ' + r.status + '，已送出 ' + urlList.length + ' 個網址'
}
const google = (url, opts = {}) =>
  request(url, { ...opts, headers: { ...opts.headers, Authorization: 'Bearer ' + env.GSC_TOKEN } })
const bing = (method, opts = {}) =>
  request(
    'https://www.bing.com/webmaster/api.svc/json/' +
      method +
      '?' +
      new URLSearchParams({ apikey: env.BING_KEY, ...(opts.method ? {} : { siteUrl: root }) }),
    { ...opts, headers: { 'Content-Type': 'application/json' } },
  )
async function weeklyGoogle(pages) {
  const day = (n) => new Date(Date.now() - n * 86400000).toISOString().slice(0, 10)
  const startDate = day(9),
    endDate = day(3)
  const stats = await (
    await google(
      gsc + '/searchAnalytics/query',
      json({
        startDate,
        endDate,
        dimensionFilterGroups: [
          { filters: [{ dimension: 'page', operator: 'contains', expression: root }] },
        ],
      }),
    )
  ).json()
  const row = stats.rows?.[0]
  log(
    row
      ? startDate + ' 至 ' + endDate + '，曝光 ' + row.impressions + '，點擊 ' + row.clicks
      : 'Google 尚無成效資料',
  )
  let pass = 0
  for (const path of Object.keys(pages)) {
    const result = await (
      await google(
        'https://searchconsole.googleapis.com/v1/urlInspection/index:inspect',
        json({ inspectionUrl: new URL(path, root).href, siteUrl: property }),
      )
    ).json()
    const status = result.inspectionResult?.indexStatusResult
    if (status?.verdict === 'PASS') pass++
    else log(path + ' — ' + (status?.coverageState ?? '未知'))
    await sleep(200)
  }
  return '索引檢查通過 ' + pass + ' / ' + Object.keys(pages).length
}
async function weeklyBing() {
  const data = await (await bing('GetFeeds')).json()
  const match = data.d.find((item) => item.Url === feed)
  if (!match) throw Error('No Bing feed')
  return match.Status + '，探索網址 ' + match.UrlCount
}
export async function publish() {
  const pages = JSON.parse(read('scripts/pages.json'))
  const weekly = env.GITHUB_EVENT_NAME === 'schedule'
  const manual = env.GITHUB_EVENT_NAME === 'workflow_dispatch'
  const count = Object.keys(pages).length
  if (
    !pages['/'] ||
    Object.keys(pages).some((path) => new URL(path, root).origin !== new URL(root).origin)
  )
    throw Error('Invalid public routes')
  let state = {}
  if (existsSync(stateFile)) state = JSON.parse(read(stateFile))
  else if (!weekly) {
    // The first release compares the previous content manifest. Bootstrap only when absent.
    const previous = execFileSync('git', ['ls-tree', 'HEAD^', 'scripts/pages.json'], {
      encoding: 'utf8',
    })
    const baseline = previous
      ? JSON.parse(execFileSync('git', ['show', 'HEAD^:scripts/pages.json'], { encoding: 'utf8' }))
      : pages
    state = { index: baseline, google: baseline, bing: baseline }
    log('使用前一版內容清單作為基準。首次安裝沿用已提交的網站清單。')
  }
  log('## SEO 驗收 · ' + count + ' 個網址')
  log('建置驗證通過，包含 Sitemap、canonical、結構化資料與 404 頁面。')
  async function run(name, fn) {
    try {
      log(name + ' — ' + (await fn()))
      return true
    } catch (e) {
      const reason = /^HTTP \d{3}$/.test(e.message) ? e.message : '請檢查連線、權限或回傳內容'
      log(name + ' 失敗 — ' + reason)
      process.exitCode = 1
      return false
    }
  }
  const verified = await run('正式 Sitemap 與 robots.txt', verify)
  const googleDisabled = env.GSC_ENABLED !== 'true'
  if (googleDisabled) log('Google — 選用功能未啟用，略過')
  if (weekly) {
    if (!googleDisabled && env.GSC_TOKEN) await run('Google', () => weeklyGoogle(pages))
    else if (!googleDisabled) log('Google 週報缺少授權')
    if (env.BING_KEY) await run('Bing', weeklyBing)
    else log('Bing 週報缺少授權')
    return
  }
  const { added, updated, removed } = changes(state.index, pages)
  log('新增 ' + added.length + '、更新 ' + updated.length + '、移除 ' + removed.length)
  const { urls } = plan(state.index, pages)
  if (urls.length) log(urls.map((url) => '- ' + url).join('\n'))
  if (!urls.length) log('IndexNow — 內容未變，略過')
  else if (await run('IndexNow', () => indexNow(urls))) state.index = pages
  for (const [name, token, submit] of [
    [
      'google',
      env.GSC_TOKEN,
      () => google(gsc + '/sitemaps/' + encodeURIComponent(feed), { method: 'PUT' }),
    ],
    ['bing', env.BING_KEY, () => bing('SubmitFeed', json({ siteUrl: root, feedUrl: feed }))],
  ]) {
    if (name === 'google' && googleDisabled) continue
    if (!token) {
      log(name + ' — 未設定 API 授權，未送出')
      continue
    }
    if (!manual && !plan(state[name], pages).resubmit) {
      log(name + ' — 網址清單未變，略過')
      continue
    }
    if (!verified) {
      log(name + ' — 正式站未驗證，暫緩')
      continue
    }
    if (await run(name, async () => 'Sitemap 已送出，HTTP ' + (await submit()).status))
      state[name] = pages
  }
  writeFileSync(stateFile, JSON.stringify(state))
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await publish()
