// Love cards: sticker + one sentence + optional hidden surprise and gift; arrives as a sealed lantern.
import { el, asset } from '../../core/lib/dom.js'
import { stickerOptions, stickerImage, stickerManager } from './sticker-sets.js'
import { sectionPage, card } from '../../core/components/page.js'
import { recordForm, disclosure } from '../../core/components/form.js'
import { recordList } from '../../core/components/record-list.js'
import { partnerName, otherOf } from '../../core/i18n.js'
import { GIFTS, lanternState } from './love-logic.js'

const fieldsFor = stickers => [
  { name: 'sticker', label: 'استیکر', type: 'select', options: stickers },
  { name: 'text', label: 'جمله زیر استیکر', required: true, max: 300 },
  { name: 'gift', label: 'قرار یا هدیه', type: 'select', options: [['', 'بدون قرار'], ...GIFTS] },
  { name: 'surprise', label: 'سورپرایز پنهان باشد؟', type: 'select', options: [['no', 'نه'], ['yes', 'بله، تا باز شدن']] }]


export function render({ data, route }) {
  const me = data.state.profile.self
  const fields = fieldsFor(stickerOptions(data, me))
  const incoming = data.list('cards').filter(c => c.author !== me && !c.seenAt)
  return sectionPage({ ...route, subtitle: 'کارت عشق ما + فانوس دلتنگی' },
    incoming.map(c => card({ class: 'lantern-card' },
      el('img', { src: asset('lantern-closed.webp'), alt: 'فانوس بسته' }),
      el('button', { type: 'button', class: 'primary-button', onclick: () => data.update('cards', c.id, { seenAt: new Date().toISOString() }) }, 'باز کردن فانوس'))),
    stickerManager(data),
    disclosure(`فرستادن فانوس برای ${partnerName(data.state, otherOf(me))}`, close => recordForm({ fields, submitLabel: 'فرستادن',
      onSubmit: v => { data.add('cards', { ...v, seenAt: null }); close() }, onCancel: close })),
    el('h2', { class: 'list-title' }, 'فانوس‌های ما'),
    recordList({ data, collection: 'cards', fields: fieldsFor(stickerOptions(data, me)), empty: 'هنوز فانوسی میان ما روشن نشده؛ اولین هدیه را بساز تا دل همدلت روشن شود.',
      filter: c => c.author === me || c.seenAt,
      renderItem: c => cardBody(c, data) }).node)
}

function cardBody(c, data) {
  const lit = lanternState(c) === 'lit'
  return el('div', { class: 'love-card tone-' + (c.author === 'a' ? 'pink' : 'blue') },
    stickerImage(c.sticker),
    el('p', { class: 'love-text' }, c.text),
    c.gift && el('span', { class: 'pill' }, GIFTS.find(g => g[0] === c.gift)?.[1]),
    el('p', { class: 'muted' }, 'از ', partnerName(data.state, c.author), ' · ', lit ? 'فانوس روشن شد 🏮' : 'هنوز بسته است'))
}
