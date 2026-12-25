import { loadStyles } from './core/styles.js'
import { setupFeatures, useWorkspace } from './core/workspace.js'
import { Shell } from './core/ui/shell.js'
import { routes, loaders } from './core/routes.js'

setupFeatures()
const screens = new Map()
let section = 'home'
let navigation = 0

// Only while a due, unseen intro film is known to exist (or is playing)
// do the tabs stay unrendered behind the film loading page; with no film
// registered the app opens directly, with no film loading flash.
function IntroGate(props) {
  const {introVideo,startIntroVideo,finishIntroVideo,tr} = props
  const [needsTap,setNeedsTap] = ViewState.state(false)
  if(!introVideo)return Dom.element('div',{className:'intro-video-loading',role:'status','aria-label':tr('در حال آماده‌سازی فیلم','Preparing the film'),children:[
    Dom.element('div',{className:'intro-video-spinner','aria-hidden':'true'}),
    Dom.element('p',{children:tr('در حال آماده‌سازی فیلم…','Preparing the film…')})
  ]})
  return Dom.element('div',{className:'intro-video-overlay',role:'dialog','aria-modal':'true','aria-label':tr('ویدیوی ورود','Intro video'),children:[
    Dom.element('video',{key:introVideo.id,className:'intro-video-player',src:introVideo.url,autoPlay:true,playsInline:true,controls:false,
      // Never fall back to muted playback: browsers only allow sound after
      // a tap, so a blocked autoplay waits for one tap instead.
      ref:node=>{if(node&&node.dataset.started!=='1'){node.dataset.started='1';node.muted=false;node.play().catch(()=>setNeedsTap(true))}},
      onPlaying:startIntroVideo,onEnded:finishIntroVideo,onError:finishIntroVideo}),
    needsTap&&Dom.element('button',{type:'button',className:'intro-video-start',
      onClick:()=>{const v=document.querySelector('.intro-video-player');if(v){v.muted=false;v.play().then(()=>setNeedsTap(false)).catch(()=>{})}},
      children:tr('پخش فیلم','Play the film')})
  ]})
}

function App() {
  const props = useWorkspace(section,id => { location.hash = id })
  if(props.onboardingStep)return Dom.element(window.KimiaOnboarding,props)
  if(props.introGate)return Dom.element(IntroGate,props)
  const screen = screens.get(section)
  const children = screen && Dom.element(screen,{...props,key:props.profile+'/'+section})
  return Dom.element(Dom.group,{children:[Dom.element(Shell,{...props,children}),Dom.element(window.KimiaOnboarding,props)]})
}

async function navigate() {
  const token = ++navigation
  const id = location.hash.slice(1)
  const next = routes.has(id) ? id : 'home'
  // A waiting release is applied while moving to a tab not opened yet, so its
  // files always match the running app and no half-written form is lost.
  if (refresh && !screens.has(next) && await window.UsUpdate?.apply()) return
  const artwork = window.KimiaArtwork.prepare(next)
  // Only the first screen waits for its header artwork (behind the splash).
  // Later tab switches render at once and the header photo fades in when
  // decoded, instead of the tap feeling stuck on image work.
  if (!screens.has(next)) {
    const [module] = await Promise.all([loaders.get(next)(),loadStyles(next),...(refresh?[]:[artwork])])
    screens.set(next,module.default)
  } else if (!refresh) await artwork
  if (navigation !== token) return
  section = next
  window.scrollTo(0,0)
  if(!refresh){
    refresh=Dom.mount(document.getElementById('root'),App)
    window.KimiaBoot.ready()

  }else refresh()
  window.KimiaArtwork.warm()
}
let refresh
async function start(){
  try{
    await window.UsAccess.enter()
    const pair=await window.KimiaLocal.read('locked-pair')
    if(pair)window.Couple=window.validatePair(pair)
    window.KimiaLoadedState=await window.KimiaLocal.load()
    const go=()=>navigate().catch(()=>{if(refresh)window.alert('بارگذاری این بخش ناموفق بود؛ دوباره تلاش کنید.');else window.KimiaBoot.fail()})
    window.addEventListener('hashchange',go)
    await navigate()
  }catch(error){
    const message='خواندن اطلاعات یا باز شدن اپ ناموفق بود. '+error.message
    window.KimiaBoot.fail(message)
    document.getElementById('root').textContent=message
  }
}
void start()
