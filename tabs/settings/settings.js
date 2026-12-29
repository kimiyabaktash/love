// Settings: profile labels, calendar, backup and restore with preview, sync status, version.
import { el } from '../../core/lib/dom.js'
import { sectionPage, card } from '../../core/components/page.js'
import { recordForm } from '../../core/components/form.js'
import { KIND_LABELS } from '../../core/activity-feed.js'
import { APP_VERSION } from '../../core/version.js'
import { exportBackup, readBackup, applyBackup } from '../../core/services/backup.js'
import { enableNotifications } from '../../core/services/reminders.js'
import { sha256Hex, isRecoveryKey, coupleKeyFrom, coupleIdentity } from '../../core/services/crypto.js'
import { conflictList } from '../../core/components/conflicts.js'

export function render({ data, sync, route }) {
  const s = data.state
  return sectionPage({ ...route, subtitle: 'تنظیمات و حریم خصوصی' },
    card({}, el('h2', {}, 'پروفایل'),
      el('p', { class: 'muted' }, 'این نام‌ها فقط برچسب نویسنده روی همین دستگاه‌اند و ورود امن حساب نمی‌شوند.'),
      recordForm({ fields: [{ name: 'a', label: 'نام خانم 🩷', required: true, max: 40 }, { name: 'b', label: 'نام آقا 🩵', required: true, max: 40 },
        { name: 'self', label: 'کاربر این دستگاه', type: 'select', options: [['a', s.profile.names.a], ['b', s.profile.names.b]] }],
        initial: { ...s.profile.names, self: s.profile.self }, onSubmit: v => data.setProfile({ self: v.self, names: { a: v.a, b: v.b } }) })),
    card({}, el('h2', {}, 'تقویم پیش‌فرض'),
      el('div', { class: 'choice-row' }, [['shamsi', 'شمسی'], ['gregorian', 'میلادی']].map(([id, l]) =>
        el('button', { type: 'button', class: s.prefs.calendar === id ? 'primary-button' : 'soft-button', onclick: () => data.setPref('calendar', id) }, l)))),
    notifyCard(data),
    backupCard(data),
    syncCard(data, sync),
    card({}, el('h2', {}, 'تغییرهای هم‌زمان'), conflictList(data)),
    card({}, el('h2', {}, 'نسخه‌ی فعلی'), el('p', { dir: 'ltr' }, APP_VERSION), el('a', { class: 'quiet-link', href: 'public/privacy.html' }, 'حریم خصوصی')))
}

const SYNC_STATE = { local: 'همگام‌سازی هنوز روشن نشده است.', unconfigured: 'شناسه‌ی OAuth گوگل در این نسخه تنظیم نشده؛ همگام‌سازی غیرفعال است.',
  unlinked: 'Google Drive هنوز وصل نشده است.', renewing: 'اتصال وجود دارد و با اولین لمس، بدون پرسیدن چیزی تازه می‌شود.', offline: 'آفلاین هستی؛ تغییرها در صف می‌مانند.',
  syncing: 'در حال همگام‌سازی…', synced: 'همگام است.', error: 'همگام‌سازی ناموفق بود؛ خودکار دوباره تلاش می‌شود.',
  damaged: 'یک فایل در Drive خراب است و تا رفع آن، دریافت از آن دستگاه متوقف مانده.', outdated: 'دستگاه دیگر نسخه‌ی جدیدتری دارد؛ اپ را به‌روز کن.' }

function syncCard(data, sync) {
  const st = sync.status
  const pending = data.state.sync.outbox.length + (data.state.sync.staged?.ops.length || 0)
  const body = [el('p', { role: 'status' }, SYNC_STATE[st.state] || ''),
    st.at && el('p', { class: 'muted' }, 'آخرین همگام‌سازی: ', new Date(st.at).toLocaleString('fa-IR')),
    pending > 0 && el('p', { class: 'muted' }, `${pending.toLocaleString('fa-IR')} تغییر در صف ارسال`)]
  if (!sync.hasKey) body.push(linkKeyForm(data, sync))
  else if (sync.auth.configured()) body.push(el('div', { class: 'choice-row' },
    data.state.prefs.driveLinked
      ? [el('button', { type: 'button', class: 'primary-button', onclick: () => sync.auth.token() ? sync.syncNow() : sync.auth.connect() }, 'همگام‌سازی الان'),
         el('button', { type: 'button', class: 'soft-button', onclick: () => sync.auth.disconnect() }, 'قطع اتصال Drive')]
      : el('button', { type: 'button', class: 'primary-button', onclick: () => sync.auth.connect() }, 'اتصال یک‌باره به Google Drive')))
  return card({}, el('h2', {}, 'همگام‌سازی با Google Drive'),
    el('p', { class: 'muted' }, 'هر دو گوشی با همان جیمیل مشترک زوج وصل می‌شوند. همه‌چیز پیش از آپلود با کلید زوج رمز می‌شود؛ گوگل فقط فایل رمزشده می‌بیند. توکن فقط در حافظه می‌ماند و رمزی ذخیره نمی‌شود.'),
    body)
}

