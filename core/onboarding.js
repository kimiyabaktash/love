// One-time setup per device: names (authorship labels, not sign-in) and the couple's recovery key.
// The key is entered once; afterwards the device keeps a non-extractable copy and never asks again.
import { el } from './lib/dom.js'
import { newRecoveryKey, sha256Hex, isRecoveryKey, coupleKeyFrom, coupleIdentity } from './services/crypto.js'

export function renderOnboarding(data, sync, done) {
  let mode = 'new'
  const recovery = newRecoveryKey()
  const error = el('p', { class: 'form-error', role: 'alert' })
  const shown = el('div', {},
    el('p', {}, 'کلید بازیابی را جدا از گوشی نگه دار و فقط با شریکت در میان بگذار. گوشی دوم با همین کلید یک بار وصل می‌شود.'),
    el('p', { class: 'recovery-key', dir: 'ltr' }, recovery))
  const keyLabel = el('label', { for: 'recovery' }, 'کلید بازیابی ۶۴ رقمی را دوباره وارد کن')
  const switcher = el('div', { class: 'choice-row', role: 'group', 'aria-label': 'نوع شروع' },
    ['new', 'join'].map(id => el('button', { type: 'button', class: id === mode ? 'primary-button' : 'soft-button', 'aria-pressed': String(id === mode), onclick: e => {
      mode = id
      switcher.querySelectorAll('button').forEach(b => { const on = b === e.currentTarget; b.className = on ? 'primary-button' : 'soft-button'; b.setAttribute('aria-pressed', String(on)) })
      shown.hidden = mode === 'join'
      keyLabel.textContent = mode === 'join' ? 'کلید بازیابی‌ای که شریکت ساخته' : 'کلید بازیابی ۶۴ رقمی را دوباره وارد کن'
    } }, id === 'new' ? 'شروع تازه' : 'پیوستن به شریکم')))
  const form = el('form', { class: 'onboarding card', novalidate: true },
    el('div', { class: 'onboarding-heart', 'aria-hidden': 'true' }, '♥'),
    el('h1', {}, 'فضای خصوصی دو نفره'),
    switcher,
    el('div', { class: 'field' }, el('label', { for: 'name-a' }, 'نام خانم 🩷'), el('input', { id: 'name-a', name: 'a', maxlength: 40, dir: 'auto', autocomplete: 'off' })),
    el('div', { class: 'field' }, el('label', { for: 'name-b' }, 'نام آقا 🩵'), el('input', { id: 'name-b', name: 'b', maxlength: 40, dir: 'auto', autocomplete: 'off' })),
    el('fieldset', { class: 'choice-row' }, el('legend', {}, 'این دستگاه مال'),
      el('label', { class: 'choice' }, el('input', { type: 'radio', name: 'self', value: 'a', checked: true }), el('span', {}, 'خانم')),
      el('label', { class: 'choice' }, el('input', { type: 'radio', name: 'self', value: 'b' }), el('span', {}, 'آقا'))),
    shown,
    el('div', { class: 'field' }, keyLabel, el('input', { id: 'recovery', name: 'recovery', dir: 'ltr', autocomplete: 'off', spellcheck: false })),
    error,
    el('button', { type: 'submit', class: 'primary-button' }, 'ادامه'),
    el('p', { class: 'muted' }, 'داده‌ها رمزگذاری‌شده روی همین دستگاه ذخیره می‌شوند.'),
    el('a', { href: 'public/privacy.html', class: 'quiet-link' }, 'حریم خصوصی'))
  form.addEventListener('submit', async e => {
    e.preventDefault()
    const a = form.elements.a.value.trim(), b = form.elements.b.value.trim(), typed = form.elements.recovery.value.trim().toLowerCase()
    if (!a || !b) { error.textContent = 'هر دو نام لازم است.'; return }
    if (!isRecoveryKey(typed) || (mode === 'new' && typed !== recovery)) { error.textContent = 'کلید ۶۴ رقمی را دقیق وارد کن.'; return }
    data.setPref('recoveryHash', await sha256Hex(typed))
    data.setProfile({ self: form.elements.self.value, names: { a, b } })
    await sync.adoptKey(await coupleKeyFrom(typed), await coupleIdentity(typed))
    done()
  })
  return el('div', { class: 'onboarding-wrap' }, form)
}
