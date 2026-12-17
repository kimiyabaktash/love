import { useEffect, useState } from 'react'
import { Moon, Sun } from 'lucide-react'

type ThemeConfig = {
  preset: string
  bgApp: string
  bgSurface: string
  bgSubtle: string
  accentPrimary: string
  accentSecondary: string
  borderSoft: string
  textPrimary: string
  textMuted: string
  darkMode: boolean
}

const PRESETS: Array<{id:string;label:string;colors:Omit<ThemeConfig,'preset'|'darkMode'>}> = [
  {id:'cream-rose',label:'طیف امضای ما',colors:{bgApp:'#FFF4FA',bgSurface:'#FFFFFF',bgSubtle:'#F4EEFF',accentPrimary:'#A855F7',accentSecondary:'#38BDF8',borderSoft:'#EAD7F0',textPrimary:'#2B1230',textMuted:'#624B66'}},
  {id:'lilac-cloud',label:'صورتی کیمیا',colors:{bgApp:'#FFF0F7',bgSurface:'#FFFFFF',bgSubtle:'#FFE0EF',accentPrimary:'#E91E8C',accentSecondary:'#FF4FA3',borderSoft:'#F7C7DF',textPrimary:'#2B1230',textMuted:'#75435F'}},
  {id:'sage-calm',label:'آبی رامین',colors:{bgApp:'#EFF9FF',bgSurface:'#FFFFFF',bgSubtle:'#E0F2FE',accentPrimary:'#0284C7',accentSecondary:'#38BDF8',borderSoft:'#BDE5F8',textPrimary:'#2B1230',textMuted:'#365B70'}},
  {id:'powder-blue',label:'بنفش مشترک',colors:{bgApp:'#F7F0FF',bgSurface:'#FFFFFF',bgSubtle:'#EDE2FF',accentPrimary:'#9333EA',accentSecondary:'#C084FC',borderSoft:'#DDC6F4',textPrimary:'#2B1230',textMuted:'#5F4778'}}
]
const STORAGE_KEY='infinite-love-theme-v1'
const DEFAULT_THEME:ThemeConfig={preset:'cream-rose',...PRESETS[0].colors,darkMode:false}

function readTheme():ThemeConfig {
  try {
    const raw=localStorage.getItem(STORAGE_KEY)
    if(!raw)return DEFAULT_THEME
    const parsed=JSON.parse(raw) as Partial<ThemeConfig>
    const savedPreset=PRESETS.find(item=>item.id===parsed.preset)
    if(savedPreset)return {...DEFAULT_THEME,...savedPreset.colors,preset:savedPreset.id,darkMode:parsed.darkMode??false}
    // Legacy custom/global pickers were removed: they could clash with per-section themes.
    return {...DEFAULT_THEME,darkMode:parsed.darkMode??false}
  } catch { return DEFAULT_THEME }
}
function applyTheme(theme:ThemeConfig) {
  const root=document.documentElement
  const dark=theme.darkMode
  const values={
    '--bg-app':dark?'#1C111D':theme.bgApp,
    '--bg-surface':dark?'#2B1C2E':theme.bgSurface,
    '--bg-subtle':dark?'#35243A':theme.bgSubtle,
    '--accent-primary':theme.accentPrimary,
    '--accent-secondary':theme.accentSecondary,
    '--border-soft':dark?'#553D57':theme.borderSoft,
    '--text-primary':dark?'#FFF6F9':theme.textPrimary,
    '--text-muted':dark?'#E9D2E0':theme.textMuted,
  }
  Object.entries(values).forEach(([key,value])=>root.style.setProperty(key,value))
  // Section palettes are global design tokens, never derived from the active profile or local accent picker.
  ;['--section-accent','--section-soft','--section-soft-2','--section-border'].forEach(key=>root.style.removeProperty(key))
  root.dataset.theme=dark?'dark':'light'
  root.style.colorScheme=dark?'dark':'light'
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content',values['--bg-app'])
}
export default function ThemeSettings({language}:{language:'fa'|'en'}) {
  const [theme,setTheme]=useState<ThemeConfig>(readTheme)
  const fa=language==='fa'
  useEffect(()=>{applyTheme(theme);localStorage.setItem(STORAGE_KEY,JSON.stringify(theme))},[theme])
  const choosePreset=(id:string)=>{const preset=PRESETS.find(item=>item.id===id);if(preset)setTheme(current=>({...current,preset:preset.id,...preset.colors}))}
  const toggleDark=()=>setTheme(current=>({...current,darkMode:!current.darkMode}))
  return <section className="theme-settings-panel" aria-labelledby="theme-settings-title" dir={fa?'rtl':'ltr'}>
    <div className="theme-settings-heading"><div><span className="theme-settings-kicker">{fa?'ظاهر برنامه':'APP APPEARANCE'}</span><h4 id="theme-settings-title">{fa?'رنگ و تم برنامه':'Theme & colors'}</h4><p>{fa?'فقط یکی از ترکیب‌های هماهنگ آماده را انتخاب کن؛ رنگ مخصوص هر بخش سر جایش می‌ماند و این انتخاب فقط رنگ اصلی و پس‌زمینه‌ی کلی اپ را ملایم تغییر می‌دهد. روی همین دستگاه ذخیره می‌شود.':'Pick a harmonious preset. Each section keeps its own colors; this only gently changes the global accent and background, saved on this device.'}</p></div><span className="theme-preview-dot" style={{background:`linear-gradient(135deg,${theme.accentPrimary},${theme.accentSecondary})`}}>∞</span></div>
    <div className="theme-mode-row">
      <span className="theme-control-label">{fa?'حالت نمایش':'Display mode'}</span>
      <button type="button" className="theme-mode-toggle" onClick={toggleDark} aria-pressed={theme.darkMode} aria-label={fa?(theme.darkMode?'فعال‌کردن حالت روشن':'فعال‌کردن حالت تیره'):(theme.darkMode?'Switch to light mode':'Switch to dark mode')}>
        {theme.darkMode?<Sun size={17}/>:<Moon size={17}/>}<span>{fa?(theme.darkMode?'حالت روشن':'حالت تیره'):(theme.darkMode?'Light mode':'Dark mode')}</span>
      </button>
    </div>
    <span className="theme-control-label theme-presets-label">{fa?'ترکیب‌های آماده':'Curated palettes'}</span>
    <div className="theme-preset-grid">{PRESETS.map(preset=><button type="button" key={preset.id} className={'theme-preset '+(theme.preset===preset.id?'active':'')} onClick={()=>choosePreset(preset.id)} aria-pressed={theme.preset===preset.id}><span className="theme-preset-swatches"><i style={{background:preset.colors.bgApp}}/><i style={{background:preset.colors.bgSurface}}/><i style={{background:preset.colors.accentPrimary}}/></span><b>{fa?preset.label:({'cream-rose':'Our signature gradient','lilac-cloud':'Kimia · pink','sage-calm':'Ramin · sky blue','powder-blue':'Shared · violet'} as Record<string,string>)[preset.id]}</b></button>)}</div>
    <button type="button" className="theme-reset-button" onClick={()=>setTheme({...DEFAULT_THEME})}>{fa?'بازگشت به تم متعادل پیش‌فرض':'Restore balanced default'}</button>
  </section>
}
