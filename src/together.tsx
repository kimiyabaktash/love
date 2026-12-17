import { useState } from 'react'
import type { LocalState, LongingEnvelope } from './types'
import OverflowMenu from './OverflowMenu.js'
import { Trash2 } from 'lucide-react'

// 1.0.347.0 — held proposals 12, 13 (11 «کنار هم، حتی در سکوت» was
// removed in 1.0.348.0 at Kimiya's request; old silentMoments records are
// dropped in normalization/sync-merge and never shown again).
// 12 «پاکت‌های دلتنگی ما» in نامه و دلنوشته — sealed until opened; opening
//    one adds a star to آسمان عشق.
// 13 «آسمان امشب ما» was removed in 1.0.355.0 at Kimiya's request
//    («این آبیه حذف بشه»); its longing stars now show in the
//    «ماه و ستاره‌های ما» card (SkyLove), packet data untouched.
// Records are keyed arrays in the shared state, so the existing record
// merge syncs them; an offline partner sees them on the next sync.

type Person = 'Kimia' | 'Ramin'
type Update = (fn: (state: LocalState) => LocalState) => void
type Props = { data: LocalState; profile: Person; language: 'fa' | 'en'; update: Update }

const partnerOf = (p: Person): Person => p === 'Kimia' ? 'Ramin' : 'Kimia'
const nameOf = (p: Person, fa: boolean) => p === 'Kimia' ? (fa ? 'کیمیا' : 'Kimia') : (fa ? 'رامین' : 'Ramin')
const heartOf = (p: Person) => p === 'Kimia' ? '🩷' : '🩵'
const whenText = (iso: string, fa: boolean) => new Intl.DateTimeFormat(fa ? 'fa-IR' : 'en-CA', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(new Date(iso))

export function LongingEnvelopes({ data, profile, language, update }: Props) {
  const fa = language === 'fa'
  const tr = (a: string, b: string) => fa ? a : b
  const [formOpen, setFormOpen] = useState(false)
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [notice, setNotice] = useState('')
  const [expandedId, setExpandedId] = useState<string | null>(null)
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
    setExpandedId(envelope.id)
  }
  const remove = (envelope: LongingEnvelope) => {
    if (!window.confirm(tr('این پاکت دلتنگی حذف شود؟', 'Delete this longing envelope?'))) return
    update(old => ({ ...old, longingEnvelopes: (old.longingEnvelopes ?? []).filter(e => e.id !== envelope.id) }))
  }

  // 1.0.354.0 — compact صندوق دلتنگی (Model 3): one short sentence, sealed
  // packets stay sealed, opened ones collapse to a single ⭐ line that
  // expands on tap. No oversized opened card, no long explanation.
  return <section className="tg-envelopes tg-envelopes-compact" aria-label={tr('صندوق دلتنگی', 'Longing mailbox')}>
    <p className="tg-sub">{tr('پاکت بسته می‌ماند تا لحظه‌ی دلتنگی؛ باز که شد، ستاره‌اش به آسمان عشق می‌رود ⭐', 'Sealed until the missing-you moment; once opened, its star joins the Sky of Love ⭐')}</p>
    <button type="button" className="primary-button tg-seal-button" onClick={() => setFormOpen(v => !v)}>💌 {tr('یک پاکت برای ' + nameOf(partner, fa) + ' مهر کنم', 'Seal an envelope for ' + nameOf(partner, fa))}</button>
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
          const expanded = expandedId === e.id
          if (opened) return <article key={e.id} className={'tg-envelope tg-envelope-line ' + (e.author === 'Kimia' ? 'is-kimia' : 'is-ramin')}>
            <button type="button" className="tg-envelope-line-button" aria-expanded={expanded} onClick={() => setExpandedId(expanded ? null : e.id)}>
              <span aria-hidden="true">⭐</span>
              <span className="tg-envelope-line-title">{e.title}</span>
              <small>{heartOf(e.author)} {nameOf(e.author, fa)} · {whenText(e.openedAt!, fa)}</small>
            </button>
            {expanded && <><p className="tg-envelope-body">{e.body}</p>
              <small className="tg-envelope-star">⭐ {tr('ستاره‌اش در آسمان عشق است', 'Its star is in the Sky of Love')}</small>
              {mine && <OverflowMenu id={'envelope-' + e.id} label={tr('گزینه‌های این پاکت', 'Envelope options')} wrapClassName="tg-menu" buttonClassName="tg-menu-button" iconSize={16}>{(close) => <button type="button" role="menuitem" className="danger" onClick={() => { close(); remove(e) }}><Trash2 size={15} />{tr('حذف', 'Delete')}</button>}</OverflowMenu>}</>}
          </article>
          return <article key={e.id} className={'tg-envelope tg-envelope-sealed ' + (e.author === 'Kimia' ? 'is-kimia' : 'is-ramin')}>
            <div className="tg-envelope-head">
              <span aria-hidden="true">✉️</span>
              <div><b>{e.title}</b><small>{heartOf(e.author)} {tr('از', 'From')} {nameOf(e.author, fa)} · {whenText(e.createdAt, fa)}</small></div>
              {mine && <OverflowMenu id={'envelope-' + e.id} label={tr('گزینه‌های این پاکت', 'Envelope options')} wrapClassName="tg-menu" buttonClassName="tg-menu-button" iconSize={16}>{(close) => <button type="button" role="menuitem" className="danger" onClick={() => { close(); remove(e) }}><Trash2 size={15} />{tr('حذف', 'Delete')}</button>}</OverflowMenu>}
            </div>
            {mine
              ? <p className="tg-sealed-note">{tr('مهر شده، منتظر باز شدن 💌', 'Sealed, waiting to be opened 💌')}</p>
              : <button type="button" className="primary-button tg-open-button" onClick={() => open(e)}>💌 {tr('دلم تنگ شده؛ بازش می‌کنم', 'I miss them; open it')}</button>}
          </article>
        })}</div>}
  </section>
}
