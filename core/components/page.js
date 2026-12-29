// Section frame: watercolor header art, title, subtitle, then content.
import { el, asset } from '../lib/dom.js'

export function sectionPage({ id, title, subtitle, art }, ...content) {
  return el('section', { class: `page page-${id}`, 'aria-labelledby': `title-${id}` },
    art && el('figure', { class: 'page-art' }, el('img', { src: asset(art), alt: '', loading: 'eager', decoding: 'async' })),
    el('div', { class: 'page-title' }, el('h1', { id: `title-${id}` }, title), subtitle && el('p', {}, subtitle)),
    content)
}

export function card(props, ...children) {
  return el('article', { ...props, class: 'card ' + (props.class || '') }, children)
}

export function emptyState(text) {
  return el('p', { class: 'empty-state' }, '🌸 ', text)
}

export function subTabs(items, current, onPick) {
  return el('div', { class: 'sub-tabs', role: 'tablist' }, items.map(([id, label]) =>
    el('button', { type: 'button', role: 'tab', 'aria-selected': String(id === current), class: id === current ? 'is-on' : '', onclick: () => onPick(id) }, label)))
}
