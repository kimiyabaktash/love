import SectionArt from '../../components/SectionArt'
import { useApp } from '../../app/AppContext'
import { relativeActivityTime } from '../../app/helpers'
import { BUILDER_MOODS,BUILDER_TEXTS,backgroundsFor,cardBackground,readyCardsInSection } from './love-cards'
import { type StickerDef } from './sticker-manifest'
import { STICKER_SECTIONS,stickersInSection } from './sticker-text'

export default function LoveCardsTab() {
  const { setSection, language, profile, tr, data, loveTab, setLoveTab, builderOpen, setBuilderOpen, builderOwner, setBuilderOwner, builderMood, setBuilderMood, builderText, setBuilderText, builderBackground, setBuilderBackground, selectedStickerId, setSelectedStickerId, stickerCaption, setStickerCaption, giftStickerId, setGiftStickerId, giftRevealed, setGiftRevealed, giftEditMode, setGiftEditMode, giftForm, setGiftForm, stickerFavorites, setStickerFavorites, vaultUrls, stickerSection, setStickerSection, vaultNotice, vaultBusy, stickerRecent, allStickers, stickerDef, giftOptionsList, saveGiftOption, deleteGiftOption, restoreGiftDefaults, vaultCount, hasKimiaArt, hasRaminArt, sectionSender, stickerArtIdFor, stickerArtUrlFor, renderKimiaArtPicker, renderRaminArtPicker, renderStickerSyncStatus, renderStickerSyncBadge, openStickerTextEditor, renderStickerTextEditor, handleVaultImport, handleVaultExport, handleVaultDelete, sendSticker, builderArtId, builderCaption, saveBuilderCard, resetBuilder, saveBuilderText, setSyncNotice } = useApp()
  return <section className="love-sticker-studio love-cards-studio" id="love-sticker-studio" dir={language==='fa'?'rtl':'ltr'}>
        <div className="sticker-studio-heading sticker-studio-heading-compact"><h4>{tr('هدیه‌های عاشقانه','Love Gifts')}</h4></div><SectionArt kind="gifts"/>
        <div className="love-subtabs" role="tablist" aria-label={tr('بخش‌های کارت‌های عشق','Love card sections')}>
          <button type="button" role="tab" aria-selected={loveTab==='cards'} className={'love-subtab'+(loveTab==='cards'?' active':'')} onClick={()=>setLoveTab('cards')}>💗 {tr('کارت‌ها','Cards')}</button>
          <button type="button" role="tab" aria-selected={loveTab==='vault'} className={'love-subtab'+(loveTab==='vault'?' active':'')} onClick={()=>setLoveTab('vault')}>🔒 {tr('استیکرها','Stickers')}</button>
          <button type="button" role="tab" aria-selected={loveTab==='gift'} className={'love-subtab'+(loveTab==='gift'?' active':'')} onClick={()=>setLoveTab('gift')}>{tr('کارت سورپرایز 🎁','Surprise card 🎁')}</button>
        </div>
        {loveTab==='gift' && <div className="surprise-card-section">{(() => { const gift = giftOptionsList.find(o => o.id === giftStickerId) ?? giftOptionsList[0]; return <>
        <div className="sticker-gift-head"><span>{tr('کارت سورپرایز 🎁','Surprise card 🎁')}</span><button type="button" className={'gift-edit-toggle'+(giftEditMode?' active':'')} aria-pressed={giftEditMode} onClick={()=>{setGiftEditMode(v=>!v);setGiftForm(null)}}>✏️ {giftEditMode?tr('تمام شد','Done'):tr('ویرایش گزینه‌ها','Edit options')}</button></div>
        {giftOptionsList.length===0?<div className="gift-empty"><p>{tr('همه‌ی گزینه‌ها حذف شده‌اند.','All options are deleted.')}</p><button type="button" className="gift-restore" onClick={restoreGiftDefaults}>↩️ {tr('برگرداندن گزینه‌های پیش‌فرض','Restore default options')}</button></div>:<>
        <div className="sticker-gift-chooser" role="group" aria-label={tr('انتخاب کارت سورپرایز','Choose the surprise card')}>
          {giftOptionsList.map(st=><span key={st.id} className={'sticker-gift-chip'+(gift&&gift.id===st.id?' active':'')}><button type="button" className="sticker-gift-option" aria-pressed={!!gift&&gift.id===st.id} onClick={()=>{setGiftStickerId(st.id);setGiftRevealed(false)}}>{st.emoji} {language==='fa'?st.labelFa:st.labelEn}</button>{giftEditMode&&<><button type="button" className="gift-chip-action" aria-label={tr('ویرایش ','Edit ')+(language==='fa'?st.labelFa:st.labelEn)} onClick={()=>setGiftForm({id:st.id,emoji:st.emoji,label:language==='fa'?st.labelFa:st.labelEn,caption:language==='fa'?st.captionFa:st.captionEn})}>✏️</button><button type="button" className="gift-chip-action" aria-label={tr('حذف ','Delete ')+(language==='fa'?st.labelFa:st.labelEn)} onClick={()=>deleteGiftOption(st.id,st.custom)}>🗑️</button></>}</span>)}
        </div>
        {giftEditMode&&<div className="gift-edit-bar"><button type="button" className="gift-add" onClick={()=>setGiftForm({id:null,emoji:'🎁💗',label:'',caption:''})}>＋ {tr('افزودن سورپرایز','Add a surprise')}</button><button type="button" className="gift-restore" onClick={restoreGiftDefaults}>↩️ {tr('برگرداندن پیش‌فرض‌ها','Restore defaults')}</button></div>}
        {giftForm&&<div className="gift-form">
          <label>{tr('ایموجی','Emoji')}<input value={giftForm.emoji} maxLength={12} onChange={e=>setGiftForm({...giftForm,emoji:e.target.value})} aria-label={tr('ایموجی سورپرایز','Surprise emoji')}/></label>
          <label>{tr('نام سورپرایز','Surprise name')}<input value={giftForm.label} maxLength={60} onChange={e=>setGiftForm({...giftForm,label:e.target.value})} placeholder={tr('مثلاً چای و شعرخوانی دونفره','e.g. Tea and poetry together')} aria-label={tr('نام سورپرایز','Surprise name')}/></label>
          <label className="gift-form-caption">{tr('متن روی کارت (اختیاری)','Card text (optional)')}<textarea value={giftForm.caption} maxLength={180} rows={2} onChange={e=>setGiftForm({...giftForm,caption:e.target.value})} placeholder={tr('وقتی کارت باز شود چه بنویسد؟','What should the opened card say?')} aria-label={tr('متن روی کارت','Card text')}/></label>
          <div className="gift-form-actions"><button type="button" className="gift-save" disabled={!giftForm.label.trim()} onClick={saveGiftOption}>{tr('ذخیره','Save')}</button><button type="button" className="gift-cancel" onClick={()=>setGiftForm(null)}>{tr('لغو','Cancel')}</button></div>
        </div>}
        {gift&&<><button type="button" className={'scratch-gift-card'+(giftRevealed?' is-revealed':'')} aria-expanded={giftRevealed} onClick={()=>setGiftRevealed(v=>!v)}>
          <span className="gift-ribbon" aria-hidden="true">♡∞</span>
          <small>{tr('کارت سورپرایز دونفره','A SURPRISE FOR TWO')}</small>
          {giftRevealed && stickerArtUrlFor(gift, profile) && <img className="scratch-gift-img" src={stickerArtUrlFor(gift, profile)} alt={language==='fa'?gift.labelFa:gift.labelEn}/>}<strong>{giftRevealed ? (language==='fa'?gift.captionFa:gift.captionEn) : tr('یک سورپرایز پنهان برای تو 🎁','A hidden surprise for you 🎁')}</strong>
          <em>{tr(profile==='Kimia'?'برای رامین':'برای کیمیا',profile==='Kimia'?'For Ramin':'For Kimia')}{giftRevealed?' · '+tr('با عشق، از طرف '+(profile==='Kimia'?'کیمیا':'رامین'),'with love from '+(profile==='Kimia'?'Kimia':'Ramin')):''}</em>
          <span className="scratch-hint">{giftRevealed?tr('برای پنهان کردن دوباره لمس کن','Tap to hide again'):tr('برای آشکار شدن پیام لمس کن','Tap to reveal')}</span>
        </button>
        {giftRevealed&&<button type="button" className="sticker-send-gift" onClick={()=>sendSticker(gift.id, language==='fa'?gift.captionFa:gift.captionEn, true)}>{tr('🎁 فرستادن این سورپرایز برای '+(profile==='Kimia'?'رامین':'کیمیا'),'🎁 Send this surprise to '+(profile==='Kimia'?'Ramin':'Kimia'))}</button>}</>}
        </>}
        </> })()}</div>}
        {loveTab==='vault' && <div className="sticker-vault">
          <div className="sticker-vault-head"><strong>🔒 {tr('صندوقچه‌ی خصوصی استیکرها','Private sticker vault')}</strong><span>{vaultCount ? tr(`${vaultCount.toLocaleString('fa-IR')} استیکر روی این گوشی` ,`${vaultCount} stickers on this phone`) : tr('هنوز استیکری روی این گوشی نیست','No stickers on this phone yet')}</span></div>
          <p>{tr('پک خصوصی استیکرها را فقط یک بار روی یک گوشی وارد کن؛ بعد از آن، استیکرها از فضای خصوصی مشترک خودکار و امن به گوشی همسرت می‌رسند و او لازم نیست فایل پک را وارد کند. هیچ تصویری وارد سایت یا فضای عمومی نمی‌شود. اگر اتصال خصوصی هنوز فعال نیست، استیکرها روی همین گوشی امن می‌مانند و پس از اتصال، بارگذاری خودکار ادامه پیدا می‌کند.','Import the private sticker pack once on one phone; after that, stickers reach your partner automatically and safely through your private shared space, with no pack import needed. No image ever enters the public site. If the private connection is not active yet, stickers stay safe on this phone and upload automatically once connected.')}</p>
          {renderStickerSyncStatus()}
          <p className="sticker-vault-steps">{tr('اگر همگام‌سازی کامل نشد، صاحب اسکریپت گوگل فقط یک بار کد تازه‌ی docs/apps-script/Code.gs را جایگزین کند و بعد Deploy ← Manage deployments ← Edit ← Version: New version را بزند. آدرس و کلید عوض نمی‌شوند؛ بعد «تلاش دوباره» را بزن.','If sync does not finish, the Google script owner replaces the code with the new docs/apps-script/Code.gs once, then chooses Deploy ← Manage deployments ← Edit ← Version: New version. The address and key stay the same; then tap Retry.')}</p>
          <div className="sticker-vault-actions">
            <label className="sticker-vault-btn">{vaultBusy ? tr('در حال انجام…','Working…') : tr('📦 انتخاب فایل پک','📦 Choose pack file')}<input type="file" accept=".zip,application/zip" disabled={vaultBusy} onChange={e=>{void handleVaultImport(e.target.files,'pack');e.currentTarget.value=''}}/></label>
            <label className="sticker-vault-btn soft">{tr('🖼️ انتخاب عکس‌ها','🖼️ Choose images')}<input type="file" accept="image/*" multiple disabled={vaultBusy} onChange={e=>{void handleVaultImport(e.target.files,'images');e.currentTarget.value=''}}/></label>
            <button type="button" className="sticker-vault-btn soft" disabled={vaultBusy||!vaultCount} onClick={()=>void handleVaultExport()}>{tr('ساختن پشتیبان خصوصی پک','Export private backup pack')}</button>
          </div>
          {vaultNotice&&<p className="sticker-vault-notice" role="status">{vaultNotice}</p>}
          {renderKimiaArtPicker()}{renderRaminArtPicker()}
        </div>}
        {loveTab==='cards' && <>
        <div className="sticker-section-tabs" role="tablist" aria-label={tr('بخش فرستنده‌ی کارت‌ها','Card sender sections')}>
          {STICKER_SECTIONS.map(sec=><button type="button" role="tab" key={sec.id} aria-selected={stickerSection===sec.id} className={'sticker-section-tab section-'+sec.id.toLowerCase()+(stickerSection===sec.id?' active':'')} onClick={()=>{setStickerSection(sec.id);setSelectedStickerId(null)}}>{sec.emoji} {language==='fa'?sec.fa:sec.en}</button>)}
        </div>
        {renderStickerSyncBadge()}
        {stickerSection==='both' && <p className="sticker-shared-note">{tr('💗 استیکر دونفره بعداً ساخته می‌شود.','💗 The couple sticker will be made later.')}</p>}
        {(stickerSection==='Kimia' || (stickerSection==='both' && profile==='Kimia')) ? (hasKimiaArt ? renderKimiaArtPicker() : <div className="sticker-art-import-hint"><span>{tr('استیکرهای کیمیا هنوز نرسیده‌اند.','Kimia’s stickers have not arrived yet.')}</span><button type="button" onClick={()=>setLoveTab('vault')}>{tr('تب استیکرها','Stickers tab')}</button></div>) : null}
        {(stickerSection==='Ramin' || (stickerSection==='both' && profile==='Ramin')) ? (hasRaminArt ? renderRaminArtPicker() : <div className="sticker-art-import-hint sticker-art-import-hint-ramin"><span>{tr('استیکرهای رامین هنوز نرسیده‌اند.','Ramin’s stickers have not arrived yet.')}</span></div>) : null}
        {renderStickerTextEditor()}
                {(() => { const favChips = stickerFavorites.map(id=>stickerDef(id)).filter((st): st is StickerDef => !!st).slice(0,8); const recentChips = stickerRecent.map(id=>stickerDef(id)).filter((st): st is StickerDef => !!st).slice(0,6); return (favChips.length||recentChips.length) ? <div className="ready-card-rows">
          {favChips.length>0&&<div className="ready-card-row"><small>⭐ {tr('علاقه‌مندی‌های ما','Our favorites')}</small><div>{favChips.map(st=><button type="button" key={st.id} aria-label={language==='fa'?st.captionFa:st.captionEn} onClick={()=>{setStickerSection(st.owner);setSelectedStickerId(st.id);setStickerCaption(language==='fa'?st.captionFa:st.captionEn)}}>{st.emoji} {language==='fa'?st.captionFa:st.captionEn}</button>)}</div></div>}
          {recentChips.length>0&&<div className="ready-card-row"><small>🕘 {tr('تازه استفاده‌شده','Recently used')}</small><div>{recentChips.map(st=><button type="button" key={st.id} aria-label={language==='fa'?st.captionFa:st.captionEn} onClick={()=>{setStickerSection(st.owner);setSelectedStickerId(st.id);setStickerCaption(language==='fa'?st.captionFa:st.captionEn)}}>{st.emoji} {language==='fa'?st.captionFa:st.captionEn}</button>)}</div></div>}
        </div> : null })()}
        {(() => { const readyIds = new Set(readyCardsInSection(stickerSection).map(c=>c.id)); const customIds = new Set((data.customLoveCards ?? []).filter(c=>c.owner===stickerSection).map(c=>c.id)); const visible = stickersInSection(allStickers, stickerSection).filter(st=>readyIds.has(st.id)||customIds.has(st.id)); return visible.length ? <div className="sticker-grid">
          {visible.map(st=>{ const fav = stickerFavorites.includes(st.id); const artUrl = stickerArtUrlFor(st, sectionSender(stickerSection)); return <div key={st.id} className={'sticker-tile owner-'+st.owner.toLowerCase()+(artUrl?' has-sticker':'')+(selectedStickerId===st.id?' selected':'')}>
            <button type="button" className="sticker-tile-main" aria-pressed={selectedStickerId===st.id} aria-label={(language==='fa'?st.labelFa:st.labelEn)+' — '+tr('انتخاب برای فرستادن','select to send')} onClick={()=>{setSelectedStickerId(st.id);setStickerCaption(language==='fa'?st.captionFa:st.captionEn)}}>
              {artUrl ? <img className="sticker-tile-img" src={artUrl} alt={language==='fa'?st.labelFa:st.labelEn}/> : <span className="sticker-tile-emoji" aria-hidden="true">{st.emoji}</span>}
              <small className="sticker-tile-caption">{language==='fa'?st.captionFa:st.captionEn}</small>
            </button>
            <button type="button" className="sticker-edit-text" aria-label={tr('ویرایش متن زیر استیکر ','Edit text under sticker ')+(language==='fa'?st.labelFa:st.labelEn)} title={tr('ویرایش متن زیر استیکر','Edit text under sticker')} onClick={()=>openStickerTextEditor(st)}>✏️</button>
            <button type="button" className={'sticker-fav'+(fav?' active':'')} aria-pressed={fav} aria-label={tr(fav?'حذف از علاقه‌مندی‌ها':'افزودن به علاقه‌مندی‌ها',fav?'Remove from favorites':'Add to favorites')} onClick={()=>setStickerFavorites(old=>fav?old.filter(id=>id!==st.id):[...old,st.id])}>{fav?'⭐':'☆'}</button>
          </div> })}
        </div> : <p className="sticker-empty">{tr('هنوز کارتی نیست؛ با «ساخت کارت تازه» بساز ✨','No cards yet; make one with “Make a new card” ✨')}</p> })()}
        {selectedStickerId && (() => { const st = stickerDef(selectedStickerId); if (!st) return null; const artId = stickerArtIdFor(st, st.owner==='both' ? profile : st.owner); const artUrl = artId ? vaultUrls[artId] : undefined; return <div className="sticker-composer">
          <div className="sticker-composer-head">
            <button type="button" className="sticker-composer-close" aria-label={tr('بستن','Close')} onClick={()=>setSelectedStickerId(null)}>×</button></div>
          <figure className="sticker-composer-preview">
            {artUrl ? <img className="sticker-composer-preview-img" src={artUrl} alt=""/> : <span className="sticker-composer-preview-emoji" aria-hidden="true">{st.emoji}</span>}
            <figcaption className="sticker-composer-preview-caption">{stickerCaption.trim()||(language==='fa'?st.captionFa:st.captionEn)}</figcaption>
          </figure>
          <label className="sticker-caption-label">{tr('جمله‌ی تو زیر استیکر','Your words under the sticker')}
            <input value={stickerCaption} onChange={e=>setStickerCaption(e.target.value)} maxLength={140} placeholder={tr('جمله‌ات رو زیر استیکر بنویس…','Write your words under the sticker…')}/></label>
          <button type="button" className="sticker-action-soft sticker-composer-edit-text" onClick={()=>openStickerTextEditor(st)}>✏️ {tr('ویرایش متن زیر استیکر','Edit text under sticker')}</button>
          <div className="sticker-composer-actions">
            <button type="button" className="sticker-action-send" disabled={!stickerCaption.trim()} onClick={()=>{sendSticker(st.id, stickerCaption.trim(), false, { artId: artId ?? undefined, owner: st.owner });setSelectedStickerId(null);setStickerCaption('');setSection('home')}}>{tr('💗 فرستادن در اپ','💗 Send in app')}</button>
            <button type="button" className="sticker-action-soft" onClick={()=>{void navigator.clipboard?.writeText(stickerCaption);setSyncNotice(tr('متن کارت کپی شد ✓','Card text copied ✓'))}}>{tr('کپی متن','Copy text')}</button>
            <button type="button" className="sticker-action-soft" onClick={async ()=>{ const url=artUrl; if (url && navigator.share) { try { const blob=await (await fetch(url)).blob(); const file=new File([blob], (artId ?? st.id)+'.'+(blob.type==='image/webp'?'webp':'png'), {type:blob.type}); if (navigator.canShare?.({files:[file]})) { await navigator.share({files:[file], text:stickerCaption}); return } } catch { /* fall through */ } } if (navigator.share) { void navigator.share({ text: stickerCaption }).catch(()=>{}) } else { void navigator.clipboard?.writeText(stickerCaption); setSyncNotice(tr('متن کارت کپی شد ✓','Card text copied ✓')) } }}>{tr('اشتراک‌گذاری','Share')}</button>
            {artId&&<button type="button" className="sticker-action-soft danger" onClick={()=>void handleVaultDelete(artId)}>{tr('حذف این استیکر از هر دو گوشی','Delete this sticker from both phones')}</button>}
          </div>
        </div> })()}
        {(data.stickerSends??[]).length>0&&<div className="sticker-recent"><h5>{tr('آخرین کارت‌های عشق','Latest love cards')}</h5>
          {(data.stickerSends??[]).slice(0,3).map(send=>{ const st=stickerDef(send.stickerId); const artUrl = (send.artId ? vaultUrls[send.artId] : undefined) ?? (st ? stickerArtUrlFor(st, send.author) : vaultUrls[send.stickerId]); return <p key={send.id} className={'sticker-recent-row author-'+send.author.toLowerCase()}>{artUrl ? <img className="sticker-recent-img" src={artUrl} alt=""/> : <span aria-hidden="true">{st?.emoji??'💗'}</span>}<span>{send.caption}{!artUrl&&<small className="sticker-missing-note">{tr('عکس خصوصی این استیکر هنوز روی این گوشی نیست','Private image not on this phone yet')}</small>}</span><small>{send.author==='Kimia'?tr('کیمیا','Kimia'):tr('رامین','Ramin')} · {relativeActivityTime(send.createdAt,language)}</small></p> })}
        </div>}
        <button type="button" className="builder-open-button" aria-expanded={builderOpen} aria-controls="card-builder" onClick={()=>{const next=!builderOpen;setBuilderOpen(next);if(next)window.setTimeout(()=>document.getElementById('card-builder')?.scrollIntoView({behavior:'smooth',block:'start'}),60)}}>{builderOpen?tr('بستن ساخت کارت','Close card maker'):tr('ساخت کارت تازه ✨','Make a new card ✨')}</button>
        </>}

        {loveTab==='cards' && builderOpen && <div className="card-builder" id="card-builder">
          <div className="builder-step"><strong>۱ · {tr('کارت از طرف کیست؟','Who is the card from?')}</strong>
            <div className="sticker-section-tabs" role="tablist" aria-label={tr('فرستنده‌ی کارت','Card sender')}>
              {STICKER_SECTIONS.map(sec=><button type="button" role="tab" key={sec.id} aria-selected={builderOwner===sec.id} className={'sticker-section-tab section-'+sec.id.toLowerCase()+(builderOwner===sec.id?' active':'')} onClick={()=>{setBuilderOwner(sec.id);setBuilderBackground(sec.id==='Kimia'?'kimia-pink':sec.id==='Ramin'?'ramin-sky':'both-love')}}>{sec.emoji} {sec.id==='both'?tr('مشترک','Shared'):language==='fa'?sec.fa.replace('کارت‌های ',''):sec.en.replace('’s cards','')}</button>)}
            </div>
            {builderOwner==='both' && <p className="sticker-shared-note">{tr('💗 استیکر دونفره بعداً ساخته می‌شود.','💗 The couple sticker will be made later.')}</p>}
          </div>
          <div className="builder-step"><strong>۲ · {tr('استیکر را انتخاب کن','Choose the sticker')}</strong>
            {(builderOwner==='Kimia'||(builderOwner==='both'&&profile==='Kimia')) ? renderKimiaArtPicker() : renderRaminArtPicker()}
            <div className="builder-moods" role="group" aria-label={tr('حالت استیکر','Sticker mood')}>
              {BUILDER_MOODS.map(m=>{ const artId=builderArtId(builderOwner,m.id); const url=artId?vaultUrls[artId]:undefined; return <button type="button" key={m.id} aria-pressed={builderMood===m.id} className={'builder-mood'+(builderMood===m.id?' active':'')} onClick={()=>setBuilderMood(m.id)}>{url?<img src={url} alt=""/>:<span aria-hidden="true">{m.emoji}</span>}<small>{language==='fa'?m.fa:m.en}</small></button> })}
            </div>
            {!builderArtId(builderOwner,builderMood) && <p className="builder-missing">{tr('استیکر هنوز نرسیده؛ فعلاً ایموجی دیده می‌شود.','The sticker has not arrived yet; an emoji shows for now.')}</p>}
          </div>
          <div className="builder-step"><strong>۳ · {tr('متن زیر استیکر','Text under the sticker')}</strong>
            <div className="builder-texts">
              {BUILDER_TEXTS.map(t=><button type="button" key={t.fa} className={builderText===(language==='fa'?t.fa:t.en)?'active':''} onClick={()=>setBuilderText(language==='fa'?t.fa:t.en)}>{language==='fa'?t.fa:t.en}</button>)}
              {(data.savedCardTexts ?? []).slice(0,8).map(t=><button type="button" key={t.id} className={'saved'+(builderText===t.text?' active':'')} onClick={()=>setBuilderText(t.text)}>💾 {t.text}</button>)}
            </div>
            <textarea className="builder-text-input" value={builderText} maxLength={180} rows={2} onChange={e=>setBuilderText(e.target.value)} placeholder={tr('یا متن دلخواهت را اینجا بنویس…','Or write your own text here…')} aria-label={tr('متن دلخواه زیر استیکر','Your text under the sticker')}/>
            <button type="button" className="builder-save-text" disabled={!builderCaption} onClick={saveBuilderText}>💾 {tr('ذخیره‌ی این متن برای بعد','Save this text for later')}</button>
          </div>
          <div className="builder-step"><strong>۴ · {tr('رنگ کارت','Card color')}</strong>
            <div className="builder-backgrounds" role="group" aria-label={tr('رنگ پس‌زمینه‌ی کارت','Card background color')}>
              {backgroundsFor(builderOwner).map(bg=><button type="button" key={bg.id} aria-pressed={builderBackground===bg.id} className={builderBackground===bg.id?'active':''} style={{background:bg.css}} onClick={()=>setBuilderBackground(bg.id)}><span>{language==='fa'?bg.fa:bg.en}</span></button>)}
            </div>
          </div>
          <div className="builder-step"><strong>۵ · {tr('پیش‌نمایش و ارسال','Preview & send')}</strong>
            <figure className="builder-preview" style={{background:cardBackground(builderBackground).css}}>
              {(() => { const artId=builderArtId(builderOwner,builderMood); const url=artId?vaultUrls[artId]:undefined; return url?<img src={url} alt=""/>:<span className="builder-preview-emoji" aria-hidden="true">{BUILDER_MOODS.find(m=>m.id===builderMood)?.emoji}</span> })()}
              <figcaption>{builderCaption||tr('متنت اینجا، زیر استیکر، دیده می‌شود…','Your text will appear here, under the sticker…')}</figcaption>
            </figure>
            <div className="builder-actions">
              <button type="button" className="builder-send" disabled={!builderCaption} onClick={()=>saveBuilderCard(true)}>💗 {tr('ارسال برای '+(profile==='Kimia'?'رامین':'کیمیا'),'Send to '+(profile==='Kimia'?'Ramin':'Kimia'))}</button>
              <button type="button" disabled={!builderCaption} onClick={()=>saveBuilderCard(false)}>⭐ {tr('ذخیره در علاقه‌مندی‌ها','Save to favorites')}</button>
              <button type="button" onClick={resetBuilder}>✨ {tr('ساخت کارت تازه','Make a new card')}</button>
            </div>
          </div>
        </div>}
      </section>
}
