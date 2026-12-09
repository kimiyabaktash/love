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
  {id:'cream-rose',label:'کرم و رز',colors:{bgApp:'#FFF7FA',bgSurface:'#FFFFFF',bgSubtle:'#FFEAF1',accentPrimary:'#F06F9B',accentSecondary:'#FFB3C9',borderSoft:'#F7D6E2',textPrimary:'#493342',textMuted:'#8A7180'}},
  {id:'lilac-cloud',label:'یاسی ابری',colors:{bgApp:'#F8F5FF',bgSurface:'#FFFFFF',bgSubtle:'#F0E9FF',accentPrimary:'#9875E8',accentSecondary:'#C6AEFF',borderSoft:'#E7DCFF',textPrimary:'#403451',textMuted:'#786B91'}},
  {id:'sage-calm',label:'سبز مریم‌گلی',colors:{bgApp:'#F2FFF8',bgSurface:'#FFFFFF',bgSubtle:'#E4F8ED',accentPrimary:'#42A982',accentSecondary:'#91DFC0',borderSoft:'#D2F1E1',textPrimary:'#29483B',textMuted:'#648575'}},
  {id:'powder-blue',label:'آبی مه‌آلود',colors:{bgApp:'#F1F8FF',bgSurface:'#FFFFFF',bgSubtle:'#E5F2FF',accentPrimary:'#579CE8',accentSecondary:'#9BC9FF',borderSoft:'#D6E9FC',textPrimary:'#2F4358',textMuted:'#687F98'}}
]
const QUICK_SWATCHES = ['#F06F9B','#A987F5','#5EA8F2','#4CBF91','#FFAB5E','#F27878','#39B8C8','#C77DDB','#E3B341','#6F91E8']
const STORAGE_KEY='infinite-love-theme-v1'
const DEFAULT_THEME:ThemeConfig={preset:'cream-rose',...PRESETS[0].colors,darkMode:false}

