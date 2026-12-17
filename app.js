import { loadStyles } from './core/styles.js'
import { setupFeatures, useWorkspace } from './core/workspace.js'
import { Shell } from './core/ui/shell.js'
import { routes, loaders } from './core/routes.js'

setupFeatures()
const screens = new Map()
let section = 'home'
let navigation = 0

function App() {
  const props = useWorkspace(section,id => { location.hash = id })
  if(props.onboardingStep)return Dom.element(window.KimiaOnboarding,props)
  const screen = screens.get(section)
  const children = screen && Dom.element(screen,{...props,key:props.profile+'/'+section})
  return Dom.element(Dom.group,{children:[Dom.element(Shell,{...props,children}),Dom.element(window.KimiaOnboarding,props)]})
}

async function navigate() {
  const token = ++navigation
  const id = location.hash.slice(1)
  const next = routes.has(id) ? id : 'home'
  const artwork = window.KimiaArtwork.prepare(next)
  if (!screens.has(next)) {
    const [module] = await Promise.all([loaders.get(next)(),loadStyles(next),artwork])
    screens.set(next,module.default)
  } else await artwork
  if (navigation !== token) return
  section = next
  window.scrollTo(0,0)
  if(!refresh){
    refresh=Dom.mount(document.getElementById('root'),App)
    window.KimiaBoot.ready()
    loadFonts()
  }else refresh()
  window.KimiaArtwork.warm()
}
let refresh
async function start(){
  try{
    await window.KimiaBoot.stylesReady()
    const saved=await window.KimiaLocal.read('locked-pair')
    if(saved&&saved.url===await window.KimiaLocal.read('drive-binding')){
      window.Couple=window.validatePair(saved.identity)
    }
    window.KimiaLoadedState=await window.KimiaLocal.load()
    try{window.KimiaLoadedConnection=await window.KimiaLocal.readConnection()}catch{window.KimiaLoadedConnection=null}
    const go=()=>navigate().catch(()=>{if(refresh)window.alert('بارگذاری این بخش ناموفق بود؛ دوباره تلاش کنید.');else window.KimiaBoot.fail()})
    window.addEventListener('hashchange',go)
    await navigate()
  }catch{window.KimiaBoot.fail('خواندن اطلاعات یا باز شدن اپ ناموفق بود؛ هیچ اطلاعاتی بازنویسی نشده است.')}
}
void start()

// Match kimia's font families and weights without blocking application startup.
function loadFonts(){
const fonts = document.createElement('link')
fonts.rel = 'stylesheet'
fonts.href = 'https://fonts.googleapis.com/css2?family=Vazirmatn:wght@400;500;700;800&family=Amiri:wght@400;700&family=Aref+Ruqaa:wght@400;700&family=Noto+Nastaliq+Urdu:wght@400;700&family=Rakkas&family=Scheherazade+New:wght@400;700&display=swap'
document.head.appendChild(fonts)
}
