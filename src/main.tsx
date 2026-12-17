import React, { Component, type ReactNode } from 'react'
import { APP_VERSION } from './version'
import ReactDOM from 'react-dom/client'
import App from './App'
import { loadHeaderArt } from './lib/header-assets'
import './styles/styles.css'
import './styles/theme-ramin.css'
import './styles/theme-shared.css'
import './tabs/calendar/styles/calendar-overrides.css'
import './styles/brand-overrides.css'
import './styles/theme-system.css'
import './styles/infinite-love-sections.css'
import './styles/section-themes.css'
import './tabs/letters/styles/letters-postcard.css'
import './styles/accessibility-overrides.css'
import './tabs/calendar/styles/calendar-navigation-layout.css'
import './styles/text-contrast.css'
import './tabs/letters/styles/letters-treasure.css'
import './tabs/home/styles/hafez-card.css'
import './tabs/loveCards/styles/stickers.css'
import './tabs/calendar/styles/icon-calendar.css'
import './tabs/letters/styles/letters-nav.css'
import './tabs/dreams/styles/dreams-soft.css'
import './tabs/fun/styles/fun-wheel.css'
import './tabs/music/styles/music-player.css'
import './styles/bottom-nav.css'
import './tabs/calendar/styles/calendar-header.css'
import './styles/dual-time.css'
import './tabs/calendar/styles/calendar-date-boxes.css'
import './tabs/calendar/styles/calendar-cleanup.css'
import './tabs/mood/styles/mood-soft.css'
import './tabs/letters/styles/letter-sheet-rose.css'
import './tabs/fun/styles/fun-soft.css'
import './tabs/letters/styles/letter-sheets.css'
import './tabs/calendar/styles/calendar-today.css'
import './tabs/mood/styles/relationship-mood.css'
import './tabs/calendar/styles/care-support.css'
import './tabs/home/styles/home-buttons.css'
import './tabs/home/styles/heart-label.css'
import './styles/city-dropdown.css'
import './tabs/calendar/styles/calendar-header-fix.css'
import './tabs/calendar/styles/calendar-header-repair.css'
import './tabs/memories/styles/album-redesign.css'
import './tabs/memories/styles/album-seasons.css'
import './tabs/memories/styles/album-preview-fix.css'
import './tabs/memories/styles/album-v2.css'
import './tabs/letters/styles/letter-signatures.css'
import './styles/dark-mode-contrast.css'
import './tabs/memories/styles/album-hafez-frame.css'
import './tabs/calendar/styles/care-button-fix.css'
import './tabs/memories/styles/album-book.css'
import './tabs/letters/styles/letter-frame.css'
import './tabs/letters/styles/letters-filter-chips.css'
import './styles/typography-polish.css'
import './tabs/memories/styles/album-season-themes.css'
import './tabs/calendar/styles/calendar-top-box.css'
import './styles/nastaliq-full.css'
import './tabs/calendar/styles/work-recurrence.css'
import './styles/icons-outline-fix.css'
import './tabs/calendar/styles/calendar-mobile-fit.css'
import './styles/buttons-soft.css'
import './tabs/calendar/styles/calendar-blue.css'
import './tabs/fun/styles/opinion-themes.css'
import './tabs/calendar/styles/calendar-palette-scope.css'
import './tabs/calendar/styles/calendar-date-top.css'
import './tabs/calendar/styles/calendar-vivid.css'
import './tabs/fun/styles/fun-no-lilac.css'
import './tabs/letters/styles/letters-compact.css'
import './tabs/activity/styles/activity.css'
import './tabs/calendar/styles/calendar-no-color-shadow.css'
import './tabs/letters/styles/letter-fonts.css'
import './tabs/calendar/styles/care-settings.css'
import './styles/dark-final.css'
import './tabs/letters/styles/letter-title-date.css'
import './tabs/home/styles/home-dual-clock.css'
import './tabs/home/styles/home-spacing.css'
import './tabs/letters/styles/letter-sheet-bigger.css'
import './tabs/letters/styles/letter-date-time-chips.css'
import './tabs/letters/styles/letter-body-nastaliq.css'
import './tabs/letters/styles/letter-heading-nastaliq.css'
import './tabs/letters/styles/letter-gold-dividers.css'
import './tabs/letters/styles/letter-sheets-v2.css'
import './styles/dark-contrast-v2.css'
import './tabs/loveCards/styles/sticker-cards-ramin.css'
import './tabs/home/styles/home-sticker.css'
import './tabs/loveCards/styles/sticker-card-art.css'
import './tabs/loveCards/styles/sticker-sync.css'
import './tabs/loveCards/styles/love-cards.css'
import './components/overflow-menu.css'
import './components/section-art.css'
import './tabs/home/styles/home-header-photo.css'
import './tabs/memories/styles/season-photos.css'
import './tabs/memories/styles/album-header-photo.css'
import './styles/section-headers-photo.css'
import './styles/ios-install.css'
import './tabs/calendar/styles/period-compact.css'
import './tabs/calendar/styles/period-care-v2.css'
import './components/dual-date-picker.css'
import './tabs/calendar/styles/work-event-compact.css'
import './styles/library-fit.css'
import './tabs/sky/sky-love.css'
import './tabs/music/styles/music-compact.css'
import './styles/header-photo-tall.css'
import './tabs/memories/styles/album-compact-layout.css'
import './styles/headers-compact.css'

