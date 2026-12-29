// List of records with an inline three-dot menu for edit and delete.
import { el } from '../lib/dom.js'
import { recordForm } from './form.js'
import { emptyState } from './page.js'

export function overflowMenu(actions) {
  const panel = el('div', { class: 'menu-panel', popover: 'auto' }, actions.map(([label, fn]) =>
    el('button', { type: 'button', onclick: () => { panel.hidePopover?.(); fn() } }, label)))
  const btn = el('button', { type: 'button', class: 'dots', 'aria-label': 'گزینه‌ها', onclick: () => {
    if (!panel.showPopover) return panel.toggleAttribute('data-open')
    const r = btn.getBoundingClientRect()
    panel.style.top = `${r.bottom + 4}px`; panel.style.left = `${Math.max(8, Math.min(r.left, innerWidth - 180))}px`
    panel.togglePopover()
  } }, '⋯')
  return el('span', { class: 'menu-wrap' }, btn, panel)
}

export function recordList({ data, collection, fields, empty, renderItem, filter = () => true, sort = null, transform = v => v, extraActions = () => [] }) {
  const list = el('div', { class: 'record-list' })
  const draw = () => {
    const items = data.list(collection).filter(filter)
    if (sort) items.sort(sort)
    list.replaceChildren(...(items.length ? items.map(item => {
      const body = el('div', { class: 'record-body' }, renderItem(item))
      const edit = () => body.replaceChildren(recordForm({ fields, initial: item, submitLabel: 'ذخیره ویرایش',
        onSubmit: v => data.update(collection, item.id, transform(v)), onCancel: draw }))
      const remove = () => { if (confirm('این مورد حذف شود؟')) data.remove(collection, item.id) }
      return el('article', { class: 'record card tone-' + (item.author === 'a' ? 'pink' : 'blue') },
        overflowMenu([...extraActions(item), ['ویرایش', edit], ['حذف', remove]]), body)
    }) : [emptyState(empty)]))
  }
  draw()
  return { node: list, draw }
}
