// Home: daily Hafez, two-city clocks, both moods, lanterns, last letter, news and shortcuts. Reads contracts only.
import { el, asset } from '../../core/lib/dom.js'
import { card } from '../../core/components/page.js'
import { partnerName, heartOf } from '../../core/i18n.js'
import { formatDate, formatTime, todayKey } from '../../core/lib/dates.js'
import { dailyCouplet } from '../../core/lib/hafez.js'
import { CITIES, sceneFor } from '../../core/lib/cities.js'
import { latestBy, optionById } from '../../core/lib/mood.js'
import { feed, unreadCount } from '../../core/activity-feed.js'

export function render({ data, go }) {
  const s = data.state
  const [line1, line2, meaning] = dailyCouplet()
  const now = new Date()
  const lastLetter = data.list('letters')[0]
  const waiting = data.list('cards').filter(c => c.author !== s.profile.self && !c.seenAt).length
  return el('div', { class: 'home' },
    el('section', { class: 'hafez-card', 'aria-labelledby': 'hafez-title' },
      el('h2', { id: 'hafez-title' }, 'فال حافظ امروز ما'),
      el('p', { class: 'hafez-names' }, partnerName(s, 'a'), ' 🩷 · 🩵 ', partnerName(s, 'b')),
      el('p', { class: 'couplet' }, line1), el('p', { class: 'couplet' }, line2),
      el('p', { class: 'meaning' }, el('b', {}, 'تفسیر فال: '), meaning)),
    el('div', { class: 'home-title' }, el('h1', {}, 'خانه‌ی عشق'), el('p', { class: 'muted' }, formatDate(todayKey(), s.prefs.calendar))),
    el('figure', { class: 'page-art' }, el('img', { src: asset('home-love-header.webp'), alt: '' })),
    card({ class: 'home-sky' }, el('h2', {}, '🌙 آسمان عشق'),
      el('div', { class: 'mini-clocks' }, CITIES.map(c => el('a', { href: '#sky', class: 'mini-clock' },
        el('img', { src: asset(sceneFor(now, c.zone)), alt: '' }),
        el('span', {}, heartOf(c.who), ' ', c.name), el('strong', {}, formatTime(now, c.zone)))))),
    tasksCard(data),
    card({ class: 'home-mood' },
      el('img', { class: 'home-card-art', src: asset('header-mood.webp'), alt: '' }),
      el('h2', {}, 'حال دل ما'),
      el('div', { class: 'grid-2' }, ['a', 'b'].map(who => moodBox(data, who))),
      el('button', { type: 'button', class: 'primary-button wide', onclick: () => go('mood') }, 'ثبت حال امروز 💗')),
    card({ class: 'home-lantern' },
      el('img', { class: 'home-card-art', src: asset(waiting ? 'lantern-closed.webp' : 'lantern-lit.webp'), alt: '' }),
      el('h2', {}, 'فانوس‌های ما'),
      el('p', { class: 'muted' }, waiting ? `${waiting.toLocaleString('fa-IR')} فانوس بسته منتظر توست.` : 'هنوز فانوسی منتظر نیست؛ یک هدیه بساز تا دل همدلت روشن شود.'),
      el('a', { class: 'soft-button link-button', href: '#love' }, 'هدیه‌های عاشقانه')),
    card({ class: 'home-letter' }, el('h2', {}, 'آخرین نامه ما 🩷'),
      el('img', { class: 'home-card-art', src: asset(lastLetter?.envelope || 'envelope-kimia.webp'), alt: '' }),
      el('p', { class: 'muted' }, lastLetter ? lastLetter.title : 'هنوز نامه‌ای میان ما نیست؛ اولین نامه را بنویس.'),
      el('a', { class: 'soft-button link-button', href: '#shared' }, 'نامه و دلنوشته')),
    card({ class: 'home-news' }, el('h2', {}, '🔔 تازه‌های ما ', unreadCount(s) ? el('span', { class: 'pill' }, unreadCount(s).toLocaleString('fa-IR'), ' خوانده‌نشده') : null),
      feed(s).slice(0, 3).map(i => el('p', {}, heartOf(i.actor), ' ', i.title)),
      !feed(s).length && el('p', { class: 'muted' }, 'فعلاً خبر تازه‌ای نیست؛ همین که طرف مقابل چیزی ثبت کند، اینجا می‌بینی 🌸'),
      el('a', { class: 'soft-button link-button', href: '#activity' }, 'مشاهده‌ی همه‌ی تازه‌های ما')))
}

function tasksCard(data) {
  const today = data.list('tasks').filter(t => t.date === todayKey())
  const done = today.filter(t => t.done).length
  return card({ class: 'home-tasks' }, el('h2', {}, '✅ کارهای امروز ما'),
    today.length ? el('p', {}, `${done.toLocaleString('fa-IR')} از ${today.length.toLocaleString('fa-IR')} انجام شد`) : el('p', { class: 'muted' }, 'امروز کاری ثبت نشده 🌿'),
    today.slice(0, 4).map(t => el('label', { class: 'home-task' }, el('input', { type: 'checkbox', checked: !!t.done, onchange: () => data.update('tasks', t.id, { done: !t.done }) }), ' ', t.title)),
    el('a', { class: 'soft-button link-button', href: '#dates' }, 'تقویم و کارها'))
}

function moodBox(data, who) {
  const last = latestBy(data.list('moods'), who)
  const options = (last?.feelings || []).map(optionById).filter(Boolean)
  return el('div', { class: 'mood-box tone-' + (who === 'a' ? 'pink' : 'blue') },
    el('b', {}, heartOf(who), ' ', partnerName(data.state, who)),
    el('p', {}, options.length ? options.map(o => `${o[3]} ${o[1]}`).join('، ') : 'هنوز ثبت نکرده؛ منتظر همدلت هستیم ✨'))
}