class GlobalBoundary extends Component<{children:ReactNode},{failed:boolean;detail:string}>{
  state={failed:false,detail:''}
  static getDerivedStateFromError(error:unknown){const e=error as {name?:unknown;message?:unknown};const name=typeof e?.name==='string'?e.name:'Error';const message=typeof e?.message==='string'?e.message.replace(/\s+/g,' ').slice(0,140):'';return{failed:true,detail:message?name+': '+message:name}}
  componentDidCatch(error:unknown){console.error('App render failed',error)}
  render(){
    if(!this.state.failed)return this.props.children
    return <main dir="rtl" style={{minHeight:'100vh',display:'grid',placeItems:'center',padding:24,fontFamily:'inherit',background:'linear-gradient(160deg,#fff4fa,#f3efff 55%,#eef8ff)'}}>
      <section style={{maxWidth:420,textAlign:'center',background:'rgba(255,255,255,.95)',borderRadius:24,padding:'28px 22px',boxShadow:'0 14px 38px rgba(90,50,120,.18)'}}>
        <div style={{fontSize:40}}>💗</div>
        <h1 style={{fontSize:20,color:'#9d174d'}}>اپ موقتاً باز نشد</h1>
        <p style={{color:'#5b435f',lineHeight:2}}>اطلاعاتتان پاک نشده است. احتمالاً نسخه‌ی قدیمی در حافظه‌ی گوشی مانده؛ با دکمه‌ی زیر نسخه‌ی تازه را بگیرید.</p>
        <button type="button" onClick={()=>{const recover=(window as unknown as {__loveRecover?:()=>void}).__loveRecover;if(recover)recover();else{const u=new URL(window.location.href);u.searchParams.set('v',String(Date.now()));window.location.replace(u.toString())}}} style={{border:0,borderRadius:99,padding:'12px 26px',background:'linear-gradient(135deg,#f472b6,#db2777)',color:'#fff',fontWeight:900,cursor:'pointer'}}>گرفتن نسخه‌ی تازه و باز کردن اپ</button>
        <p style={{color:'#8d8298',fontSize:12}}>نسخه {APP_VERSION}</p>{this.state.detail&&<p dir="ltr" style={{color:'#8d8298',fontSize:11,wordBreak:'break-word'}}>کد خطا: {this.state.detail}</p>}
      </section>
    </main>
  }
}