function readTheme():ThemeConfig {
  try {
    const raw=localStorage.getItem(STORAGE_KEY)
    if(!raw)return DEFAULT_THEME
    const parsed=JSON.parse(raw) as Partial<ThemeConfig>
    const savedPreset=PRESETS.find(item=>item.id===parsed.preset)
    if(savedPreset)return {...DEFAULT_THEME,...savedPreset.colors,preset:savedPreset.id,darkMode:parsed.darkMode??false}
    return {...DEFAULT_THEME,...parsed}
  } catch { return DEFAULT_THEME }
}
function applyTheme(theme:ThemeConfig) {
  const root=document.documentElement
  const dark=theme.darkMode
  const values={
    '--bg-app':dark?'#17151B':theme.bgApp,
    '--bg-surface':dark?'#211E27':theme.bgSurface,
    '--bg-subtle':dark?'#2B2632':theme.bgSubtle,
    '--accent-primary':theme.accentPrimary,
    '--accent-secondary':theme.accentSecondary,
    '--border-soft':dark?'#403847':theme.borderSoft,
    '--text-primary':dark?'#F3EDF5':theme.textPrimary,
    '--text-muted':dark?'#B9AFBE':theme.textMuted,
  }
  Object.entries(values).forEach(([key,value])=>root.style.setProperty(key,value))
  root.dataset.theme=dark?'dark':'light'
  root.style.colorScheme=dark?'dark':'light'
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content',values['--bg-app'])
}
export default function ThemeSettings({language}:{language:'fa'|'en'}) {
  const [theme,setTheme]=useState<ThemeConfig>(readTheme)
  const fa=language==='fa'
  useEffect(()=>{applyTheme(theme);localStorage.setItem(STORAGE_KEY,JSON.stringify(theme))},[theme])
  const choosePreset=(id:string)=>{const preset=PRESETS.find(item=>item.id===id);if(preset)setTheme(current=>({...current,preset:preset.id,...preset.colors}))}
  const updateColor=(key:'accentPrimary'|'bgApp',value:string)=>setTheme(current=>({...current,preset:'custom',[key]:value}))
  const toggleDark=()=>setTheme(current=>({...current,darkMode:!current.darkMode}))
  const chooseSwatch=(color:string)=>setTheme(current=>({...current,preset:'custom',accentPrimary:color,accentSecondary:color}))
  return <section className="theme-settings-panel" aria-labelledby="theme-settings-title" dir={fa?'rtl':'ltr'}>
    <div className="theme-settings-heading"><div><span className="theme-settings-kicker">{fa?'ظاهر برنامه':'APP APPEARANCE'}</span><h4 id="theme-settings-title">{fa?'رنگ و تم برنامه':'Theme & colors'}</h4><p>{fa?'رنگ دلخواهت را انتخاب کن؛ همهٔ بخش‌ها هماهنگ تغییر می‌کنند و تنظیمات روی همین دستگاه ذخیره می‌شوند.':'Choose your colors. The whole app updates together and saves on this device.'}</p></div><span className="theme-preview-dot" style={{background:`linear-gradient(135deg,${theme.accentPrimary},${theme.accentSecondary})`}}>∞</span></div>
    <div className="theme-mode-row">
      <span className="theme-control-label">{fa?'حالت نمایش':'Display mode'}</span>
      <button type="button" className="theme-mode-toggle" onClick={toggleDark} aria-pressed={theme.darkMode} aria-label={fa?(theme.darkMode?'فعال‌کردن حالت روشن':'فعال‌کردن حالت تیره'):(theme.darkMode?'Switch to light mode':'Switch to dark mode')}>
        {theme.darkMode?<Sun size={17}/>:<Moon size={17}/>}<span>{fa?(theme.darkMode?'حالت روشن':'حالت تیره'):(theme.darkMode?'Light mode':'Dark mode')}</span>
      </button>
    </div>
    <div className="theme-swatches-block"><span className="theme-control-label">{fa?'رنگ‌های سریع':'Quick colors'}</span><div className="theme-quick-swatches" role="group" aria-label={fa?'انتخاب سریع رنگ':'Quick accent colors'}>{QUICK_SWATCHES.map(color=><button type="button" key={color} className={'theme-swatch '+(theme.accentPrimary.toLowerCase()===color.toLowerCase()?'active':'')} style={{'--swatch-color':color} as React.CSSProperties} onClick={()=>chooseSwatch(color)} aria-label={fa?'انتخاب رنگ':'Select color'} aria-pressed={theme.accentPrimary.toLowerCase()===color.toLowerCase()} />)}</div></div>
    <div className="theme-section-divider"/>
    <span className="theme-control-label theme-presets-label">{fa?'ترکیب‌های آماده':'Curated palettes'}</span>
    <div className="theme-preset-grid">{PRESETS.map(preset=><button type="button" key={preset.id} className={'theme-preset '+(theme.preset===preset.id?'active':'')} onClick={()=>choosePreset(preset.id)} aria-pressed={theme.preset===preset.id}><span className="theme-preset-swatches"><i style={{background:preset.colors.bgApp}}/><i style={{background:preset.colors.bgSurface}}/><i style={{background:preset.colors.accentPrimary}}/></span><b>{fa?preset.label:({'cream-rose':'Cream rose','lilac-cloud':'Lilac cloud','sage-calm':'Sage calm','powder-blue':'Misty blue'} as Record<string,string>)[preset.id]}</b></button>)}</div>
    <div className="theme-custom-colors"><label><span>{fa?'رنگ اصلی':'Primary accent'}</span><input aria-label={fa?'رنگ اصلی':'Primary accent'} type="color" value={theme.accentPrimary} onChange={event=>updateColor('accentPrimary',event.target.value)}/><code>{theme.accentPrimary.toUpperCase()}</code></label><label><span>{fa?'پس‌زمینهٔ برنامه':'App background'}</span><input aria-label={fa?'پس‌زمینهٔ برنامه':'App background'} type="color" value={theme.bgApp} onChange={event=>updateColor('bgApp',event.target.value)}/><code>{theme.bgApp.toUpperCase()}</code></label></div>
    <button type="button" className="theme-reset-button" onClick={()=>setTheme({...DEFAULT_THEME})}>{fa?'بازگشت به تم متعادل پیش‌فرض':'Restore balanced default'}</button>
  </section>
}
