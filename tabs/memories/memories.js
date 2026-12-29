// Memories and albums in one grid. Deleting an album returns its memories to "all".
import { el, asset } from '../../core/lib/dom.js'
import { sectionPage } from '../../core/components/page.js'
import { recordForm, disclosure } from '../../core/components/form.js'
import { recordList } from '../../core/components/record-list.js'
import { formatDate } from '../../core/lib/dates.js'
import { saveMedia, mediaUrl } from '../../core/services/media.js'
import { ALBUM_COVERS, FRAMES, ENDINGS, PHOTO_SIZES, memoryMatches, endingImage, seasonFrame } from './memories-logic.js'

let albumFilter = 'all', query = ''

const albumFields = [{ name: 'title', label: 'نام آلبوم', required: true, max: 80 },
  { name: 'cover', label: 'جلد آلبوم', type: 'select', options: ALBUM_COVERS },
  { name: 'frame', label: 'قاب عکس‌ها', type: 'select', options: FRAMES },
  { name: 'ending', label: 'پایان آلبوم', type: 'select', options: ENDINGS }]

function memoryFields(albums) {
  return [{ name: 'title', label: 'عنوان خاطره', required: true, max: 200 }, { name: 'note', label: 'متن خاطره', type: 'textarea', max: 5000 },
    { name: 'date', label: 'تاریخ خاطره', type: 'date' },
    { name: 'heart', label: 'امتیاز قلبی', type: 'select', options: [['5', '💗💗💗💗💗'], ['4', '💗💗💗💗'], ['3', '💗💗💗'], ['2', '💗💗'], ['1', '💗']] },
    { name: 'albumId', label: 'آلبوم', type: 'select', options: [['', 'بدون آلبوم'], ...albums.map(a => [a.id, a.title])] }]
}

export function render({ data, route, signal, refresh }) {
  const albums = data.list('albums')
  const fields = memoryFields(albums)
  const holder = el('div')
  const draw = () => holder.replaceChildren(recordList({ data, collection: 'memories', fields, empty: 'اولین خاطره‌ی دونفره را ثبت کنید تا اینجا نمایش داده شود.',
    filter: m => (albumFilter === 'all' || m.albumId === albumFilter) && memoryMatches(m, query, albums),
    renderItem: m => memoryItem(m, data, albums) }).node,
    albumFilter !== 'all' && albumEnding(albums.find(a => a.id === albumFilter)))
  const search = el('input', { class: 'search', type: 'search', value: query, placeholder: '🔎 جستجوی خاطره یا عکس؛ عنوان، متن، تاریخ یا آلبوم', 'aria-label': 'جستجوی خاطره' })
  search.addEventListener('input', () => { query = search.value; draw() }, { signal })
  draw()
  return sectionPage({ ...route },
    search,
    el('div', { class: 'album-grid' },
      albumTile('همه', 'cover-starry-night.webp', albumFilter === 'all', () => { albumFilter = 'all'; refresh() }),
      albums.map(a => albumTile(a.title, a.cover, albumFilter === a.id, () => { albumFilter = a.id; refresh() }, () => removeAlbum(data, a)))),
    el('label', { class: 'field photo-size' }, el('span', {}, 'اندازه‌ی عکس‌ها'),
      el('select', { onchange: e => data.setPref('photoSize', e.target.value) }, PHOTO_SIZES.map(([id, l]) => el('option', { value: id, selected: id === (data.state.prefs.photoSize || 'medium') }, l)))),
    disclosure('آلبوم تازه', close => recordForm({ fields: albumFields, onSubmit: v => { data.add('albums', v); close() }, onCancel: close })),
    disclosure('ثبت یک خاطره تازه', close => memoryForm(data, fields, close)),
    holder)
}

function albumTile(title, cover, on, pick, remove) {
  return el('div', { class: 'album-tile' + (on ? ' is-on' : '') },
    el('button', { type: 'button', class: 'album-pick', onclick: pick, 'aria-pressed': String(on) },
      el('img', { src: asset(cover), alt: '', loading: 'lazy' }), el('span', {}, title)),
    remove && el('button', { type: 'button', class: 'album-remove', 'aria-label': `حذف آلبوم ${title}`, onclick: remove }, '✕'))
}

function removeAlbum(data, album) {
  if (!confirm(`آلبوم «${album.title}» حذف شود؟ خاطره‌ها می‌مانند.`)) return
  for (const m of data.list('memories').filter(m => m.albumId === album.id)) data.update('memories', m.id, { albumId: '' })
  data.remove('albums', album.id)
  albumFilter = 'all'
}

function memoryForm(data, fields, close) {
  const files = el('input', { type: 'file', accept: 'image/*,video/*', multiple: true, 'aria-label': 'افزودن عکس‌ها' })
  const status = el('p', { class: 'muted', role: 'status' })
  const form = recordForm({ fields, submitLabel: 'ذخیره خاطره', onCancel: close, onSubmit: async v => {
    status.textContent = 'در حال ذخیره…'
    try {
      const media = []
      for (const f of files.files) media.push(await saveMedia(f))
      data.add('memories', { ...v, media })
      close()
    } catch (e) { status.textContent = e.message }
  } })
  form.prepend(el('div', { class: 'field' }, el('label', {}, 'عکس و فیلم'), files))
  form.append(status)
  return form
}

function albumEnding(album) {
  return album && el('figure', { class: 'album-ending' }, el('img', { src: asset(endingImage(album)), alt: '', loading: 'lazy' }), el('figcaption', {}, 'پایان آلبوم «', album.title, '»'))
}

function memoryItem(m, data, albums) {
  const album = albums.find(a => a.id === m.albumId)
  const frame = album?.frame || 'minimal'
  const gallery = el('div', { class: `memory-media size-${data.state.prefs.photoSize || 'medium'} frame-${frame}` + (frame === 'seasonal' ? ' season-' + seasonFrame(m.date) : '') })
  for (const item of m.media || []) mediaUrl(item.id).then(url => {
    if (url) gallery.append(item.type.startsWith('video/') ? el('video', { src: url, controls: true, preload: 'metadata' }) : el('img', { src: url, alt: m.title, loading: 'lazy' }))
  })
  return [el('h3', {}, m.title), m.date && el('p', { class: 'muted' }, formatDate(m.date, data.state.prefs.calendar), ' · ', '💗'.repeat(Number(m.heart) || 0)),
    m.note && el('p', {}, m.note), gallery]
}
