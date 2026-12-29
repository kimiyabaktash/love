// News feed: the partner's changes grouped by day; opening the tab marks them read.
import { el } from '../../core/lib/dom.js'
import { sectionPage, emptyState } from '../../core/components/page.js'
import { partnerName, heartOf } from '../../core/i18n.js'
import { relativeDay } from '../../core/lib/dates.js'
import { feed, KIND_LABELS, KIND_ROUTES } from '../../core/activity-feed.js'

const GROUPS = [['today', 'امروز'], ['yesterday', 'دیروز'], ['earlier', 'قبل‌تر']]

export function render({ data, route }) {
  const s = data.state, me = s.profile.self
  const items = feed(s)
  const seen = s.prefs.reads?.[me] || ''
  const view = sectionPage({ ...route, subtitle: 'تازه‌ترین خبرها از طرف مقابل' },
    items.length ? GROUPS.map(([id, label]) => {
      const group = items.filter(i => relativeDay(i.at) === id)
      return group.length && el('section', { class: 'news-group' }, el('h2', {}, label), group.map(i =>
        el('a', { class: 'news-item card' + (i.at > seen ? ' is-unread' : ''), href: '#' + KIND_ROUTES[i.kind] },
          el('span', {}, heartOf(i.actor), ' ', partnerName(s, i.actor), ' · ', KIND_LABELS[i.kind]), el('b', {}, i.title))))
    }) : emptyState('هنوز فعالیتی ثبت نشده'))
  if (items[0] && items[0].at > seen) queueMicrotask(() => data.setPref('reads', { ...s.prefs.reads, [me]: items[0].at }))
  return view
}
