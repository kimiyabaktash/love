import { Bell,BookHeart,Check,ChevronLeft,Heart,HeartPulse,Images } from 'lucide-react'
import SectionArt from '../../components/SectionArt'
import { SkyHomeCard } from '../sky/SkyLove'
import { useApp } from '../../app/AppContext'
import { localDateKey,relativeActivityTime,toFaDigits } from '../../app/helpers'
import { HAFEZ_FALS } from './hafez-fal'
import { HAFEZ_ORNAMENTS } from './hafez-ornaments'
import { cardBackground } from '../loveCards/love-cards'
import { MOOD_OPTIONS,buildMoodTrend,moodLabelsOf,moodPeriodRange,summarizeMoodRange } from '../../lib/state-normalize'

export default function HomeTab() {
  const { section, setSection, language, profile, tr, data, moodRecords, setData, quoteIndex, savedFortunes, setSavedFortunes, setLoveTab, vaultUrls, stickerDef, stickerArtUrlFor, renderStickerSyncBadge, setMoodTab, nav, isUnreadActivity, recentActivities, unreadActivityCount, activityKindLabel, activityKindIcon, openActivity } = useApp()
  return <>
      <section className="welcome-card home-welcome-banner home-hafiz-banner home-fortune-card">
        <img className="hafez-ornament hafez-ornament-top-start" src={HAFEZ_ORNAMENTS.topStart} alt="" aria-hidden="true" draggable={false}/>
        <img className="hafez-ornament hafez-ornament-top-end" src={HAFEZ_ORNAMENTS.topEnd} alt="" aria-hidden="true" draggable={false}/>
        <img className="hafez-ornament hafez-ornament-bottom-start" src={HAFEZ_ORNAMENTS.bottomStart} alt="" aria-hidden="true" draggable={false}/>
        <img className="hafez-ornament hafez-ornament-bottom-end" src={HAFEZ_ORNAMENTS.bottomEnd} alt="" aria-hidden="true" draggable={false}/>
        <Heart className="home-fortune-watermark" size={64} fill="currentColor" aria-hidden="true"/>
        <div className="home-fortune-topline">
          <div className="home-fortune-heading">{tr('فال امروز ما','Our daily fortune')}</div>
          <div className="home-fortune-signature"><span className="fortune-name-kimia">{tr('کیمیا','Kimia')} 🩷</span><span className="fortune-name-sep" aria-hidden="true">·</span><span className="fortune-name-ramin">🩵 {tr('رامین','Ramin')}</span></div>
        </div>
        <div className="home-fortune-content" key={quoteIndex}>
          <div className="home-fortune-poem" dir={language==='fa'?'rtl':'ltr'}>{(language==='fa'?HAFEZ_FALS[quoteIndex].fa:HAFEZ_FALS[quoteIndex].en).split('\n').map((line,i)=><span key={i} className="hafez-hemistich">{line}</span>)}</div>
          <div className="home-fortune-divider"/>
          <div className="home-fortune-reflection-label">{tr('تفسیر فال','Fortune interpretation')}</div>
          <p className="home-fortune-reflection" dir={language==='fa'?'rtl':'ltr'}>{language==='fa'?HAFEZ_FALS[quoteIndex].reflectionFa:HAFEZ_FALS[quoteIndex].reflectionEn}</p>
        </div>
        <div className="home-fortune-actions">
          <button type="button" className="home-fortune-save" onClick={()=>{const savedKey=quoteIndex;if(savedFortunes.includes(savedKey))return;const poem=HAFEZ_FALS[quoteIndex];const body=(language==='fa'?poem.fa:poem.en)+'\n\n'+tr('تفسیر فال حافظ','Hafez fortune interpretation')+'\n'+(language==='fa'?poem.reflectionFa:poem.reflectionEn);setData(old=>({...old,letters:[{id:crypto.randomUUID(),title:tr('فال حافظ','Hafez fortune'),body,author:profile==='Ramin'?'Ramin':'Kimia',date:localDateKey(new Date()),createdAt:new Date().toISOString()},...(old.letters??[])]}));setSavedFortunes(old=>[...old,savedKey])}}>{savedFortunes.includes(quoteIndex)?<><Check size={15}/>{tr('منتقل شد','Saved')}</>:<><BookHeart size={15}/>{tr('انتقال به دلنوشته','Save to letters')}</>}</button>
        </div>
      </section>
      <div className="section-heading home-page-heading"><div><h2>{nav.find((item) => item.id === section)?.label}</h2></div><span className="today">{new Intl.DateTimeFormat(language === 'fa' ? 'fa-IR' : 'en-CA', { dateStyle: 'full', timeZone:'Asia/Tehran' }).format(new Date())}</span></div>
      <SectionArt kind="home"/><SkyHomeCard language={language} onOpen={()=>setSection('sky')}/>

      <section className="home-sticker-card" aria-label={tr('استیکر عاشقانه‌ی ما','Our love stickers')}>
        <div className="home-sticker-heading"><span aria-hidden="true">💗</span><div><h3>{tr('استیکر عاشقانه‌ی ما','Our love stickers')}</h3><p>{tr('آخرین استیکر کیمیا و رامین، کنار هم','Kimia’s and Ramin’s latest stickers, side by side')}</p></div></div>
        <div className="home-sticker-duo">
          {(['Kimia','Ramin'] as const).map(author=>{ const send=[...(data.stickerSends??[])].filter(item=>item.author===author).sort((a,b)=>String(b.createdAt??'').localeCompare(String(a.createdAt??'')))[0]; const isKimia=author==='Kimia';
            if(!send) return <div key={author} className={'home-sticker-person home-sticker-empty-person '+(isKimia?'author-kimia':'author-ramin')}>
              <span aria-hidden="true">{isKimia?'🩷':'🩵'}</span>
              <p>{isKimia?tr('کیمیا هنوز استیکری نفرستاده؛ اولین استیکر صورتی‌ات رو با جمله‌ی خودت بفرست 🌸','Kimia has not sent a sticker yet; send your first pink sticker with your own words 🌸'):tr('رامین هنوز استیکری نفرستاده؛ اولین استیکر آبی‌ات رو با جمله‌ی خودت بفرست 🩵','Ramin has not sent a sticker yet; send your first blue sticker with your own words 🩵')}</p>
              <small className="home-sticker-meta"><b className={isKimia?'home-sticker-who-kimia':'home-sticker-who-ramin'}>{isKimia?tr('کیمیا','Kimia'):tr('رامین','Ramin')}</b></small>
            </div>;
            const st=stickerDef(send.stickerId); const artUrl=(send.artId ? vaultUrls[send.artId] : undefined) ?? (st ? stickerArtUrlFor(st, send.author) : vaultUrls[send.stickerId]);
            return <figure key={author} className={'home-sticker-person home-sticker-figure author-'+(isKimia?'kimia':'ramin')} style={send.background ? { background: cardBackground(send.background).css } : undefined}>
              {artUrl ? <img className="home-sticker-img" src={artUrl} alt={st?(language==='fa'?st.labelFa:st.labelEn):tr('استیکر عاشقانه','Love sticker')}/> : <span className="home-sticker-emoji" aria-hidden="true">{st?.emoji??'💗'}</span>}
              <figcaption className="home-sticker-caption">{send.caption}</figcaption>
              {!artUrl&&<small className="home-sticker-missing">{tr('عکس خصوصی این استیکر هنوز روی این گوشی نیست؛ تا رسیدنش ایموجی جایگزین دیده می‌شود.','The private image is not on this phone yet; an emoji shows until it arrives.')}</small>}
              <small className="home-sticker-meta"><b className={isKimia?'home-sticker-who-kimia':'home-sticker-who-ramin'}>{isKimia?tr('کیمیا','Kimia'):tr('رامین','Ramin')}</b> · {relativeActivityTime(send.createdAt,language)}</small>
            </figure> })}
        </div>
        {(data.stickerSends??[]).some(send=>!((send.artId ? vaultUrls[send.artId] : undefined) ?? (stickerDef(send.stickerId) ? stickerArtUrlFor(stickerDef(send.stickerId)!, send.author) : vaultUrls[send.stickerId])))&&renderStickerSyncBadge()}
        <button type="button" className="home-sticker-send" onClick={()=>{setLoveTab('cards');setSection('love')}}>{tr('💗 فرستادن استیکر تازه','💗 Send a new sticker')}</button>
      </section>
        <section className="home-activity-card" aria-label={tr('تازه‌های ما','Our latest')}>
        <div className="home-activity-heading"><div><span className="home-activity-icon"><Bell size={16}/></span><div><h3>{tr('تازه‌های ما','Our latest')}</h3><p>{tr('تازه‌ترین خبرها از طرف مقابل','The latest from your partner')}</p></div></div>{unreadActivityCount>0&&<span className="home-activity-count">{language==='fa'?toFaDigits(unreadActivityCount):unreadActivityCount} {tr('فعالیت جدید','new activities')}</span>}</div>
        {recentActivities.length ? <div className="home-activity-list">{recentActivities.map(item=>{const unread=isUnreadActivity(item);return <article key={item.id} className={'home-activity-item '+(item.author==='Kimia'?'author-kimia':'author-ramin')+' '+(unread?'is-unread':'is-read')}><button type="button" className="home-activity-open" onClick={()=>openActivity(item)}><span className="home-activity-kind">{activityKindIcon(item.kind)}</span><span className="home-activity-copy"><strong>{item.title}</strong><small><b className={item.author==='Kimia'?'who-kimia':'who-ramin'}>{item.author==='Kimia'?tr('کیمیا','Kimia'):tr('رامین','Ramin')}</b> · {activityKindLabel(item.kind)}</small></span><time>{relativeActivityTime(item.createdAt,language)}</time>{unread&&<i className="activity-unread-dot" aria-label={tr('خوانده‌نشده','Unread')}/>}</button></article>})}</div> : <div className="home-activity-empty"><Heart size={17}/><span>{tr('فعلاً خبر تازه‌ای نیست؛ همین که طرف مقابل چیزی ثبت کند، اینجا می‌بینی 🌸','No new updates yet; your partner’s next shared moment will appear here 🌸')}</span></div>}
        <button type="button" className="home-activity-view-all" onClick={()=>setSection('activity')}>{tr('مشاهده‌ی همه‌ی تازه‌های ما','View all our latest')} <ChevronLeft size={15}/></button>
      </section>
      <section className="home-relationship-summary home-mood-compact" aria-label={tr('حال دل ما','Our Hearts')} role="button" tabIndex={0} onClick={()=>{setMoodTab('relationship');setSection('mood')}} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();setMoodTab('relationship');setSection('mood')}}}>
        {(()=>{const latest=(owner:'Kimia'|'Ramin')=>moodRecords.filter(m=>m.owner===owner).sort((a,b)=>String(b.createdAt??'').localeCompare(String(a.createdAt??'')))[0];const people=(['Kimia','Ramin'] as const).map(owner=>({owner,record:latest(owner)}));const todayPeople=summarizeMoodRange(moodRecords,moodPeriodRange('day'));const todayScore=todayPeople.every(person=>person.score!==null)?Math.round(todayPeople.reduce((sum,person)=>sum+(person.score??0),0)/2):null;const week=buildMoodTrend(moodRecords,'week');const wavePath=(key:'kimia'|'ramin')=>{const pts=week.map((point,i)=>point[key]===null?null:[week.length===1?50:i*(100/(week.length-1)),28-(point[key] as number)*0.24] as const).filter(Boolean) as (readonly [number,number])[];return pts.map((pt,i)=>(i===0?'M':'L')+pt[0].toFixed(1)+' '+pt[1].toFixed(1)).join(' ')};const feelingChips=(record:typeof people[number]['record'])=>record?moodLabelsOf(record).map(label=>{const option=MOOD_OPTIONS.find(item=>item.label===label);return <span key={label} className="home-mood-feeling"><span aria-hidden="true">{option?.emoji??'💗'}</span>{language==='fa'?label:(option?.en??label)}</span>}):<span className="home-mood-feeling home-mood-empty">{tr('هنوز ثبت نشده','Not shared yet')}</span>;return <>
          <div className="home-mood-compact-top"><span className="home-relationship-icon"><HeartPulse size={18}/></span><h3>{tr('حال دل ما','Our Hearts')}</h3><strong className="home-mood-today-score">{todayScore===null?'—':(language==='fa'?toFaDigits(todayScore):todayScore)}<small>{tr('امتیاز مشترک امروز','Shared score today')}</small></strong></div>
          <div className="home-mood-compact-people">
            {people.map(({owner,record})=><div key={owner} className={'home-mood-compact-person '+(owner==='Kimia'?'kimia':'ramin')}>
              <b>{owner==='Kimia'?'🩷 '+tr('کیمیا','Kimia'):'🩵 '+tr('رامین','Ramin')}</b>
              <div className="home-mood-feelings">{feelingChips(record)}</div>
              <small>{record?relativeActivityTime(record.createdAt,language):tr('در انتظار ثبت','Waiting for check-in')}</small>
            </div>)}
          </div>
          <div className="home-mood-week-wave" aria-label={tr('موج حال این هفته','This week’s mood wave')}>
            <svg viewBox="0 0 100 32" preserveAspectRatio="none" aria-hidden="true"><path className="home-mood-wave-kimia" d={wavePath('kimia')}/><path className="home-mood-wave-ramin" d={wavePath('ramin')}/></svg>
            <span>{tr('موج این هفته','This week')}</span>
          </div>
          <button type="button" className="home-mood-checkin" onClick={e=>{e.stopPropagation();setMoodTab('mine');setSection('mood')}}>{tr('حالم رو ثبت کنم','Check in my mood')}</button>
        </>})()}
      </section>
      <section className="home-album-preview letters-shared-album" aria-label={tr('پیش‌نمایش آلبوم لحظه‌های ما','Shared album preview')}>
        <div className="letters-album-heading"><div><span className="eyebrow">{tr('لحظه‌های دوست‌داشتنی ما','OUR LITTLE MOMENTS')}</span><h5>{tr('خاطرات ما','Our Memories')}</h5></div><Images size={19}/></div>
        {(data.memories??[]).filter(memory=>memory.photos?.length).slice(0,4).length?<div className="letters-polaroid-strip">{(data.memories??[]).filter(memory=>memory.photos?.length).slice(0,4).map((memory,index)=><article className={'letters-polaroid polaroid-tone-'+(index%4)} key={memory.id}><img src={memory.photos![0]} alt={memory.title}/><span>{memory.title}</span></article>)}</div>:<p className="letters-album-empty">{tr('اولین عکس‌های دونفره‌تان را در آلبوم ثبت کنید تا اینجا نمایش داده شوند.','Add your first shared photos to see them featured here.')}</p>}
        <button type="button" className="home-album-view-all" onClick={()=>setSection('memories')}>{tr('مشاهده همه','View all')} <ChevronLeft size={15}/></button>
      </section>
      
    </>
}
