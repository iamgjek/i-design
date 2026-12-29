// Shared with the isolated browser fixtures. This code never opens a menu or clicks a link.
export const inspectView = `()=>{
      const anchors=[...new Set(Array.from(document.links).slice(0,300)
        .filter(a=>a.origin===location.origin && a.pathname===location.pathname && !a.search && a.hash && a.hash.length<=100)
        .map(a=>a.hash))].slice(0,10).map(h=>[h,!!document.getElementById(h.slice(1))])
      let cta=null, menu=false, below=false
      const visible=(el,r)=>r.width>0 && r.height>0 && el.checkVisibility({opacityProperty:true,visibilityProperty:true})
      const inside=r=>r.top>=0 && r.bottom<=innerHeight && r.left>=0 && r.right<=innerWidth
      const toggles=Array.from(document.querySelectorAll('button[aria-expanded="false"],[role="button"][aria-expanded="false"]')).slice(0,60).filter(t=>{
        const r=t.getBoundingClientRect()
        return visible(t,r) && inside(r) && !t.matches(':disabled,[aria-disabled="true"]')
      })
      for(const a of Array.from(document.querySelectorAll('a[href],button')).slice(0,300)){
        const label=(a.innerText?.trim()||a.getAttribute('aria-label')||'').slice(0,48)
        if(!/諮詢|談談|聯絡|聯繫|詢問|洽詢|預約|contact|quote/i.test(label) && !/^\\/contact(?:me|-us)?\\/?$/i.test(a.pathname||'')) continue
        const r=a.getBoundingClientRect()
        if(!visible(a,r) || !inside(r)){
          if(visible(a,r) && r.bottom>innerHeight && r.left>=0 && r.right<=innerWidth) {
            below=true
            continue
          }
          if(a.matches('a[href]') && /^https?:$/.test(a.protocol) && toggles.some(t=>{
            const id=t.getAttribute('aria-controls')
            if(id) return document.getElementById(id)?.contains(a)
            const header=t.closest('header,[role="banner"],[class*="mobile-header"]')
            return header && header.contains(a) && a.closest('nav,[role="navigation"],[role="menu"]') &&
              /menu|選單/i.test(t.className+' '+t.getAttribute('aria-label')+' '+t.innerText)
          })) menu=true
          continue
        }
        cta={label:label||'聯絡',disabled:a.matches(':disabled,[aria-disabled="true"]'),width:Math.round(r.width),height:Math.round(r.height),clear:a.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2))}
        break
      }
      const form=Array.from(document.forms).find(f=>!f.matches('[role=search]') && !f.querySelector('input[type=password],input[type=search]') &&
        (f.querySelector('textarea,input[type=tel],input[type=email]') && /聯絡|詢問|諮詢|預約|洽詢|留言|contact|message|quote|inquiry/i.test(f.id+' '+f.innerText+' '+f.name) ||
         f.querySelector('textarea') && f.querySelector('input[type=email],input[type=tel]')))
      const button=form?.querySelector('button:not([type]),button[type=submit],input[type=submit]')
      const inquiry=form?{button:!!button,disabled:!!button?.matches(':disabled,[aria-disabled=true]'),required:!!form.querySelector(':required,[aria-required=true]')}:null
      const emailLinks=Array.from(document.querySelectorAll('a[href^="mailto:"]'))
      const lineLinks=Array.from(document.querySelectorAll('a[href^="https://line.me/"],a[href^="https://lin.ee/"]'))
      return {inquiry,h1:!!document.querySelector('h1')?.innerText.trim(),noindex:Array.from(document.querySelectorAll('meta[name]')).some(m=>/^(robots|googlebot)$/i.test(m.name)&&/(^|[, ])(none|noindex)([, ]|$)/i.test(m.content)),
        invalidEmail:emailLinks.some(a=>!/^mailto:[^@ ?]+@[^@ ?]+[.][^@ ?]+$/i.test(a.href.split('?')[0])),
        invalidLine:lineLinks.some(a=>a.pathname==='/'),width:innerWidth,scroll:document.documentElement.scrollWidth,anchors,cta,placement:cta?"first":menu?"menu":below?"below":"unknown",
        forms:document.forms.length,email:!!document.querySelector('a[href^="mailto:"]'),
        phone:!!document.querySelector('a[href^="tel:"]'),line:!!document.querySelector('a[href^="https://line.me/"],a[href^="https://lin.ee/"]'),
        images:Array.from(document.images).filter(i=>i.complete&&i.currentSrc&&!i.naturalWidth).length}
    }`