const rootElement = document.getElementById('root')!
// If the rescue screen was shown while this bundle was still downloading,
// clear it so React starts from an empty container.
if (rootElement.querySelector('[data-love-rescue]')) rootElement.replaceChildren()
ReactDOM.createRoot(rootElement).render(
  <React.StrictMode>
    <GlobalBoundary><App /></GlobalBoundary>
  </React.StrictMode>,
)
// Tell the index.html watchdog the bundle executed, so a slow connection
// never triggers the rescue screen after the app has actually started.
requestAnimationFrame(() => requestAnimationFrame(() => {
  const w = window as unknown as { __loveBooted?: boolean; __loveMaybeReveal?: () => boolean }
  w.__loveBooted = true
  // Reveal only once the async stylesheet has also landed; until then the
  // index.html splash covers the (unstyled) app.
  w.__loveMaybeReveal?.()
  loadHeaderArt()
}))

// Permanent update watchdog: compare the live version.json (always no-store)
// with the running bundle. Reload ONLY after the new service worker has
// finished installing and activated (or confirmed it already runs the live
// version): the previous code reloaded immediately after registration.update()
// resolved — which is before installation completes — so the old worker
// served the old bundle again, and a sessionStorage guard then blocked any
// further attempt for the whole session. That is how Chrome stayed on the
// white-header release while a fresh browser was correct.
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.addEventListener('message', (event) => {
    if (event.data?.type === 'GET_VERSION' && event.ports?.[0]) {
      event.ports[0].postMessage({ version: APP_VERSION })
    }
  })
}
let swRegistration: Promise<ServiceWorkerRegistration | undefined> | undefined
function registerServiceWorker(scriptVersion?: string) {
  if (!('serviceWorker' in navigator) || !import.meta.env.PROD) return Promise.resolve(undefined)
  // When the live version is known to differ, register the worker under a
  // release-scoped URL. GitHub Pages caches sw.js for 600s at the CDN, so
  // a plain registration.update() can keep discovering the OLD worker for
  // minutes after a deploy; the versioned URL is a fresh cache key and
  // discovers the new worker immediately. Same scope, same registration.
  if (scriptVersion) {
    return navigator.serviceWorker
      .register('./sw.js?v=' + encodeURIComponent(scriptVersion), { scope: './', updateViaCache: 'none' })
      .catch((error) => { console.error('Service worker registration failed:', error); return undefined })
  }
  swRegistration ??= navigator.serviceWorker.register('./sw.js', { scope: './', updateViaCache: 'none' })
    .then((registration) => {
      const check = () => { registration.update().catch(() => {}) }
      check()
      window.setInterval(check, 30000)
      document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') check() })
      window.addEventListener('focus', check)
      window.addEventListener('pageshow', check)
      window.addEventListener('online', check)
      return registration
    })
    .catch((error) => { console.error('Service worker registration failed:', error); return undefined })
  return swRegistration
}

function workerVersion(worker: ServiceWorker | null): Promise<string> {
  return new Promise((resolve) => {
    if (!worker) { resolve(''); return }
    const channel = new MessageChannel()
    const timer = window.setTimeout(() => resolve(''), 3000)
    channel.port1.onmessage = (event) => {
      window.clearTimeout(timer)
      const version = (event.data as { version?: unknown } | null)?.version
      resolve(typeof version === 'string' ? version : '')
    }
    try { worker.postMessage({ type: 'GET_VERSION' }, [channel.port2]) }
    catch { window.clearTimeout(timer); resolve('') }
  })
}

