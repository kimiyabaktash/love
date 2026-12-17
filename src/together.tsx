import { useEffect, useState } from 'react'
import type { LocalState, LongingEnvelope, SilentMoment } from './types'
import { moonPhase } from './sky-love'

// 1.0.347.0 — held proposals 11, 12, 13:
// 11 «کنار هم، حتی در سکوت» in حال دل ما — one tap, no reply required.
// 12 «پاکت‌های دلتنگی ما» in نامه و دلنوشته — sealed until opened; opening
//    one adds a star to آسمان عشق.
// 13 «آسمان امشب ما» in آسمان عشق — their shared decorative sky with an
//    animated aurora; NOT a real aurora forecast or live weather claim.
// Records are keyed arrays in the shared state, so the existing record
// merge syncs them; an offline partner sees them on the next sync.

type Person = 'Kimia' | 'Ramin'
type Update = (fn: (state: LocalState) => LocalState) => void
type Props = { data: LocalState; profile: Person; language: 'fa' | 'en'; update: Update }

const partnerOf = (p: Person): Person => p === 'Kimia' ? 'Ramin' : 'Kimia'
const nameOf = (p: Person, fa: boolean) => p === 'Kimia' ? (fa ? 'کیمیا' : 'Kimia') : (fa ? 'رامین' : 'Ramin')
const heartOf = (p: Person) => p === 'Kimia' ? '🩷' : '🩵'
const whenText = (iso: string, fa: boolean) => new Intl.DateTimeFormat(fa ? 'fa-IR' : 'en-CA', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(new Date(iso))

export const latestSilentFromPartner = (moments: SilentMoment[] | undefined, profile: Person) =>
  (moments ?? []).filter(m => m.author !== profile).slice().sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0] ?? null
export const openedEnvelopeStars = (envelopes: LongingEnvelope[] | undefined) =>
  (envelopes ?? []).filter(e => e.openedAt).slice().sort((a, b) => (a.openedAt ?? '').localeCompare(b.openedAt ?? ''))

export function SilentTogetherCard({ data, profile, language, update }: Props) {
  const fa = language === 'fa'
  const tr = (a: string, b: string) => fa ? a : b
  const [notice, setNotice] = useState('')
  const moments = (data.silentMoments ?? []).slice().sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  const latestPartner = latestSilentFromPartner(data.silentMoments, profile)
  const partner = partnerOf(profile)

  const send = () => {
    update(old => ({ ...old, silentMoments: [{ id: crypto.randomUUID(), author: profile, createdAt: new Date().toISOString() }, ...(old.silentMoments ?? [])] }))
    setNotice(tr('بی‌صدا کنارش نشستی 💗 وقتی گوشی‌اش همگام شود، همین کارت را می‌بیند؛ جوابی لازم نیست.', 'You sat beside them quietly 💗 They will see this card when their phone syncs; no reply needed.'))
  }
  const heartBack = (moment: SilentMoment) => {
    update(old => ({ ...old, silentMoments: (old.silentMoments ?? []).map(m => m.id === moment.id ? { ...m, heartBackBy: profile, heartBackAt: new Date().toISOString() } : m) }))
  }

  return <section className="tg-silent" aria-label={tr('کنار هم، حتی در سکوت', 'Together, even in silence')}>
    <h4>🤍 {tr('کنار هم، حتی در سکوت', 'Together, even in silence')}</h4>
    {latestPartner
      ? <div className={'tg-silent-partner ' + (latestPartner.author === 'Kimia' ? 'is-kimia' : 'is-ramin')}>
          <p>{heartOf(latestPartner.author)} <b>{nameOf(latestPartner.author, fa)}</b> {tr('همین حالا بی‌صدا کنارته', 'is quietly beside you right now')}</p>
          <small>{whenText(latestPartner.createdAt, fa)} · {tr('جوابی لازم نیست؛ فقط بدان کنارته 💗', 'No reply needed; just know they are here 💗')}</small>
          {latestPartner.heartBackBy === profile
            ? <p className="tg-heart-done">💗 {tr('قلبت رسید', 'Your heart reached them')}</p>
            : <button type="button" className="soft-button" onClick={() => heartBack(latestPartner)}>💗 {tr('یک قلب برگردانم', 'Send a heart back')}</button>}
        </div>
      : <p className="tg-empty">{tr('هنوز لحظه‌ی سکوتی نرسیده؛ اولینش را تو بفرست 🤍', 'No silent moment yet; send the first one 🤍')}</p>}
    <button type="button" className="primary-button tg-silent-send" onClick={send}>🤍 {tr('کنارتم، حتی در سکوت', 'I’m beside you, even in silence')}</button>
    {notice && <p className="tg-notice" role="status">{notice}</p>}
    {moments.length > 0 && <details className="tg-history"><summary>{tr('لحظه‌های سکوت اخیر', 'Recent silent moments')}</summary>
      <ul>{moments.slice(0, 8).map(m => <li key={m.id}>
        <span>{heartOf(m.author)} {nameOf(m.author, fa)} {tr('بی‌صدا کنار', 'quietly beside')} {nameOf(partnerOf(m.author), fa)} {tr('نشست', '')}{m.heartBackBy ? ' · 💗' : ''}</span>
        <small>{whenText(m.createdAt, fa)}</small>
      </li>)}</ul>
    </details>}
    <span hidden>{partner}</span>
  </section>
}

