// Library: music (with lyrics, in-app player), films, series and books.
import { wavePlayer } from '../../core/components/wave-player.js'
import { el } from '../../core/lib/dom.js'
import { sectionPage, subTabs } from '../../core/components/page.js'
import { recordForm, disclosure } from '../../core/components/form.js'
import { recordList } from '../../core/components/record-list.js'
import { formatDate } from '../../core/lib/dates.js'
import { matches, embedFor } from './music-logic.js'

const MOODS = [['عاشقانه', 'عاشقانه'], ['آرام', 'آرام'], ['شاد', 'شاد'], ['دلتنگی', 'دلتنگی'], ['سنتی', 'سنتی']]
const KINDS = [['song', 'موسیقی'], ['film', 'فیلم'], ['series', 'سریال'], ['book', 'کتاب']]
const songFields = [
  { name: 'title', label: 'نام آهنگ', required: true, max: 200 }, { name: 'artist', label: 'هنرمند', max: 200 },
  { name: 'mood', label: 'حس‌وحال', type: 'select', options: MOODS }, { name: 'memory', label: 'خاطرهٔ مشترک ما', type: 'textarea' },
  { name: 'lyrics', label: 'متن آهنگ', type: 'textarea', max: 20000 }, { name: 'date', label: 'تاریخ', type: 'date' },
  { name: 'link', label: 'لینک', type: 'url' }]
const otherFields = [{ name: 'title', label: 'عنوان', required: true, max: 200 }, { name: 'memory', label: 'یادداشت', type: 'textarea' },
  { name: 'date', label: 'تاریخ', type: 'date' }, { name: 'again', label: 'دوباره؟', type: 'select', options: [['yes', 'آره 🩷'], ['no', 'یک بار بس بود']] }]

let kind = 'song', query = ''

export function render({ data, route, signal, refresh }) {
  const cal = data.state.prefs.calendar
  const fields = kind === 'song' ? songFields : otherFields
  const holder = el('div', { class: 'record-list-holder' })
  const draw = () => holder.replaceChildren(recordList({ data, collection: 'music', fields, empty: 'هنوز چیزی ثبت نشده.',
    filter: r => (r.kind || 'song') === kind && matches(r, query), renderItem: r => item(r, cal, signal) }).node)
  const search = el('input', { class: 'search', type: 'search', placeholder: 'جستجو در نام، هنرمند و متن آهنگ', value: query, 'aria-label': 'جستجو' })
  search.addEventListener('input', () => { query = search.value; draw() }, { signal })
  draw()
  return sectionPage({ ...route, subtitle: 'آهنگ‌ها، فیلم‌ها، سریال‌ها و کتاب‌های ما' },
    search,
    subTabs(KINDS, kind, id => { kind = id; refresh() }),
    disclosure(kind === 'song' ? 'ثبت آهنگ تازه 🎵' : 'ثبت تازه', close => recordForm({ fields, onSubmit: v => { data.add('music', { ...v, kind }); close() }, onCancel: close })),
    holder)
}

function item(r, cal, signal) {
  const embed = embedFor(r.link)
  return [el('h3', {}, (r.kind || 'song') === 'song' ? '🎵 ' : '🎟️ ', r.title, r.artist && el('span', { class: 'muted' }, ' · ', r.artist)),
    r.mood && el('span', { class: 'pill' }, r.mood),
    r.memory && el('p', {}, r.memory),
    r.date && el('p', { class: 'muted' }, formatDate(r.date, cal)),
    embed && el('iframe', { class: 'player', src: embed, title: r.title, loading: 'lazy', allow: 'encrypted-media', referrerpolicy: 'no-referrer' }),
    !embed && r.link && /\.(mp3|m4a|ogg|wav|aac)(\?|$)/i.test(r.link) && wavePlayer(r.link, signal),
    !embed && r.link && !/\.(mp3|m4a|ogg|wav|aac)(\?|$)/i.test(r.link) && el('a', { href: r.link, target: '_blank', rel: 'noopener noreferrer', class: 'quiet-link' }, 'باز کردن لینک'),
    r.lyrics && el('details', {}, el('summary', {}, 'متن آهنگ'), el('p', { class: 'lyrics' }, r.lyrics))]
}
