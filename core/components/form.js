// Declarative record form. Fields: {name, label, type: text|textarea|number|date|url|select|choices, options, required}.
import { el } from '../lib/dom.js'
import { cleanText, cleanNumber, cleanUrl } from '../lib/validate.js'
import { isDateKey, todayKey } from '../lib/dates.js'

const ERRORS = { required: 'این بخش لازم است.', 'too-long': 'متن خیلی بلند است.', number: 'عدد درست وارد کن.', url: 'لینک درست نیست.', date: 'تاریخ درست نیست.' }

function input(field, value) {
  const common = { name: field.name, id: 'f-' + field.name, required: field.required, dir: 'auto' }
  if (field.type === 'textarea') return el('textarea', { ...common, rows: 3, value: value ?? '' })
  if (field.type === 'select') return el('select', common, field.options.map(([v, l]) => el('option', { value: v, selected: v === value }, l)))
  if (field.type === 'choices') return el('div', { class: 'choice-row', role: 'group' }, field.options.map(([v, l]) =>
    el('label', { class: 'choice' }, el('input', { type: 'checkbox', name: field.name, value: v, checked: (value || []).includes(v) }), el('span', {}, l))))
  const type = { number: 'text', date: 'date', url: 'url' }[field.type] || 'text'
  return el('input', { ...common, type, inputmode: field.type === 'number' ? 'decimal' : null,
    value: value ?? (field.type === 'date' && !field.blank ? todayKey() : '') })
}

function read(form, field) {
  if (field.type === 'choices') return { ok: true, value: [...form.querySelectorAll(`[name="${field.name}"]:checked`)].map(i => i.value) }
  const raw = form.elements[field.name].value
  if (field.type === 'number') return cleanNumber(raw, field)
  if (field.type === 'url') return cleanUrl(raw)
  if (field.type === 'date' && field.blank && !raw) return { ok: true, value: '' }
  if (field.type === 'date') return isDateKey(raw) ? { ok: true, value: raw } : { ok: false, error: 'date' }
  if (field.type === 'select') return { ok: field.options.some(([v]) => v === raw), value: raw, error: 'required' }
  return cleanText(raw, field)
}

export function recordForm({ fields, initial = {}, submitLabel = 'ذخیره', onSubmit, onCancel }) {
  const errorBox = el('p', { class: 'form-error', role: 'alert' })
  const form = el('form', { class: 'record-form', novalidate: true },
    fields.map(f => el('div', { class: 'field' }, el('label', { for: 'f-' + f.name }, f.label), input(f, initial[f.name]))),
    errorBox,
    el('div', { class: 'form-actions' },
      el('button', { type: 'submit', class: 'primary-button' }, submitLabel),
      onCancel && el('button', { type: 'button', class: 'soft-button', onclick: onCancel }, 'انصراف')))
  form.addEventListener('submit', e => {
    e.preventDefault()
    const values = {}
    for (const f of fields) {
      const r = read(form, f)
      if (!r.ok) { errorBox.textContent = `${f.label}: ${ERRORS[r.error] || ''}`; form.elements[f.name]?.focus?.(); return }
      values[f.name] = r.value
    }
    errorBox.textContent = ''
    onSubmit(values)
  })
  return form
}

export function disclosure(label, build) {
  const body = el('div', { class: 'disclosure-body', hidden: true })
  const btn = el('button', { type: 'button', class: 'add-button', 'aria-expanded': 'false' }, '＋ ', label, ' ▾')
  const close = () => { body.hidden = true; body.replaceChildren(); btn.setAttribute('aria-expanded', 'false') }
  btn.addEventListener('click', () => {
    if (!body.hidden) return close()
    body.replaceChildren(build(close)); body.hidden = false; btn.setAttribute('aria-expanded', 'true')
  })
  return el('div', { class: 'disclosure' }, btn, body)
}
