// Floating heart button that opens the section menu. Every section stays reachable from here.
import { el } from '../lib/dom.js'
import { routes } from '../routes.js'

export function renderNav(current, signal) {
  const menu = el('nav', { class: 'section-menu', id: 'section-menu', 'aria-label': 'بخش‌ها', hidden: true },
    el('div', { class: 'section-grid' }, routes.map(r =>
      el('a', { href: '#' + r.id, class: 'section-link' + (r.id === current ? ' is-current' : ''), 'aria-current': r.id === current ? 'page' : null },
        el('span', { class: 'section-icon', 'aria-hidden': 'true' }, r.icon), el('span', {}, r.title)))))
  const button = el('button', { class: 'heart-nav', type: 'button', 'aria-label': 'بخش‌ها', 'aria-expanded': 'false', 'aria-controls': 'section-menu' },
    el('span', { 'aria-hidden': 'true' }, '⌂'))
  const toggle = open => {
    menu.hidden = !open
    button.setAttribute('aria-expanded', String(open))
  }
  button.addEventListener('click', () => toggle(menu.hidden), { signal })
  menu.addEventListener('click', e => { if (e.target.closest('a')) toggle(false) }, { signal })
  document.addEventListener('keydown', e => { if (e.key === 'Escape') toggle(false) }, { signal })
  return [menu, button]
}
