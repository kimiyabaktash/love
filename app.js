// Shell: header, navigation, hash routing and view lifecycle.
import { createDataSource } from './core/data.js'
import { createVaultStore, createMemoryStore } from './core/services/local-store.js'
import { runDailyChecks } from './core/services/reminders.js'
import { createGoogleAuth } from './core/services/google-auth.js'
import { createDrive } from './core/services/drive.js'
import { createSyncEngine } from './core/services/sync-engine.js'
import { routeById } from './core/routes.js'
import { renderHeader } from './core/components/header.js'
import { renderNav } from './core/components/nav.js'
import { renderOnboarding } from './core/onboarding.js'
import { el } from './core/lib/dom.js'

const root = document.getElementById('app')
let data = null
let sync = null
let viewAbort = null
let renderToken = 0

const go = id => { if (location.hash.slice(1) === id) show(); else location.hash = id }

async function show() {
  viewAbort?.abort()
  viewAbort = new AbortController()
  const { signal } = viewAbort
  const token = ++renderToken
  if (!data.state.profile) {
    root.replaceChildren(renderOnboarding(data, sync, () => go('home')))
    return
  }
  const route = routeById(location.hash.slice(1))
  document.documentElement.dataset.section = route.id
  document.title = `${route.title} · Infinite Love`
  let view
  try {
    const mod = await route.load()
    if (token !== renderToken) return
    view = mod.render({ data, sync, go, signal, route, refresh: show })
  } catch (error) {
    view = el('p', { class: 'empty-state', role: 'alert' }, 'این بخش باز نشد. دوباره تلاش کن.')
    console.error(error)
  }
  const [menu, heart] = renderNav(route.id, signal)
  const notice = data.lastError && el('p', { class: 'storage-warning', role: 'alert' },
    data.lastError === 'quota' ? 'حافظه دستگاه پر است؛ آخرین تغییر ذخیره نشد.' : 'ذخیره روی دستگاه ناموفق بود.')
  const conflicts = data.conflicts().length
  const conflictNote = conflicts > 0 && route.id !== 'settings' && el('a', { class: 'storage-warning conflict-note', href: '#settings' },
    `${conflicts.toLocaleString('fa-IR')} تغییر هم‌زمان منتظر انتخاب شماست`)
  root.replaceChildren(renderHeader(data, sync, go), el('main', { class: 'app-main', id: 'main' }, notice, conflictNote, view), menu, heart)
  data.subscribe(() => { if (!signal.aborted) show() }, signal)
}

async function boot() {
  let store, initial = null
  try { store = await createVaultStore(); initial = await store.load() }
  catch (error) {
    console.error(error)
    store = createMemoryStore()
    root.replaceChildren(el('p', { class: 'storage-warning', role: 'alert' }, 'حافظه‌ی امن این مرورگر در دسترس نیست؛ تغییرات فقط تا بستن صفحه می‌مانند.'))
  }
  data = createDataSource(store, initial)
  const auth = createGoogleAuth({ linked: () => !!data.state.prefs.driveLinked, onLinkedChange: v => data.state.prefs.driveLinked !== v && data.setPref('driveLinked', v),
    onToken: () => sync?.onToken() })
  sync = createSyncEngine({ data, store, auth, drive: createDrive(() => auth.token()) })
  sync.subscribe(() => { const chip = document.querySelector('.app-header'); if (chip && data.state.profile) chip.replaceWith(renderHeader(data, sync, go)) })
  await sync.start()
  window.addEventListener('hashchange', () => { show(); scrollTo(0, 0) })
  await show()
  runDailyChecks(data)
}

boot()

if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('./sw.js').catch(() => {})
