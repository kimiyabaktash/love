import { useEffect, useState } from 'react'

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
}

const PRESETS: Array<{id:string;label:string;colors:Omit<ThemeConfig,'preset'>}> = [
  {id:'cream-rose',label:'کرم و رز',colors:{bgApp:'#F5EFF1',bgSurface:'#FFFCF8',bgSubtle:'#F4E7E7',accentPrimary:'#9D6878',accentSecondary:'#C69BA5',borderSoft:'#E9DADD',textPrimary:'#40343D',textMuted:'#796D74'}},
  {id:'lilac-cloud',label:'یاسی ابری',colors:{bgApp:'#F2EFF7',bgSurface:'#FFFDFF',bgSubtle:'#EEE8F4',accentPrimary:'#806C9C',accentSecondary:'#B4A1C8',borderSoft:'#E3DCEB',textPrimary:'#3F3748',textMuted:'#766D80'}},
  {id:'sage-calm',label:'سبز مریم‌گلی',colors:{bgApp:'#EFF3EF',bgSurface:'#FCFDF9',bgSubtle:'#E8EFE8',accentPrimary:'#668575',accentSecondary:'#A2B9A8',borderSoft:'#DCE7DE',textPrimary:'#35433B',textMuted:'#6D7B72'}},
  {id:'powder-blue',label:'آبی مه‌آلود',colors:{bgApp:'#EEF2F6',bgSurface:'#FCFDFE',bgSubtle:'#E7EDF3',accentPrimary:'#66829B',accentSecondary:'#9CB4C8',borderSoft:'#DCE5EC',textPrimary:'#34414B',textMuted:'#6F7C86'}}
]
const STORAGE_KEY='infinite-love-theme-v1'
const DEFAULT_THEME:ThemeConfig={preset:'cream-rose',...PRESETS[0].colors}

function readTheme():ThemeConfig {
  try {
    const raw=localStorage.getItem(STORAGE_KEY)
    if(!raw)return DEFAULT_THEME
    const parsed=JSON.parse(raw) as Partial<ThemeConfig>
    return {...DEFAULT_THEME,...parsed}
  } catch { return DEFAULT_THEME }
}
function applyTheme(theme:ThemeConfig) {
  const root=document.documentElement
  root.style.setProperty('--bg-app',theme.bgApp)
  root.style.setProperty('--bg-surface',theme.bgSurface)
  root.style.setProperty('--bg-subtle',theme.bgSubtle)
  root.style.setProperty('--accent-primary',theme.accentPrimary)
  root.style.setProperty('--accent-secondary',theme.accentSecondary)
  root.style.setProperty('--border-soft',theme.borderSoft)
  root.style.setProperty('--text-primary',theme.textPrimary)
  root.style.setProperty('--text-muted',theme.textMuted)
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content',theme.bgApp)
}

export default function ThemeSettings({language}:{language:'fa'|'en'}) {
  const [theme,setTheme]=useState<ThemeConfig>(readTheme)
  const fa=language==='fa'
  useEffect(()=>{applyTheme(theme);localStorage.setItem(STORAGE_KEY,JSON.stringify(theme))},[theme])
  const choosePreset=(id:string)=>{
    const preset=PRESETS.find(item=>item.id===id)
    if(preset)setTheme({preset:preset.id,...preset.colors})
  }
  const updateColor=(key:'accentPrimary'|'bgApp',value:string)=>setTheme(current=>({...current,preset:'custom',[key]:value}))
  return <section className="theme-settings-panel" aria-labelledby="theme-settings-title" dir={fa?'rtl':'ltr'}>
    <div className="theme-settings-heading"><div><span className="theme-settings-kicker">{fa?'ظاهر برنامه':'APP APPEARANCE'}</span><h4 id="theme-settings-title">{fa?'رنگ و تم برنامه':'Theme & colors'}</h4><p>{fa?'یک پالت انتخاب کن یا رنگ دلخواهت را بساز؛ تغییرات فوراً در همهٔ بخش‌ها اعمال و روی همین گوشی ذخیره می‌شوند.':'Choose a palette or make your own. Changes apply throughout the app and are saved on this device.'}</p></div><span className="theme-preview-dot" style={{background:`linear-gradient(135deg,${theme.accentPrimary},${theme.accentSecondary})`}}>∞</span></div>
    <div className="theme-preset-grid">{PRESETS.map(preset=><button type="button" key={preset.id} className={'theme-preset '+(theme.preset===preset.id?'active':'')} onClick={()=>choosePreset(preset.id)} aria-pressed={theme.preset===preset.id}><span className="theme-preset-swatches"><i style={{background:preset.colors.bgApp}}/><i style={{background:preset.colors.bgSurface}}/><i style={{background:preset.colors.accentPrimary}}/></span><b>{fa?preset.label:({'cream-rose':'Cream rose','lilac-cloud':'Lilac cloud','sage-calm':'Sage calm','powder-blue':'Misty blue'} as Record<string,string>)[preset.id]}</b></button>)}</div>
    <div className="theme-custom-colors"><label><span>{fa?'رنگ اصلی':'Primary accent'}</span><input aria-label={fa?'رنگ اصلی':'Primary accent'} type="color" value={theme.accentPrimary} onChange={event=>updateColor('accentPrimary',event.target.value)}/><code>{theme.accentPrimary.toUpperCase()}</code></label><label><span>{fa?'پس‌زمینهٔ برنامه':'App background'}</span><input aria-label={fa?'پس‌زمینهٔ برنامه':'App background'} type="color" value={theme.bgApp} onChange={event=>updateColor('bgApp',event.target.value)}/><code>{theme.bgApp.toUpperCase()}</code></label></div>
    <button type="button" className="theme-reset-button" onClick={()=>setTheme(DEFAULT_THEME)}>{fa?'بازگشت به تم متعادل پیش‌فرض':'Restore balanced default'}</button>
  </section>
}
