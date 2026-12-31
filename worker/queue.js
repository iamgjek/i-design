import { attachEvidence } from './evidence.js'
import { audit, checkLinks, publicPage } from './audit.js'
import { layout } from './browser.js'
import { deliver } from './checkup.js'
import { report } from './report.js'
import { readFailure, retryDelay, unavailable } from './read-failure.js'

// Run acquisition and mail delivery on separate ticks to keep each CPU budget independent.
// A crashed browser run keeps its reservation and is never launched twice.
const claim = `UPDATE checkup_jobs SET
 state=CASE WHEN state IN ('links','checking') THEN 'checking' WHEN state='queued' THEN 'reading' WHEN state='layout' THEN 'running' ELSE 'sending' END,
 started=CASE WHEN state='layout' THEN unixepoch() WHEN state='reading' THEN queued ELSE started END,
 browser_ms=CASE WHEN state='reading' THEN 0 ELSE browser_ms END,
 attempts=attempts+(state='layout'), sends=sends+(state IN ('ready','sending','running','reading')),
 available=unixepoch()+180
 WHERE token=(
 SELECT token FROM checkup_jobs
 WHERE state IN ('queued','reading','links','checking','layout','running','ready','sending') AND available<=unixepoch()
 AND (state!='layout' OR (
   NOT EXISTS (SELECT 1 FROM checkup_jobs WHERE started>unixepoch()-25 OR (state='running' AND available>unixepoch()))
   AND (SELECT coalesce(sum(browser_ms),0) FROM checkup_jobs WHERE state!='layout' AND started>unixepoch()-86400)+24000<=480000
 ))
 ORDER BY state='queued',queued,rowid LIMIT 1)
 RETURNING *, (SELECT page FROM checkup_requests WHERE token=checkup_jobs.token) AS page,
 (SELECT address FROM checkup_requests WHERE token=checkup_jobs.token) AS address,
 (SELECT paused FROM checkup_capacity) AS paused`

async function finish(db, token, state) {
  await db.batch([
    db.prepare('UPDATE checkup_jobs SET state=?,result=NULL WHERE token=?').bind(state, token),
    db.prepare('UPDATE checkup_requests SET address=NULL,page=NULL WHERE token=?').bind(token),
  ])
}
export async function processNext(env, inspect = audit, send = deliver) {
  const db = env.CHECKUP_DB
  if (
    !env.BROWSER ||
    !env.RESEND_API_KEY ||
    !env.RESEND_FROM_EMAIL ||
    env.CHECKUP_ENABLED === 'false' ||
    env.CONTACT_ENABLED !== 'true'
  )
    return
  const job = await db.prepare(claim).first()
  if (!job) return
  const events = []
  const start = Date.now()
  try {
    return await runStage(env, job, inspect, send, events)
  } finally {
    console.log('checkup_stage', job.state, Date.now() - start)
    if (events.length) {
      const data = JSON.stringify(events)
      console.log('checkup_reads', data)
      // Diagnostics must never trigger another read or delivery.
      try {
        await db
          .prepare('INSERT INTO checkup_reads(token,events) VALUES(?,?)')
          .bind(job.token, data)
          .run()
      } catch {
        console.error('checkup_reads_write_failed')
      }
    }
  }
}

async function runStage(env, job, inspect, send, events) {
  const db = env.CHECKUP_DB
  const { token } = job
  const record = job
  const page = publicPage(record?.page)
  if (!record?.address || !page) return finish(db, token, 'failed')
  if (job.state === 'sending') {
    // Legacy unreadable pages and interrupted reads have no report payload.
    let complete
    try {
      const result = JSON.parse(job.result)
      complete = !!result?.url
      const date = new Date(job.queued * 1000 + 28800000).toISOString().slice(0, 10)
      const message = complete
        ? report(result, date)
        : unavailable(date, result?.readFailure, result?.retries, page.hostname)
      if (complete) {
        try {
          attachEvidence(env, record.address, message, result, job.queued)
        } catch {
          console.error('checkup evidence unavailable')
        }
      }
      await send(env, record.address, token, message, complete)
    } catch {
      if (job.sends < 3) return
      console.error('checkup delivery failed')
      return finish(db, token, 'failed')
    }
    if (complete) console.log('checkup_report_sent')
    return finish(db, token, complete ? 'sent' : 'unavailable')
  }

  if (job.state === 'reading') {
    // Persist backoff on this job. Keep the original reservation and browser attempt count.
    const retries = JSON.parse(job.result)?.retries ?? 0
    let result, state
    let delay = 0
    try {
      result = await inspect(page, retries, events)
      state = result.targets?.length ? 'links' : 'layout'
    } catch (error) {
      const failure = readFailure(error)
      delay = retryDelay(failure, retries)
      console.log('checkup_read_failed', failure.code, retries, delay)
      state = delay ? 'queued' : 'ready'
      result = delay ? { retries: retries + 1 } : { readFailure: failure.code, retries }
    }
    // A terminal read failure never opened a browser. Release its reservation.
    await db
      .prepare(
        `UPDATE checkup_jobs SET state=?,result=?,available=unixepoch()+?,browser_ms=?,started=?
       WHERE token=? AND state='reading' AND available=?`,
      )
      .bind(
        state,
        JSON.stringify(result),
        delay,
        state === 'ready' ? 0 : job.browser_ms,
        state === 'ready' ? job.queued : null,
        token,
        job.available,
      )
      .run()
    return
  }
  const base = JSON.parse(job.result)
  if (job.state === 'checking') {
    base.links = await checkLinks(base, events)
    delete base.targets
    delete base.contactTarget
    await db
      .prepare(
        "UPDATE checkup_jobs SET state='layout',result=?,available=0 WHERE token=? AND state='checking'",
      )
      .bind(JSON.stringify(base), token)
      .run()
    return
  }
  const result = job.paused
    ? { daily: true }
    : await layout(env.BROWSER, base.url).catch(() => ({ ms: 24000 }))
  if (result.daily && !job.paused) {
    await db
      .prepare(
        'INSERT OR REPLACE INTO checkup_pause(id,until_time) VALUES(1,(unixepoch()/86400+1)*86400)',
      )
      .run()
  }
  if (result.busy) console.log('checkup_browser_busy', job.attempts)
  if (result.busy && job.attempts < 4 && result.delay <= 300) {
    await db
      .prepare("UPDATE checkup_jobs SET state='layout',available=unixepoch()+? WHERE token=?")
      .bind(result.delay, token)
      .run()
    return
  }
  const reason = result.daily ? 'quota' : result.busy ? 'busy' : 'browser'
  const devices =
    result.devices ?? [375, 1440].map((width) => ({ width, reason, stage: 'browser', ms: null }))
  console.log('checkup_devices', JSON.stringify(devices))
  if (result.views?.length === 2) console.log('checkup_completed')
  const saved = JSON.stringify({ ...base, views: result.views ?? [], devices })
  await db
    .prepare(
      "UPDATE checkup_jobs SET state='ready',result=?,browser_ms=?,available=0 WHERE token=? AND state='running'",
    )
    .bind(saved, result.daily || result.busy ? 0 : result.ms, token)
    .run()
}