// For devices set up before sync existed: the recovery key is asked once and never again.
function linkKeyForm(data, sync) {
  const input = el('input', { dir: 'ltr', autocomplete: 'off', spellcheck: false, 'aria-label': 'کلید بازیابی' })
  const status = el('p', { role: 'status', class: 'muted' })
  return el('div', { class: 'field' }, el('label', {}, 'برای روشن کردن همگام‌سازی، کلید بازیابی زوج را یک بار وارد کن'), input,
    el('button', { type: 'button', class: 'primary-button', onclick: async () => {
      const key = input.value.trim().toLowerCase()
      if (!isRecoveryKey(key)) { status.textContent = 'کلید ۶۴ رقمی درست نیست.'; return }
      if (!data.state.prefs.recoveryHash) data.setPref('recoveryHash', await sha256Hex(key))
      await sync.adoptKey(await coupleKeyFrom(key), await coupleIdentity(key))
    } }, 'روشن کردن'), status)
}

function notifyCard(data) {
  const status = el('p', { role: 'status', class: 'muted' })
  const on = data.state.prefs.notify
  return card({}, el('h2', {}, 'اعلان‌ها'),
    el('p', { class: 'muted' }, 'یادآوری روزهای مراقبت، نامه‌های زمان‌دار و روزهای خاص؛ هنگام باز کردن اپ و حداکثر یک بار در روز. اعلان در حالت بسته‌ی اپ هنوز ساخته نشده است.'),
    el('button', { type: 'button', class: on ? 'soft-button' : 'primary-button', onclick: async () => {
      if (on) { data.setPref('notify', false); return }
      const r = await enableNotifications(data)
      status.textContent = r === 'granted' ? '' : r === 'unsupported' ? 'این مرورگر اعلان را پشتیبانی نمی‌کند.' : 'اجازه‌ی اعلان داده نشد.'
    } }, on ? 'خاموش کردن اعلان‌ها' : 'روشن کردن اعلان‌ها'), status)
}

async function checkKey(data, input, status) {
  const key = input.value.trim().toLowerCase()
  if (!isRecoveryKey(key)) { status.textContent = 'کلید بازیابی ۶۴ رقمی را وارد کن.'; return null }
  const hash = data.state.prefs.recoveryHash
  if (hash && await sha256Hex(key) !== hash) { status.textContent = 'این کلید با کلید این دستگاه یکی نیست؛ برای بازیابی پشتیبان دستگاه دیگر هم قابل استفاده است.' }
  return key
}

function backupCard(data) {
  const status = el('div', { role: 'status', class: 'backup-status' })
  const keyInput = el('input', { dir: 'ltr', autocomplete: 'off', spellcheck: false, 'aria-label': 'کلید بازیابی' })
  const file = el('input', { type: 'file', accept: 'application/json,.json', 'aria-label': 'انتخاب فایل پشتیبان' })
  const doExport = async () => {
    const key = await checkKey(data, keyInput, status)
    if (!key) return
    status.textContent = 'در حال ساخت پشتیبان…'
    try { download(await exportBackup(data, key), `us-backup-${new Date().toISOString().slice(0, 10)}.json`); status.textContent = 'پشتیبان رمزگذاری‌شده دانلود شد.' }
    catch (e) { status.textContent = e.message }
  }
  file.addEventListener('change', async () => {
    const f = file.files[0]
    const key = f && await checkKey(data, keyInput, status)
    if (!key) return
    try {
      const preview = await readBackup(await f.text(), key, data)
      status.replaceChildren(el('p', {}, 'پیش‌نمایش پشتیبان:'),
        el('ul', {}, Object.entries(preview.counts).filter(([, n]) => n).map(([k, n]) => el('li', {}, `${KIND_LABELS[k] || k}: ${n.toLocaleString('fa-IR')}`)),
          el('li', {}, `عکس و فیلم: ${preview.media.length.toLocaleString('fa-IR')}`)),
        preview.missing > 0 && el('p', { class: 'form-error' }, `${preview.missing.toLocaleString('fa-IR')} فایل در این پشتیبان نیست.`),
        el('button', { type: 'button', class: 'primary-button', onclick: async () => {
          try { download(await exportBackup(data, key), 'us-before-restore.json') } catch {}
          const r = await applyBackup(data, preview)
          status.textContent = r.ok ? 'بازیابی انجام شد؛ نسخه‌ی قبلی هم دانلود شد.' : 'بازیابی ناموفق بود و داده‌ی قبلی سر جایش ماند.'
        } }, 'جایگزینی با این پشتیبان'))
    } catch (e) { status.textContent = e.message || 'این فایل پشتیبان معتبر نیست.' }
  })
  return card({}, el('h2', {}, 'پشتیبان رمزگذاری‌شده'),
    el('p', { class: 'muted' }, 'خروجی شامل همه‌ی رکوردها، عکس‌ها، فیلم‌ها و استیکرهاست و با کلید بازیابی رمز می‌شود. پیش از بازیابی، سلامت فایل‌ها بررسی می‌شود.'),
    el('div', { class: 'field' }, el('label', {}, 'کلید بازیابی'), keyInput),
    el('button', { type: 'button', class: 'primary-button', onclick: doExport }, 'دانلود پشتیبان'),
    el('div', { class: 'field' }, el('label', {}, 'بازیابی از فایل'), file), status)
}

function download(text, name) {
  const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }))
  el('a', { href: url, download: name }).click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