// The only interpolated value is a JSON string, never executable page content.
const script = `async ({page}) => {
  const target = new URL(__PAGE__)
  const views = []
  let requests=0
  await page.route('**/*', route => {
    const request=route.request(), u=new URL(request.url())
    if(++requests>220 || ['media','websocket'].includes(request.resourceType()) || !['GET','HEAD'].includes(request.method()) || !['http:','https:'].includes(u.protocol)
      || u.port || u.username || u.password || !/^[a-z0-9.-]+[.][a-z]{2,63}$/i.test(u.hostname)
      || /[.](local|localhost|internal|home|test|invalid|onion|arpa)$/i.test(u.hostname)
      || (request.isNavigationRequest() && u.origin!==target.origin)) return route.abort()
    return route.continue()
  })
  const deadline=Date.now()+15500
  let loaded=false
  for (const width of [375,1440]) {
    const start=Date.now()
    let stage="viewport", timer
    const measure=async()=>{
      // Cancel a stalled first navigation before Chromium tries to resize it.
      if(width===1440 && !loaded) await page.goto('about:blank',{waitUntil:'commit',timeout:800})
      await page.setViewportSize({width,height:820})
      if(!loaded){
        stage="navigation"
        const timeout=Math.min(10000, deadline-Date.now()-1400)
        if(timeout<=0) return {width,reason:"budget"}
        const res=await page.goto(target.href,{waitUntil:"domcontentloaded",timeout})
        if(!res?.ok() || new URL(page.url()).origin!==target.origin) return {width,reason:"navigation"}
        loaded=true
      }
      stage="settle"
      await page.waitForTimeout(1100)
      if(new URL(page.url()).origin!==target.origin) return {width,reason:"navigation"}
      stage="measure"
      const view=await page.evaluate(${inspectView})
      return view.width===width && new URL(page.url()).origin===target.origin ? view : {width,reason:"browser"}
    }
    let outcome
    try {
      const remaining=deadline-start
      outcome=remaining<=0 ? {width,reason:"budget"} : await Promise.race([
        measure(),
        new Promise(resolve=>{timer=setTimeout(()=>resolve({width,reason:"budget"}),remaining)})
      ])
    } catch(error) {
      const timedOut=stage==="navigation" && (error.name==="TimeoutError" || /timeout/i.test(error.message))
      outcome={width,reason:timedOut?"timeout":"browser"}
    } finally {
      clearTimeout(timer)
    }
    views.push({...outcome,stage,ms:Date.now()-start})
  }
  return views
}`

export async function layout(browser, url) {
  const start = Date.now()
  const response = await browser.script(
    script.replace('__PAGE__', () => JSON.stringify(url)),
    {
      library: 'playwright',
      timeout: 18000,
      keepAlive: 10000,
    },
  )
  const id = response.headers.get('cf-browser-session-id')
  const used = Number(response.headers.get('X-Browser-Ms-Used'))
  let closed = false
  if (id) {
    try {
      await browser.closeSession(id)
      closed = true
    } catch {
      console.log('checkup_browser_close_failed')
    }
  }
  const data = await response.json().catch(() => null)
  if (response.status === 429 && !id && !used) {
    if (
      /browser time limit exceeded for today|daily (?:browser )?(?:quota|limit)/i.test(
        JSON.stringify(data),
      )
    )
      return { daily: true }
    const delay = Number(data?.retryAfter || response.headers.get('retry-after'))
    return { busy: true, delay: Math.max(25, delay || 60) }
  }
  // Include launch and close overhead. Unknown time retains the full hold.
  const ms = Math.max(Date.now() - start, used > 0 && closed ? used : 24000)
  const entries = response.ok && Array.isArray(data?.result) ? data.result : []
  const views = []
  const devices = [375, 1440].map((width) => {
    const item = entries.find((v) => v?.width === width)
    const duration = Number.isSafeInteger(item?.ms) && item.ms >= 0 ? item.ms : null
    const stage = ['viewport', 'navigation', 'settle', 'measure'].includes(item?.stage)
      ? item.stage
      : 'browser'
    const valid =
      item &&
      !item.reason &&
      Number.isInteger(item.scroll) &&
      item.scroll > 0 &&
      Array.isArray(item.anchors)
    if (valid) views.push(item)
    const reason = valid
      ? null
      : ['timeout', 'budget', 'navigation'].includes(item?.reason)
        ? item.reason
        : 'browser'
    return { width, reason, stage, ms: duration }
  })
  return { ms, views, devices }
}
