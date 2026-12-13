import React, { Component, type ReactNode } from 'react'
import { APP_VERSION } from './version'
import ReactDOM from 'react-dom/client'
import App from './App'
import './styles.css'
import './theme-ramin.css'
import './theme-shared.css'
import './calendar-overrides.css'
import './brand-overrides.css'
import './theme-system.css'
import './infinite-love-sections.css'
import './section-themes.css'
import './letters-postcard.css'
import './accessibility-overrides.css'
import './calendar-navigation-layout.css'
import './text-contrast.css'
import './letters-treasure.css'
import './hafez-card.css'
import './stickers.css'
import './icon-calendar.css'
import './letters-nav.css'
import './dreams-soft.css'
import './fun-wheel.css'
import './music-player.css'
import './bottom-nav.css'
import './calendar-header.css'
import './dual-time.css'
import './calendar-date-boxes.css'
import './calendar-cleanup.css'
import './mood-soft.css'
import './letter-sheet-rose.css'
import './fun-soft.css'
import './letter-sheets.css'
import './calendar-today.css'
import './relationship-mood.css'
import './care-support.css'
import './home-buttons.css'
import './heart-label.css'
import './city-dropdown.css'
import './calendar-header-fix.css'
import './calendar-header-repair.css'
import './album-redesign.css'
import './album-seasons.css'
import './album-preview-fix.css'
import './album-v2.css'
import './letter-signatures.css'
import './dark-mode-contrast.css'
import './album-hafez-frame.css'
import './care-button-fix.css'
import './album-book.css'
import './letter-frame.css'
import './letters-filter-chips.css'
import './typography-polish.css'
import './album-season-themes.css'
import './calendar-top-box.css'
import './nastaliq-full.css'
import './work-recurrence.css'
import './icons-outline-fix.css'
import './calendar-mobile-fit.css'
import './buttons-soft.css'
import './calendar-blue.css'
import './opinion-themes.css'
import './calendar-palette-scope.css'
import './calendar-date-top.css'
import './calendar-vivid.css'
import './fun-no-lilac.css'
import './letters-compact.css'
import './activity.css'
import './calendar-no-color-shadow.css'
import './letter-fonts.css'
import './care-settings.css'
import './dark-final.css'
import './letter-title-date.css'
import './home-dual-clock.css'
import './home-spacing.css'
import './letter-sheet-bigger.css'
import './letter-date-time-chips.css'
import './letter-body-nastaliq.css'
import './letter-heading-nastaliq.css'
import './letter-gold-dividers.css'
import './letter-sheets-v2.css'
import './dark-contrast-v2.css'
import './sticker-cards-ramin.css'
import './home-sticker.css'
import './section-art.css'
import './home-header-photo.css'
import './season-photos.css'
import './album-header-photo.css'
import './section-headers-photo.css'
import './ios-install.css'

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
}))

// Permanent update watchdog: compare the live version.json (always no-store)
// with the running bundle. This works even if an old service worker is stuck,
// because version.json is fetched with a cache-busting query and the SW is
// told never to cache it. Reload at most once per target version.
if (import.meta.env.PROD) {
  let checking = false
  const checkLiveVersion = async () => {
    if (checking || !navigator.onLine) return
    checking = true
    try {
      const url = new URL('./version.json', window.location.href)
      url.searchParams.set('t', String(Date.now()))
      const response = await fetch(url.toString(), { cache: 'no-store', headers: { 'Cache-Control': 'no-cache' } })
      if (!response.ok) return
      const live = await response.json() as { version?: unknown }
      const liveVersion = typeof live.version === 'string' ? live.version : ''
      if (!liveVersion || liveVersion === APP_VERSION) return
      const key = 'us-update-reloaded-' + liveVersion
      if (sessionStorage.getItem(key)) return
      sessionStorage.setItem(key, String(Date.now()))
      try {
        if ('serviceWorker' in navigator) {
          const registration = await navigator.serviceWorker.getRegistration()
          await registration?.update().catch(() => {})
        }
      } catch {}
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
  window.addEventListener('load', () => {
    let reloading=false
    // First install claims the page too; reloading then would bounce a
    // first visit. Only reload when an older worker is being replaced.
    const hadController=Boolean(navigator.serviceWorker.controller)
    navigator.serviceWorker.addEventListener('controllerchange',()=>{
      const last=Number(sessionStorage.getItem('us-sw-reloaded-at')||0)
      if(!hadController||reloading||Date.now()-last<10000)return
      reloading=true;sessionStorage.setItem('us-sw-reloaded-at',String(Date.now()));window.location.reload()
    })
    navigator.serviceWorker.register('./sw.js', { scope: './', updateViaCache: 'none' })
      .then((registration) => {
        const check=()=>{registration.update().catch(()=>{})}
        check()
        window.setInterval(check,30000)
        document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')check()})
        window.addEventListener('focus',check)
        window.addEventListener('pageshow',check)
        window.addEventListener('online',check)
      })
      .catch((error) => { console.error('Service worker registration failed:', error) })
  })
}
