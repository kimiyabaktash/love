// Each partner's own sticker set: built-in stickers plus uploads kept in the media service.
import { el, asset } from '../../core/lib/dom.js'
import { card } from '../../core/components/page.js'
import { saveMedia, mediaUrl } from '../../core/services/media.js'
import { STICKERS } from './love-logic.js'

// Built-in stickers belong to the man's set; the woman's set starts with her uploads.
export function stickerOptions(data, owner) {
  const uploads = data.list('stickers').filter(s => s.owner === owner).map(s => ['media:' + s.mediaId, s.title])
  return owner === 'b' ? [...STICKERS, ...uploads] : uploads.length ? uploads : STICKERS
}

export function stickerImage(ref, alt = '') {
  const img = el('img', { class: 'love-sticker', alt })
  if (ref?.startsWith('media:')) mediaUrl(ref.slice(6)).then(url => { if (url) img.src = url })
  else img.src = asset(ref)
  return img
}

export function stickerManager(data) {
  const me = data.state.profile.self
  const status = el('p', { role: 'status', class: 'muted' })
  const input = el('input', { type: 'file', accept: 'image/png,image/webp,image/gif,image/jpeg', multiple: true, 'aria-label': 'افزودن استیکر' })
  input.addEventListener('change', async () => {
    try {
      for (const f of input.files) { const m = await saveMedia(f, { max: 512 }); data.add('stickers', { owner: me, mediaId: m.id, title: f.name.replace(/\.[^.]+$/, '').slice(0, 40) }) }
      status.textContent = 'استیکرها اضافه شدند.'
    } catch (e) { status.textContent = e.message }
  })
  const mine = data.list('stickers').filter(s => s.owner === me)
  return card({ class: 'sticker-set' }, el('h3', {}, 'استیکرهای من'),
    el('div', { class: 'sticker-row' }, mine.map(s => el('div', { class: 'sticker-item' }, stickerImage('media:' + s.mediaId, s.title),
      el('button', { type: 'button', class: 'icon-button', 'aria-label': 'حذف استیکر ' + s.title, onclick: () => data.remove('stickers', s.id) }, '✕')))),
    el('label', { class: 'field' }, el('span', {}, 'افزودن به مجموعه‌ی من'), input), status)
}