export function LongingEnvelopes({ data, profile, language, update }: Props) {
  const fa = language === 'fa'
  const tr = (a: string, b: string) => fa ? a : b
  const [formOpen, setFormOpen] = useState(false)
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [notice, setNotice] = useState('')
  const envelopes = (data.longingEnvelopes ?? []).slice().sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  const partner = partnerOf(profile)

  const seal = () => {
    if (!title.trim() || !body.trim()) return
    update(old => ({ ...old, longingEnvelopes: [{ id: crypto.randomUUID(), title: title.trim().slice(0, 120), body: body.trim().slice(0, 2000), author: profile, createdAt: new Date().toISOString() }, ...(old.longingEnvelopes ?? [])] }))
    setTitle(''); setBody(''); setFormOpen(false)
    setNotice(tr('پاکتت مهر شد 💌 وقتی دلش تنگ شد، بازش می‌کند و یک ستاره به آسمان عشق اضافه می‌شود ⭐', 'Your envelope is sealed 💌 When they miss you and open it, a star joins the Sky of Love ⭐'))
  }
  const open = (envelope: LongingEnvelope) => {
    update(old => ({ ...old, longingEnvelopes: (old.longingEnvelopes ?? []).map(e => e.id === envelope.id && !e.openedAt ? { ...e, openedAt: new Date().toISOString(), openedBy: profile } : e) }))
  }
  const remove = (envelope: LongingEnvelope) => {
    if (!window.confirm(tr('این پاکت دلتنگی حذف شود؟', 'Delete this longing envelope?'))) return
    update(old => ({ ...old, longingEnvelopes: (old.longingEnvelopes ?? []).filter(e => e.id !== envelope.id) }))
  }

  return <section className="tg-envelopes" aria-label={tr('پاکت‌های دلتنگی ما', 'Our longing envelopes')}>
    <h4>💌 {tr('پاکت‌های دلتنگی ما', 'Our longing envelopes')}</h4>
    <p className="tg-sub">{tr('برای لحظه‌ای که دلتنگ هم می‌شویم؛ پاکت بسته می‌ماند تا همان لحظه باز شود و ستاره‌اش به آسمان عشق برود ⭐', 'For the moment we miss each other; the envelope stays sealed until then, and its star joins the Sky of Love ⭐')}</p>
    <button type="button" className="primary-button" onClick={() => setFormOpen(v => !v)}>💌 {tr('یک پاکت برای ' + nameOf(partner, fa) + ' مهر کنم', 'Seal an envelope for ' + nameOf(partner, fa))}</button>
    {formOpen && <div className="tg-form">
      <label>{tr('عنوان پاکت', 'Envelope title')}<input value={title} onChange={e => setTitle(e.target.value)} maxLength={120} placeholder={tr('مثلاً: وقتی دلتنگ آغوشم شدی…', 'e.g. When you miss my hug…')} /></label>
      <label>{tr('متن داخل پاکت', 'Message inside')}<textarea value={body} onChange={e => setBody(e.target.value)} maxLength={2000} rows={4} placeholder={tr('حرف دلت را همین‌جا بنویس…', 'Write from your heart…')} /></label>
      <div className="tg-form-actions">
        <button type="button" className="primary-button" disabled={!title.trim() || !body.trim()} onClick={seal}>{tr('مهر کردن پاکت 💌', 'Seal the envelope 💌')}</button>
        <button type="button" className="soft-button" onClick={() => setFormOpen(false)}>{tr('بستن', 'Close')}</button>
      </div>
    </div>}
    {notice && <p className="tg-notice" role="status">{notice}</p>}
    {envelopes.length === 0
      ? <p className="tg-empty">{tr('هنوز پاکتی مهر نشده؛ اولین پاکت دلتنگی را تو بنویس 💌', 'No envelope sealed yet; write the first one 💌')}</p>
      : <div className="tg-envelope-list">{envelopes.map(e => {
          const mine = e.author === profile
          const opened = !!e.openedAt
          return <article key={e.id} className={'tg-envelope ' + (e.author === 'Kimia' ? 'is-kimia' : 'is-ramin') + (opened ? ' is-open' : ' is-sealed')}>
            <div className="tg-envelope-head">
              <span aria-hidden="true">{opened ? '💌' : '✉️'}</span>
              <div><b>{e.title}</b><small>{heartOf(e.author)} {tr('از', 'From')} {nameOf(e.author, fa)} · {whenText(e.createdAt, fa)}</small></div>
              {mine && <button type="button" className="tg-mini danger" onClick={() => remove(e)}>{tr('حذف', 'Delete')}</button>}
            </div>
            {opened
              ? <><p className="tg-envelope-body">{e.body}</p>
                  <small className="tg-envelope-star">⭐ {tr('باز شد و ستاره‌اش در آسمان عشق است', 'Opened; its star is in the Sky of Love')} · {whenText(e.openedAt!, fa)}</small></>
              : mine
                ? <p className="tg-sealed-note">{tr('مهرشده و منتظر لحظه‌ی دلتنگی ' + nameOf(partner, fa) + ' است 💌', 'Sealed, waiting for ' + nameOf(partner, fa) + '’s missing-you moment 💌')}</p>
                : <><p className="tg-sealed-note">{tr('یک پاکت مهرشده برای لحظه‌ی دلتنگی توست؛ متنش تا بازش نکنی دیده نمی‌شود 🤍', 'A sealed envelope for your missing-you moment; its text stays hidden until you open it 🤍')}</p>
                    <button type="button" className="primary-button" onClick={() => open(e)}>💌 {tr('دلم تنگ شده؛ بازش می‌کنم', 'I miss them; open it')}</button></>}
          </article>
        })}</div>}
  </section>
}

