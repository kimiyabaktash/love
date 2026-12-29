// First run on a device: names (authorship labels, not sign-in) and Google sign-in with the couple's shared Gmail.
// Signing in is the only step: the couple key is fetched from (or created in) that Drive automatically.
import { el } from './lib/dom.js'

export function renderOnboarding(data, sync, done) {
  sync.auth.prepare()
  const error = el('p', { class: 'form-error', role: 'alert' })
  const form = el('form', { class: 'onboarding card', novalidate: true },
    el('div', { class: 'onboarding-heart', 'aria-hidden': 'true' }, '♥'),
    el('h1', {}, 'فضای خصوصی دو نفره'),
    el('div', { class: 'field' }, el('label', { for: 'name-a' }, 'نام خانم 🩷'), el('input', { id: 'name-a', name: 'a', maxlength: 40, dir: 'auto', autocomplete: 'off' })),
    el('div', { class: 'field' }, el('label', { for: 'name-b' }, 'نام آقا 🩵'), el('input', { id: 'name-b', name: 'b', maxlength: 40, dir: 'auto', autocomplete: 'off' })),
    el('fieldset', { class: 'choice-row' }, el('legend', {}, 'این دستگاه مال'),
      el('label', { class: 'choice' }, el('input', { type: 'radio', name: 'self', value: 'a', checked: true }), el('span', {}, 'خانم')),
      el('label', { class: 'choice' }, el('input', { type: 'radio', name: 'self', value: 'b' }), el('span', {}, 'آقا'))),
    error,
    el('button', { type: 'submit', class: 'primary-button google-button' }, 'ورود با گوگل'),
    el('p', { class: 'muted' }, 'هر دو نفر با همان جیمیل مشترک زوج وارد شوید. لطفاً تأیید دومرحله‌ای این جیمیل را روشن کنید.'),
    el('button', { type: 'button', class: 'quiet-link', onclick: () => start(false) }, 'فعلاً بدون گوگل، فقط روی همین دستگاه'),
    el('a', { href: 'public/privacy.html', class: 'quiet-link' }, 'حریم خصوصی'))

  function profile() {
    const a = form.elements.a.value.trim(), b = form.elements.b.value.trim()
    if (!a || !b) { error.textContent = 'هر دو نام لازم است.'; return null }
    return { self: form.elements.self.value, names: { a, b } }
  }

  async function start(withGoogle) {
    const p = profile()
    if (!p) return
    error.textContent = ''
    if (withGoogle) {
      if (!sync.auth.configured()) { error.textContent = 'ورود با گوگل در این نسخه تنظیم نشده است.'; return }
      const signing = sync.signIn()
      data.setProfile(p)
      if (!(await signing)) error.textContent = 'ورود با گوگل انجام نشد. اپ روی همین دستگاه کار می‌کند و از تنظیمات می‌توانی دوباره وارد شوی.'
    } else data.setProfile(p)
    done()
  }

  form.addEventListener('submit', e => { e.preventDefault(); start(true) })
  return el('div', { class: 'onboarding-wrap' }, form)
}
