import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
const read = path => readFileSync(new URL('../../' + path, import.meta.url), 'utf8')

test('ticking a dream moves it to lived dreams and edit carries its date', () => {
  const dreams = read('tabs/dreams/dreams.js')
  assert.match(dreams, /setDreamDone\(dream\.id, event\.currentTarget\.checked\)/)
  assert.match(dreams, /تاریخ زندگی‌کردنش/)
  const model = read('tabs/dreams/model.js')
  assert.match(model, /editingDreamDate/)
  assert.match(model, /done: editingDreamDate \? true : dream\.done/)
})

test('shared bank card uses Kimiya watercolor art', () => {
  const css = read('tabs/money/shared-budgets.css')
  assert.match(css, /background:var\(--bankcard-art/)
})

test('money action icons are Kimiya artwork', () => {
  const js = read('tabs/money/shared-budgets.js')
  for (const kind of ['deposit','withdraw','saving','tithe']) assert.match(js, new RegExp("kind: '" + kind + "'"))
  const css = read('tabs/money/shared-budgets.css')
  assert.match(css, /--money-icon-deposit/)
})

test('account buttons show totals, bank card has no names row', () => {
  const js = read('tabs/money/shared-budgets.js')
  // Deposit/withdraw/tithe totals like saving, number + unit only;
  // «قلک» stays only under saving.
  for (const field of ['received', 'spent', 'tithePaid'])
    assert.match(js, new RegExp('className: "sb-action-total",\\s*children: summaries\\.map\\(sm => money\\(sm\\.' + field + ', sm\\.currency\\)\\)'))
  assert.match(js, /sb-action-total sb-saving-total"[\s\S]*?tr\('قلک', 'Piggy'\), ": ", summaries\.map\(sm => money\(sm\.saved/)
  assert.equal((js.match(/sb-action-total/g) || []).length, 4)
  // Names row removed from the bank card; title + balance stay.
  assert.equal(js.includes('sb-bankcard-names'), false)
  assert.equal(read('tabs/money/shared-budgets.css').includes('sb-bankcard-names'), false)
  assert.match(js, /کارت مشترک ما/)
  assert.match(js, /sb-bankcard-balance/)
})

test('cinema ticket replaces movie rating and notes', () => {
  const js = read('tabs/music/music.js')
  assert.match(js, /بلیت سینمای ما/)
  assert.match(js, /دوباره ببینیمش؟/)
  assert.match(js, /بلیت سریال ما/)
  assert.match(js, /نشانک کتاب ما/)
  assert.match(js, /با هم خواندیم/)
  assert.match(js, /تاریخ خواندن/)
  assert.match(js, /دوباره بخوانیمش؟/)
  assert.equal(js.includes('نظر کوتاه'), false)
  assert.equal(js.includes('حس فیلم'), false)
  // The ticket date picker needs profile/language; without profile it
  // threw and aborted the whole render (duplicated panels on phone).
  assert.match(js, /label: ticket\.date,[\s\S]*?profile: profile,\s*language: language/)
  assert.match(read('core/lib/date-calendar.js'), /String\(profile \|\| 'shared'\)/)
})

// Real render of the library screen (Kimiya's screenshots, 1.1.0.122):
// switching subtabs must show exactly one panel, once, and every ticket
// row (head/stamp, date, hearts, again) must actually render.
test('library subtabs render one panel once with full ticket rows', async () => {
  class El {
    constructor(tag) { this.localName = tag; this.nodeType = 1; this.children = []; this.parent = null; this.attrs = {}; this.style = { setProperty() {} }; this.namespaceURI = 'x' }
    get firstChild() { return this.children[0] || null }
    get nextSibling() { if (!this.parent) return null; return this.parent.children[this.parent.children.indexOf(this) + 1] || null }
    insertBefore(node, ref) { node.remove(); const i = ref ? this.children.indexOf(ref) : -1; i < 0 ? this.children.push(node) : this.children.splice(i, 0, node); node.parent = this; return node }
    remove() { if (this.parent) { this.parent.children.splice(this.parent.children.indexOf(this), 1); this.parent = null } }
    setAttribute(k, v) { this.attrs[k] = String(v) } removeAttribute(k) { delete this.attrs[k] }
    addEventListener(k, v) { (this.listeners ??= {})[k] = [...(this.listeners[k] || []), v] } removeEventListener() {}
    click() { for (const f of (this.listeners?.click || [])) f({}) }
    get textContent() { return this.children.map(c => c.nodeType === 3 ? c.data : c.textContent).join(' ') }
  }
  const document = {
    createElement: t => new El(t),
    createElementNS: (ns, t) => { const e = new El(t); e.namespaceURI = ns; return e },
    createTextNode: t => ({ nodeType: 3, data: String(t), parent: null,
      remove() { if (this.parent) { this.parent.children.splice(this.parent.children.indexOf(this), 1); this.parent = null } },
      get nextSibling() { if (!this.parent) return null; return this.parent.children[this.parent.children.indexOf(this) + 1] || null } }),
    addEventListener() {}, removeEventListener() {},
  }
  const sandbox = { console, document, setTimeout, queueMicrotask, crypto: globalThis.crypto }
  sandbox.window = sandbox
  const registry = new Map(), cache = new Map()
  sandbox.Kimia = { define: (name, fn) => registry.set(name, fn) }
  const get = name => {
    if (!cache.has(name)) { const exports = {}; cache.set(name, exports); registry.get(name)(exports, get, { getItem: () => null, setItem() {} }) }
    return cache.get(name)
  }
  const icon = () => function Icon() { return sandbox.Dom.element('span', { children: '•' }) }
  cache.set('icons', Object.fromEntries(['Heart','Music2','Sparkles','Plus','Trash2','Pencil','CalendarDays','ChevronLeft','ChevronRight','X'].map(n => [n, icon()])))
  cache.set('components/MusicPlayer', { default: function MusicPlayer() { return sandbox.Dom.element('div', { children: 'player' }) } })
  cache.set('components/OverflowMenu', { default: function OverflowMenu(props) { return sandbox.Dom.element('span', { className: props.wrapClassName, children: [sandbox.Dom.element('button', { children: '⋮' }), sandbox.Dom.element('div', { children: props.children(() => {}) })] }) } })
  cache.set('components/SectionArt', { default: function SectionArt() { return sandbox.Dom.element('div', { children: 'art' }) } })
  cache.set('tabs/music/music-lyrics', { musicSentDateKey: () => '2026-06-01' })
  cache.set('tabs/music/music-link', { parseMusicLink: () => ({ kind: 'none' }) })
  let setTasteTab
  const track = { id: 'm1', title: 'آهنگ نمونه', artist: 'خواننده', mood: 'عاشقانه', memory: 'خاطره', lyrics: '', link: '' }
  cache.set('tabs/music/model', { useModel: () => {
    const [tasteTab, setTab] = sandbox.ViewState.state('music'); setTasteTab = setTab
    const [mediaFormOpen, setMediaFormOpen] = sandbox.ViewState.state(false)
    const [mediaEditingId, setMediaEditingId] = sandbox.ViewState.state(null)
    const [mediaTitle, setMediaTitle] = sandbox.ViewState.state('')
    const [mediaNote, setMediaNote] = sandbox.ViewState.state('')
    const noop = () => {}
    return { language: 'fa', profile: 'Kimia', tr: fa => fa,
      data: { music: [track], sharedMedia: [
        { id: 'f1', kind: 'فیلم', title: 'فیلم نمونه', status: 'در نوبت', note: '', kimiaRating: 8, raminRating: 8 },
        { id: 's1', kind: 'سریال', title: 'سریال نمونه', status: 'تمام‌شده', note: '', watchedAt: '2026-06-02', hearts: 4, rewatch: true },
        { id: 'b1', kind: 'کتاب', title: 'کتاب نمونه', status: 'تمام‌شده', note: '', watchedAt: '2026-06-03', hearts: 5, rewatch: false } ] },
      setData: noop, musicTitle: '', setMusicTitle: noop, musicArtist: '', setMusicArtist: noop, musicMood: 'عاشقانه', setMusicMood: noop,
      musicMemory: '', setMusicMemory: noop, musicLink: '', setMusicLink: noop, musicLyrics: '', setMusicLyrics: noop,
      musicDate: '2026-06-01', setMusicDate: noop, musicEditingId: null, musicFormOpen: false, setMusicFormOpen: noop,
      openLyricsId: null, setOpenLyricsId: noop, musicSearch: '', setMusicSearch: noop, musicMoodFilter: 'all', setMusicMoodFilter: noop,
      tasteTab, setTasteTab: setTab, mediaTitle, setMediaTitle, mediaNote, setMediaNote,
      mediaFilter: 'همه', setMediaFilter: noop, mediaFormOpen, mediaEditingId,
      startAddMedia: () => { setMediaEditingId(null); setMediaTitle(''); setMediaNote(''); setMediaFormOpen(true) },
      startEditMedia: item => { setMediaEditingId(item.id); setMediaTitle(item.title); setMediaNote(item.note || ''); setMediaFormOpen(true) },
      resetMediaForm: () => { setMediaTitle(''); setMediaNote(''); setMediaEditingId(null); setMediaFormOpen(false) },
      saveMedia: () => setMediaFormOpen(false), deleteMedia: noop, musicMoods: ['عاشقانه'], visibleMusic: [track],
      resetMusicForm: noop, startEditMusic: noop, addMusicTrack: noop, deleteMusicTrack: noop }
  } })
  for (const f of ['core/state.js', 'core/dom.js', 'core/lib/date-calendar.js', 'core/components/DualDatePicker.js', 'tabs/music/music.js'])
    runInNewContext(read(f), sandbox, { filename: f })
  const host = new El('div')
  sandbox.Dom.mount(host, () => sandbox.Dom.element(get('tabs/music/screen').default, {}))
  const count = s => host.textContent.split(s).length - 1
  const tick = () => new Promise(r => setTimeout(r, 10))
  const panels = ['موسیقی مشترک ما', 'فیلم‌های ما', 'سریال‌های ما', 'کتاب‌های ما']
  const expectOnly = async (tab, panel, rows, absent) => {
    setTasteTab(tab); await tick(); setTasteTab(tab); await tick()
    for (const p of panels) assert.equal(count(p), p === panel ? 1 : 0, `${tab}: panel ${p}`)
    for (const row of rows) assert.equal(count(row), 1, `${tab}: row ${row}`)
    for (const s of absent) assert.equal(count(s), 0, `${tab}: absent ${s}`)
  }
  assert.equal(count('موسیقی مشترک ما'), 1)
  await expectOnly('فیلم', 'فیلم‌های ما',
    ['بلیت سینمای ما', 'با هم دیدیم', 'تاریخ دیدن', 'قلب‌های ما', 'دوباره ببینیمش؟'],
    ['موسیقی مشترک ما', 'نشانک کتاب ما', 'نظر', 'امتیاز', 'حس فیلم', 'وضعیت', 'همه وضعیت‌ها', 'در حال تجربه'])
  await expectOnly('سریال', 'سریال‌های ما',
    ['بلیت سریال ما', 'با هم دیدیم', 'تاریخ دیدن', 'قلب‌های ما', 'دوباره ببینیمش؟'],
    ['بلیت سینمای ما', 'نشانک کتاب ما', 'نظر', 'امتیاز', 'حس فیلم', 'وضعیت', 'همه وضعیت‌ها', 'در حال تجربه'])
  await expectOnly('کتاب', 'کتاب‌های ما',
    ['نشانک کتاب ما', 'با هم خواندیم', 'تاریخ خواندن', 'قلب‌های ما', 'دوباره بخوانیمش؟'],
    ['بلیت سینمای ما', 'بلیت سریال ما', 'با هم دیدیم', 'تاریخ دیدن', 'دوباره ببینیمش؟', 'نظر', 'امتیاز', 'حس فیلم', 'وضعیت', 'همه وضعیت‌ها', 'در حال تجربه'])
  await expectOnly('music', 'موسیقی مشترک ما', ['آهنگ نمونه'], ['فیلم‌های ما', 'بلیت سینمای ما'])
  await expectOnly('فیلم', 'فیلم‌های ما', ['بلیت سینمای ما', 'قلب‌های ما'], ['موسیقی مشترک ما'])

  // 1.1.0.123 layout: add form behind its own button (closed by
  // default), title + ⋮ edit/delete + ticket all inside one card.
  const walk = (n, out = []) => { if (n.nodeType === 1) { out.push(n); n.children.forEach(c => walk(c, out)) } return out }
  const buttonWith = text => walk(host).find(e => e.localName === 'button' && e.textContent.includes(text))
  assert.equal(count('＋ فیلم تازه'), 1)
  assert.equal(count('افزودن به دنیای مشترک'), 0, 'add form closed by default')
  const card = walk(host).find(e => e.localName === 'article' && (e.attrs.class || '').includes('taste-media-card'))
  assert.ok(card, 'media card exists')
  for (const inside of ['فیلم نمونه', '⋮', 'ویرایش', 'حذف', 'بلیت سینمای ما', 'قلب‌های ما'])
    assert.ok(card.textContent.includes(inside), `inside card: ${inside}`)
  // 1.1.0.130: the cream ticket is the whole card — title + ⋮ inside
  // it, nothing outside it, no status row or status filter.
  assert.equal(card.children.length, 1, 'card is only the cream ticket')
  const ticketEl = card.children[0]
  assert.ok((ticketEl.attrs.class || '').includes('cinema-ticket'), 'sole child is the ticket')
  for (const inside of ['فیلم نمونه', '⋮', 'ویرایش', 'حذف'])
    assert.ok(ticketEl.textContent.includes(inside), `inside cream ticket: ${inside}`)
  assert.equal(count('وضعیت'), 0, 'no status anywhere')
  assert.equal(count('همه وضعیت‌ها'), 0, 'no status filter')
  buttonWith('＋ فیلم تازه').click(); await tick()
  assert.equal(count('افزودن به دنیای مشترک'), 1, 'add form opens on tap')
  buttonWith('لغو').click(); await tick()
  assert.equal(count('افزودن به دنیای مشترک'), 0, 'cancel closes add form')
  buttonWith('ویرایش').click(); await tick()
  assert.equal(count('ویرایش فیلم'), 1, 'edit form auto-opens from ⋮')
  assert.equal(count('ذخیره‌ی ویرایش'), 1)
  buttonWith('لغو').click(); await tick()
  assert.equal(count('ذخیره‌ی ویرایش'), 0)
  await expectOnly('کتاب', 'کتاب‌های ما', ['＋ کتاب تازه', 'نشانک کتاب ما'], ['افزودن به دنیای مشترک', 'بلیت سینمای ما'])
  await expectOnly('سریال', 'سریال‌های ما', ['＋ سریال تازه', 'بلیت سریال ما'], ['افزودن به دنیای مشترک'])
})

test('media card menu sits top-left and add form starts closed', () => {
  const css = read('core/styles/library-fit.css')
  assert.match(css, /\.taste-media-card-head\{[^}]*flex-direction:row!important/)
  assert.match(css, /\.taste-media-menu\{[^}]*margin-inline-start:auto!important/)
  const model = read('tabs/music/model.js')
  assert.match(model, /mediaFormOpen, setMediaFormOpen\] = ViewState\.state\(false\)/)
  assert.match(model, /startEditMedia/)
  const js = read('tabs/music/music.js')
  assert.equal(js.includes('همه وضعیت‌ها'), false)
  assert.equal(js.includes('در حال تجربه'), false)
  assert.equal(js.includes('taste-status-label'), false)
  assert.match(css, /\.taste-media-card\{[^}]*background:transparent!important/)
  assert.match(js, /taste-media-add-toggle/)
  assert.match(js, /mediaFormOpen && Dom\.element\("div", \{\s*className: "shared-form taste-media-form"/)
})