function waitForWorkerActivation(registration: ServiceWorkerRegistration, liveVersion: string): Promise<boolean> {
  return new Promise((resolve) => {
    let settled = false
    const finish = (value: boolean) => { if (!settled) { settled = true; resolve(value) } }
    // A slow link may need minutes to download the shell; waiting is
    // correct, reloading early is what caused the stale-bundle loop.
    const timer = window.setTimeout(() => finish(false), 60000)
    const watch = (worker: ServiceWorker | null) => {
      if (!worker) return
      worker.addEventListener('statechange', () => {
        if (worker.state === 'activated') { window.clearTimeout(timer); finish(true) }
        if (worker.state === 'redundant') { window.clearTimeout(timer); finish(false) }
      })
    }
    watch(registration.installing)
    watch(registration.waiting)
    registration.addEventListener('updatefound', () => watch(registration.installing))
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      void workerVersion(navigator.serviceWorker.controller).then((version) => {
        if (version === liveVersion) { window.clearTimeout(timer); finish(true) }
      })
    })
  })
}

if (import.meta.env.PROD) {
  let checking = false
  const checkLiveVersion = async () => {
    // Do not wait for the styled reveal: if the old bundle is slow or its
    // stylesheet hangs, gating on love-ready would also gate the update
    // that fixes it. The version probe is tiny and the reload still waits
    // for the new worker to finish installing and activate.
    if (checking || !navigator.onLine) return
    checking = true
    try {
      const url = new URL('./version.json', window.location.href)
      url.searchParams.set('t', String(Date.now()))
      const response = await fetch(url.toString(), { cache: 'no-store', headers: { 'Cache-Control': 'no-cache' }, signal: AbortSignal.timeout(8000) })
      if (!response.ok) return
      const live = await response.json() as { version?: unknown }
      const liveVersion = typeof live.version === 'string' ? live.version : ''
      if (!liveVersion || liveVersion === APP_VERSION) return
      // Throttle attempts per target version, but only briefly: closing
      // and reopening the app during the download must not leave the old
      // bundle on screen for a whole minute before the next attempt.
      const key = 'us-update-attempt-' + liveVersion
      const last = Number(localStorage.getItem(key) || 0)
      if (Date.now() - last < 10000) return
      localStorage.setItem(key, String(Date.now()))
      const registration = await registerServiceWorker(liveVersion)
      if (registration) {
        const activeVersion = await workerVersion(registration.active)
        if (activeVersion !== liveVersion) {
          const activated = waitForWorkerActivation(registration, liveVersion)
          await Promise.race([registration.update().catch(() => {}), new Promise((r) => window.setTimeout(r, 15000))])
          const waiting = registration.waiting
          if (waiting) waiting.postMessage({ type: 'SKIP_WAITING' })
          if (!await activated) {
            // The worker is not activating (stuck install on this
            // profile). After repeated attempts, rescue once per target
            // version instead of waiting forever on the old bundle.
            const failKey = 'us-update-failed-' + liveVersion
            const failures = Number(localStorage.getItem(failKey) || 0) + 1
            localStorage.setItem(failKey, String(failures))
            const rescueKey = 'us-update-rescued-' + liveVersion
            if (failures >= 3 && !localStorage.getItem(rescueKey)) {
              localStorage.setItem(rescueKey, String(Date.now()))
              const recover = (window as unknown as { __loveRecover?: () => void }).__loveRecover
              if (recover) { recover(); return }
            }
            return // next check retries
          }
        }
      }
      const target = new URL('./', window.location.href)
      target.searchParams.set('v', liveVersion.replace(/\./g, ''))
      target.searchParams.set('t', String(Date.now()))
      window.location.replace(target.toString())
    } catch {} finally { checking = false }
  }
  const scheduleCheck = () => { void checkLiveVersion() }
  window.addEventListener('load', scheduleCheck)
  window.addEventListener('focus', scheduleCheck)
  window.addEventListener('pageshow', scheduleCheck)
  window.addEventListener('online', scheduleCheck)
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') scheduleCheck() })
  window.setInterval(scheduleCheck, 30000)
  scheduleCheck()
}

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  // Register immediately (not only on load) so an old client starts the
  // update download as early as possible. No reload on controllerchange
  // by itself: the version watchdog above reloads once, after reveal,
  // only when the live version really differs.
  void registerServiceWorker()
}
