// App header: logo, name, notifications, sync state, current profile chip.
import { el } from '../lib/dom.js'
import { partnerName, heartOf } from '../i18n.js'
import { unreadCount } from '../activity-feed.js'

const SYNC_TEXT = { local: ['💞', 'فقط ذخیره روی همین دستگاه'], unconfigured: ['💞', 'همگام‌سازی روی این نسخه تنظیم نشده'],
  unlinked: ['☁️', 'Google Drive هنوز وصل نشده'], renewing: ['🔄', 'با اولین لمس، اتصال بی‌صدا تازه می‌شود'], offline: ['📴', 'آفلاین؛ تغییرها در صف می‌مانند'],
  syncing: ['🔄', 'در حال همگام‌سازی'], synced: ['✅', 'همگام است'], error: ['⚠️', 'همگام‌سازی ناموفق بود؛ دوباره تلاش می‌شود'],
  damaged: ['⚠️', 'یک فایل همگام‌سازی خراب است'], outdated: ['⬆️', 'نسخه‌ی اپ را به‌روز کن'] }

export function renderHeader(data, sync, go) {
  const state = data.state
  const me = state.profile?.self || 'a'
  const unread = unreadCount(state)
  return el('header', { class: 'app-header' },
    el('a', { class: 'brand', href: '#home', 'aria-label': 'خانه' },
      el('img', { src: 'public/infinite-love-exact.webp', alt: '', width: 44, height: 44 }),
      el('span', { class: 'brand-text' }, el('b', {}, 'Infinite Love'), el('span', {}, 'عشق بی‌نهایت'))),
    el('div', { class: 'header-actions' },
      el('button', { class: 'round-button bell', type: 'button', 'aria-label': 'تازه‌های ما', onclick: () => go('activity') },
        '🔔', unread ? el('span', { class: 'badge' }, unread.toLocaleString('fa-IR')) : null),
      syncChip(data, sync, go),
      el('button', { class: `profile-chip tone-${me === 'a' ? 'pink' : 'blue'}`, type: 'button', onclick: () => go('settings') },
        heartOf(me), ' ', partnerName(state, me))))
}

function syncChip(data, sync, go) {
  const [icon, text] = SYNC_TEXT[sync?.status.state || 'local'] || SYNC_TEXT.local
  const pending = data.state.sync.outbox.length + (data.state.sync.staged?.ops.length || 0)
  const label = pending ? `${text} · ${pending.toLocaleString('fa-IR')} تغییر در صف` : text
  return el('button', { class: 'round-button sync', type: 'button', title: label, 'aria-label': label, onclick: () => go('settings') }, icon)
}
