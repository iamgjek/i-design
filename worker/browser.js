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
  for (const width of [375,1440]) {
    await page.setViewportSize({width,height:820})
    const res=await page.goto(target.href,{waitUntil:'domcontentloaded',timeout:4800})
    if(!res?.ok() || new URL(page.url()).origin!==target.origin) throw Error('navigation')
    await page.waitForTimeout(1100)
    views.push(await page.evaluate(()=>{
      const anchors=[...new Set(Array.from(document.links).slice(0,300)
        .filter(a=>a.origin===location.origin && a.pathname===location.pathname && !a.search && a.hash && a.hash.length<=100)
        .map(a=>a.hash))].slice(0,10).map(h=>[h,!!document.getElementById(h.slice(1))])
      let cta=null
      for(const a of Array.from(document.querySelectorAll('a,button')).slice(0,300)){
        const label=a.innerText?.trim().slice(0,48)
        if(!label || !/諮詢|談談|聯絡|聯繫|詢問|洽詢|預約|contact|quote/i.test(label)) continue
        const r=a.getBoundingClientRect()
        if(!r.width||!r.height||r.top<0||r.bottom>innerHeight||r.left<0||r.right>innerWidth||getComputedStyle(a).visibility==='hidden') continue
        cta={label,disabled:a.matches(':disabled,[aria-disabled="true"]'),width:Math.round(r.width),height:Math.round(r.height),clear:a.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2))}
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
        invalidLine:lineLinks.some(a=>a.pathname==='/'),width:innerWidth,scroll:document.documentElement.scrollWidth,anchors,cta,
        forms:document.forms.length,email:!!document.querySelector('a[href^="mailto:"]'),
        phone:!!document.querySelector('a[href^="tel:"]'),line:!!document.querySelector('a[href^="https://line.me/"],a[href^="https://lin.ee/"]'),
        images:Array.from(document.images).filter(i=>i.complete&&i.currentSrc&&!i.naturalWidth).length}
    }))
  }
  return views
}`

export async function layout(browser, url) {
  const start = Date.now()
  const response = await browser.script(
    script.replace('__PAGE__', () => JSON.stringify(url)),
    {
      library: 'playwright',
      timeout: 13000,
      keepAlive: 10000,
    },
  )
  const id = response.headers.get('cf-browser-session-id')
  const used = Number(response.headers.get('X-Browser-Ms-Used'))
  if (id) await browser.closeSession(id)
  const data = await response.json()
  if (response.status === 429 && !id && !used) {
    if (
      /browser time limit exceeded for today|daily (?:browser )?(?:quota|limit)/i.test(
        JSON.stringify(data),
      )
    )
      return { daily: true }
    const delay = Number(data.retryAfter || response.headers.get('retry-after'))
    return { busy: true, delay: Math.max(25, delay || 60) }
  }
  // Include launch and close overhead. Unknown time retains the full hold.
  const ms = Math.max(Date.now() - start, used > 0 && id ? used : 24000)
  const views = data.result
  if (
    !response.ok ||
    !Array.isArray(views) ||
    views.length !== 2 ||
    !views.every(
      (v, i) =>
        v.width === [375, 1440][i] && Number.isInteger(v.scroll) && Array.isArray(v.anchors),
    )
  )
    return { ms }
  return { ms, views }
}