export function TonightSky({ data, language, cities }: { data: LocalState; language: 'fa' | 'en'; cities: { nameFa: string; nameEn: string; tz: string }[] }) {
  const fa = language === 'fa'
  const tr = (a: string, b: string) => fa ? a : b
  const [now, setNow] = useState(() => new Date())
  useEffect(() => { const t = window.setInterval(() => setNow(new Date()), 30000); return () => window.clearInterval(t) }, [])
  const moon = moonPhase(now)
  const stars = openedEnvelopeStars(data.longingEnvelopes)
  const clock = (tz: string) => new Intl.DateTimeFormat(fa ? 'fa-IR' : 'en-CA', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: tz }).format(now)
  const faNum = (v: number) => fa ? String(v).replace(/[0-9]/g, d => '۰۱۲۳۴۵۶۷۸۹'[+d]) : String(v)

  return <article className="tg-tonight" aria-label={tr('آسمان امشب ما', 'Our sky tonight')}>
    <div className="tg-aurora" aria-hidden="true"><i /><i /><i /></div>
    <div className="tg-tonight-stars" aria-hidden="true">
      {stars.map((s, i) => <span key={s.id} className="tg-star" style={{ insetInlineStart: (8 + ((i * 37) % 84)) + '%', top: (10 + ((i * 23) % 46)) + '%' }} title={s.title}>⭐</span>)}
      <span className="tg-star tg-star-soft" style={{ insetInlineStart: '16%', top: '18%' }}>✦</span>
      <span className="tg-star tg-star-soft" style={{ insetInlineStart: '78%', top: '12%' }}>✧</span>
      <span className="tg-star tg-star-soft" style={{ insetInlineStart: '58%', top: '30%' }}>✦</span>
    </div>
    <h4>🌌 {tr('آسمان امشب ما', 'Our sky tonight')}</h4>
    <p className="tg-tonight-moon">{moon.icon} {fa ? moon.nameFa : moon.nameEn} · {tr('روشنایی ماه تقریبی', 'Approx. moon illumination')} {faNum(Math.round(moon.illumination * 100))}٪</p>
    <div className="tg-tonight-cities">
      {cities.map((city, i) => <div key={city.tz + i} className={i === 0 ? 'is-kimia' : 'is-ramin'}>
        <small>{i === 0 ? '🩷' : '🩵'} {fa ? city.nameFa : city.nameEn}</small>
        <strong>{clock(city.tz)}</strong>
      </div>)}
    </div>
    {stars.length > 0
      ? <div className="tg-tonight-envelope-stars">
          <p>⭐ {tr('ستاره‌های پاکت‌های دلتنگی ما', 'Stars from our longing envelopes')} ({faNum(stars.length)})</p>
          <ul>{stars.slice(-6).map(s => <li key={s.id}>⭐ {s.title} <small>· {whenText(s.openedAt!, fa)}</small></li>)}</ul>
        </div>
      : <p className="tg-tonight-note">{tr('وقتی یک پاکت دلتنگی باز شود، ستاره‌اش همین‌جا در آسمان امشب‌مان روشن می‌شود ⭐', 'When a longing envelope is opened, its star lights up here in our sky tonight ⭐')}</p>}
    <p className="tg-tonight-note">{tr('این آسمان تزئینیِ مشترک ماست؛ شفق قطبی‌اش نقاشی آسمان دونفره‌مان است، نه پیش‌بینی واقعی شفق یا هوا 🌌', 'This is our shared decorative sky; its aurora is our painted sky, not a real aurora or weather forecast 🌌')}</p>
  </article>
}
