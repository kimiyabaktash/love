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

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <GlobalBoundary><App /></GlobalBoundary>
  </React.StrictMode>,
)

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    // Aggressive update: when a new service worker takes control, reload once
    // so the phone never keeps running stale JS (the blank «حال ما» cause).
    let reloading=false
    navigator.serviceWorker.addEventListener('controllerchange',()=>{
      // Throttle only against reload loops (10s), never block later updates
      // in the same session: several releases can land minutes apart and
      // each new controller must reload the page onto its fresh assets.
      const last=Number(sessionStorage.getItem('us-sw-reloaded-at')||0)
      if(reloading||Date.now()-last<10000)return
      reloading=true;sessionStorage.setItem('us-sw-reloaded-at',String(Date.now()));window.location.reload()
    })
    navigator.serviceWorker.register('./sw.js', { scope: './', updateViaCache: 'none' })
      .then((registration) => {
        const check=()=>{registration.update().catch(()=>{})}
        check()
        window.setInterval(check,60000)
        document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')check()})
        window.addEventListener('focus',check)
        window.addEventListener('pageshow',check)
      })
      .catch((error) => {
        console.error('Service worker registration failed:', error)
      })
  })
}
