import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'

const read = path => readFileSync(new URL('../../' + path, import.meta.url), 'utf8')
const modules = { poems: { HAFEZ_FALS: [] } }
const Kimia = { define(key, init) { init(modules[key] = {}, id => modules[id]) } }
for (const file of ['core/lib/presence', 'core/lib/sync-merge', 'tabs/calendar/care-support', 'tabs/mood/mood-unified', 'tabs/mood/mood-options', 'tabs/mood/sky-model', 'tabs/home/fal-records', 'tabs/memories/album-covers', 'core/lib/sticker-sheets', 'core/lib/state-normalize', 'tabs/home/home-mood'])
  runInNewContext(read(file + '.js'), { Kimia, URL, crypto })
const { sharedSkySentence, weekConstellation, groupMoodHistory, summarizeMoodDay, nextMoodSelection } = modules['tabs/mood/sky-model']
const { homeMoodCards } = modules['tabs/home/home-mood']
const { normalizeState, moodRecordScore, summarizeMoodRange } = modules['lib/state-normalize']
const { mergeStates } = modules['lib/sync-merge']
const { normalizeMoodOptions, addMoodOption, renameMoodOption, deleteMoodOption, syncOptionSelection } = modules['tabs/mood/mood-options']

test('shared train sentence follows both partners feelings', () => {
  assert.equal(sharedSkySentence(['دلتنگِ آغوشتم'], ['همش تو فکرم هستی']).key, 'missing')
  assert.match(sharedSkySentence(['دلتنگِ آغوشتم'], ['دلتنگِ آغوشتم']).fa, /دلتنگ هم/)
  assert.equal(sharedSkySentence(['ذوق دارم'], ['خوشحال و خندانم']).key, 'joy')
  assert.equal(sharedSkySentence(['دلم گرفته'], ['خسته و خواب‌آلودم']).key, 'care')
  assert.equal(sharedSkySentence(['دلم گرفته'], ['خوبم']).key, 'support')
  assert.equal(sharedSkySentence(['دلتنگِ آغوشتم'], ['خوبم']).key, 'longing')
  assert.equal(sharedSkySentence(['دلم آرومه شکر'], ['خوبم']).key, 'calm')
  assert.equal(sharedSkySentence(['خوبم'], []).key, 'waiting')
  assert.equal(sharedSkySentence([], []).key, 'empty')
  assert.ok(sharedSkySentence(['ذوق دارم'], ['ذوق دارم']).en.length > 0)
})

test('feeling selection is single: another feeling replaces, same clears', () => {
  assert.deepEqual([...nextMoodSelection([], 'خوبم')], ['خوبم'])
  assert.deepEqual([...nextMoodSelection(['خوبم'], 'ذوق دارم')], ['ذوق دارم'])
  assert.deepEqual([...nextMoodSelection(['خوبم', 'ذوق دارم'], 'دلم گرفته')], ['دلم گرفته'])
  assert.deepEqual([...nextMoodSelection(['خوبم'], 'خوبم')], [])
})

test('home mood card: both saved, one saved, none, and shareMood privacy', () => {
  const todayKey = '2026-12-21'
  const at = hour => new Date(2026, 11, 21, hour).toISOString()
  const kimia = { owner: 'Kimia', labels: ['دلتنگِ آغوشتم'], energyLevel: 4, needs: ['بغلم کن از دور'], createdAt: at(10) }
  const ramin = { owner: 'Ramin', labels: ['خوبم'], energyLevel: 3, needs: ['باهام حرف بزن'], createdAt: at(11) }
  const both = homeMoodCards({ records: [kimia, ramin], profile: 'Kimia', careShare: { shareMood: true }, privateLog: null, todayKey })
  assert.equal(both.Kimia.isToday, true); assert.equal(both.Kimia.energyLevel, 4)
  assert.deepEqual([...both.Kimia.needs], ['بغلم کن از دور']); assert.equal(both.Ramin.isToday, true)
  const one = homeMoodCards({ records: [ramin], profile: 'Kimia', careShare: null, privateLog: null, todayKey })
  assert.equal(one.Kimia.isToday, false); assert.equal(one.Ramin.isToday, true)
  const none = homeMoodCards({ records: [], profile: 'Ramin', careShare: null, privateLog: null, todayKey })
  assert.equal(none.Kimia.isToday, false); assert.equal(none.Ramin.isToday, false)
  // Privacy: shareMood off -> Ramin sees Kimiya's feeling label only; her
  // energy/needs stay in the unpublished care log and never reach home.
  const privateRecord = { owner: 'Kimia', labels: ['دلتنگِ آغوشتم'], createdAt: at(10) }
  const log = { date: todayKey, feelings: [], energy: 'خوب', helps: [], needs: ['بغلم کن از دور'], wish: '' }
  const raminView = homeMoodCards({ records: [privateRecord], profile: 'Ramin', careShare: { shareMood: false, log }, privateLog: null, todayKey })
  assert.equal(raminView.Kimia.isToday, true)
  assert.equal(raminView.Kimia.energyLevel, 0); assert.deepEqual([...raminView.Kimia.needs], [])
  const sharedView = homeMoodCards({ records: [privateRecord], profile: 'Ramin', careShare: { shareMood: true, log }, privateLog: null, todayKey })
  assert.equal(sharedView.Kimia.energyLevel, 4); assert.deepEqual([...sharedView.Kimia.needs], ['بغلم کن از دور'])
  const ownView = homeMoodCards({ records: [privateRecord], profile: 'Kimia', careShare: { shareMood: false }, privateLog: log, todayKey })
  assert.equal(ownView.Kimia.energyLevel, 4); assert.deepEqual([...ownView.Kimia.needs], ['بغلم کن از دور'])
})

test('week constellation picks the best day and survives empty data', () => {
  const at = (day, hour = 12) => new Date(2026, 11, day, hour).toISOString()
  const records = [
    { owner: 'Kimia', labels: ['دلم گرفته'], energyLevel: 1, createdAt: at(19) },
    { owner: 'Ramin', labels: ['خوبم'], energyLevel: 3, createdAt: at(19) },
    { owner: 'Kimia', labels: ['ذوق دارم'], energyLevel: 5, createdAt: at(21) },
    { owner: 'Ramin', labels: ['خوشحال و خندانم'], energyLevel: 5, createdAt: at(21) },
    // older same-day record must not replace the latest one
    { owner: 'Kimia', labels: ['عصبانی‌ام'], energyLevel: 1, createdAt: at(21, 8) }
  ]
  const week = weekConstellation(records, '2026-12-21', moodRecordScore)
  assert.equal(week.days.length, 7)
  assert.equal(week.hasData, true)
  assert.equal(week.bestDate, '2026-12-21')
  assert.equal(week.days.at(-1).best, true)
  assert.equal(week.days[0].value, null)
  const empty = weekConstellation([], '2026-12-21', moodRecordScore)
  assert.equal(empty.hasData, false)
  assert.equal(empty.bestDate, null)
})

test('mood history groups by day, newest first, both partners kept', () => {
  const at = (day, hour = 12) => new Date(2026, 11, day, hour).toISOString()
  const days = groupMoodHistory([
    { id: 'a', owner: 'Kimia', createdAt: at(19), updatedAt: at(19, 13) },
    { id: 'b', owner: 'Ramin', createdAt: at(21) },
    { id: 'c', owner: 'Kimia', createdAt: at(21, 9), updatedAt: at(21, 10) },
    { id: 'd', owner: 'Kimia', createdAt: at(21, 18), updatedAt: at(21, 19) },
    { id: 'e', owner: 'Ramin', createdAt: at(20) },
    { id: 'bad', owner: 'Kimia', createdAt: 'not-a-date' },
    { id: 'other', owner: 'Someone', createdAt: at(21) }
  ])
  assert.equal(JSON.stringify(days.map(d => d.date)), JSON.stringify(['2026-12-21', '2026-12-20', '2026-12-19']))
  assert.equal(JSON.stringify(days[0].Kimia.map(r => r.id)), JSON.stringify(['d', 'c']))
  assert.equal(JSON.stringify(days[0].Ramin.map(r => r.id)), JSON.stringify(['b']))
  assert.equal(days[1].Kimia.length, 0)
  assert.equal(days[2].Ramin.length, 0)
  assert.equal(groupMoodHistory([]).length, 0)
  assert.equal(groupMoodHistory(undefined).length, 0)
})

test('mood collections normalize safely (night answers kept harmless)', () => {
  const state = normalizeState({
    moods: [{ id: 'm1', owner: 'Kimia', labels: ['خوبم'], createdAt: '2026-12-21T10:00:00.000Z', needDoneAt: '2026-12-21T12:00:00.000Z', needDoneBy: 'Ramin' }],
    moodMeteors: [
      { id: 'a', from: 'Ramin', to: 'Kimia', createdAt: '2026-12-21T11:00:00.000Z' },
      { id: 'b', from: 'Kimia', to: 'Kimia', createdAt: '2026-12-21T12:00:00.000Z' },
      { id: 'c', from: 'Kimia', to: 'Ramin', createdAt: 'not-a-date' }
    ],
    moodNightAnswers: [
      { id: 'n1', date: '2026-12-21', owner: 'Kimia', text: 'اول', createdAt: '2026-12-21T20:00:00.000Z', updatedAt: '2026-12-21T20:00:00.000Z' },
      { id: 'n2', date: '2026-12-21', owner: 'Kimia', text: 'ویرایش‌شده', createdAt: '2026-12-21T21:00:00.000Z', updatedAt: '2026-12-21T21:00:00.000Z' },
      { id: 'n3', date: 'bad', owner: 'Ramin', text: 'x', createdAt: '2026-12-21T21:00:00.000Z' }
    ]
  })
  assert.equal(state.moods[0].needDoneBy, 'Ramin')
  assert.deepEqual(state.moodMeteors.map(m => m.id), ['a'])
  assert.equal(state.moodNightAnswers.length, 1)
  assert.equal(state.moodNightAnswers[0].text, 'ویرایش‌شده')
})

test('editable mood options: defaults seed once, stored lists stay', () => {
  const seeded = normalizeMoodOptions(undefined)
  assert.equal(JSON.stringify(seeded.Kimia.needs), JSON.stringify(['باهام حرف بزن', 'بغلم کن از دور', 'فضای آروم', 'بخندونم', 'فقط کنارم باش', 'یک پیام عاشقانه بفرست']))
  assert.equal(seeded.Ramin.helps.length, 9)
  // deleted presets stay deleted; empty stored list stays empty
  const stored = normalizeMoodOptions({ Kimia: { needs: [], helps: [' چای ', 'چای', '', 42, 'x'.repeat(90)] }, Ramin: 'junk' })
  assert.equal(JSON.stringify(stored.Kimia.needs), JSON.stringify([]))
  assert.equal(JSON.stringify(stored.Kimia.helps), JSON.stringify(['چای', 'x'.repeat(60)]))
  assert.equal(stored.Ramin.needs.length, 6)
  assert.equal(normalizeState({}).moodOptions.Kimia.needs.length, 6)
  assert.equal(JSON.stringify(normalizeState({ moodOptions: { Kimia: { needs: ['فقط این'] } } }).moodOptions.Kimia.needs), JSON.stringify(['فقط این']))
})

test('editable mood options: add rename delete and selection sync', () => {
  assert.equal(JSON.stringify(addMoodOption(['الف'], ' ب ')), JSON.stringify({ list: ['الف', 'ب'], error: null }))
  assert.equal(addMoodOption(['الف'], 'الف').error, 'duplicate')
  assert.equal(addMoodOption(['الف'], '  ').error, 'empty')
  assert.equal(JSON.stringify(renameMoodOption(['الف', 'ب'], 'الف', 'ج')), JSON.stringify({ list: ['ج', 'ب'], error: null }))
  assert.equal(renameMoodOption(['الف', 'ب'], 'الف', 'ب').error, 'duplicate')
  assert.equal(renameMoodOption(['الف'], 'نیست', 'ج').error, 'missing')
  assert.equal(JSON.stringify(deleteMoodOption(['الف', 'ب'], 'الف')), JSON.stringify({ list: ['ب'], error: null }))
  assert.equal(JSON.stringify(syncOptionSelection(['الف', 'ب'], 'الف', 'ج')), JSON.stringify(['ج', 'ب']))
  assert.equal(JSON.stringify(syncOptionSelection(['الف', 'ب'], 'الف', null)), JSON.stringify(['ب']))
  const untouched = ['ب']
  assert.equal(syncOptionSelection(untouched, 'الف', 'ج'), untouched)
  // sync merge keeps each partner's newer lists, never clobbering the other
  const merged = mergeStates(
    { moodOptions: { Kimia: { needs: ['تازه کیمیا'], helps: [], updatedAt: '2026-12-21T20:00:00.000Z' }, Ramin: { needs: ['قدیمی رامین'], helps: [], updatedAt: '2026-12-20T20:00:00.000Z' } } },
    { moodOptions: { Kimia: { needs: ['قدیمی کیمیا'], helps: [], updatedAt: '2026-12-20T20:00:00.000Z' }, Ramin: { needs: ['تازه رامین'], helps: [], updatedAt: '2026-12-21T21:00:00.000Z' } } })
  assert.equal(JSON.stringify(merged.moodOptions.Kimia.needs), JSON.stringify(['تازه کیمیا']))
  assert.equal(JSON.stringify(merged.moodOptions.Ramin.needs), JSON.stringify(['تازه رامین']))
})

// --- CSS cascade regression (1.1.0.32 rendered the sky WHITE and
// 1.1.0.33 energy labels/placeholders were invisible on heavy purple).
// Parse every boot stylesheet in index.html order and compute winning
// background/color for train elements under both legacy themes: light
// cards + dark plum text must win. ---
const bootCss = [...read('core/build/page.html').matchAll(/<link[^>]+(?:href|data-href)="\.\/([^"]+\.css)"/g)].map(m => m[1])
const splitTop = (s, sep) => { const out = []; let d = 0, cur = ''; for (const ch of s) { if (ch === '(' || ch === '[') d++; if (ch === ')' || ch === ']') d--; if (ch === sep && d === 0) { out.push(cur); cur = '' } else cur += ch } if (cur) out.push(cur); return out }
function parseRules(css) {
  css = css.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s*([{}])\s*/g, '$1')
  const rules = []; let i = 0, layered = 0
  const walk = () => {
    while (i < css.length) {
      const open = css.indexOf('{', i); if (open < 0) return
      const prelude = css.slice(i, open).trim(); i = open + 1
      if (prelude.startsWith('@')) { if (/keyframes/.test(prelude)) { let d = 1; while (i < css.length && d) { if (css[i] === '{') d++; if (css[i] === '}') d--; i++ } } else { const inLayer = prelude.startsWith('@layer'); layered += inLayer; walk(); layered -= inLayer; if (css[i] === '}') i++ } continue }
      const close = css.indexOf('}', i); if (close < 0) return
      rules.push({ selectors: splitTop(prelude, ',').map(x => x.trim()).filter(Boolean), body: css.slice(i, close), layered: layered > 0 }); i = close + 1
      if (css[i] === '}') { i++; return }
    }
  }
  walk(); return rules
}
const allRules = []
bootCss.forEach((file, fi) => parseRules(read(file)).forEach((r, ri) => allRules.push({ ...r, file, order: fi * 100000 + ri })))
function specificity(sel) {
  let a = 0, b = 0, c = 0, s = sel
  s = s.replace(/:(is|not|has)\(([^()]*(?:\([^()]*\)[^()]*)*)\)/g, (_, _f, args) => {
    const best = splitTop(args, ',').map(specificity).sort((x, y) => x[0] - y[0] || x[1] - y[1] || x[2] - y[2]).at(-1)
    a += best[0]; b += best[1]; c += best[2]; return ' '
  })
  s = s.replace(/:where\([^()]*\)/g, ' ')
  a += (s.match(/#[\w-]+/g) || []).length
  b += (s.match(/\.[\w-]+/g) || []).length + (s.match(/\[[^\]]+\]/g) || []).length + (s.match(/(?<!:):(?!:)[a-z-]+/g) || []).length
  c += (s.match(/::[a-z-]+/g) || []).length
  c += s.replace(/#[\w-]+|\.[\w-]+|\[[^\]]+\]|::?[a-z-]+(\([^)]*\))?/g, ' ').split(/[\s>+~,*]+/).filter(w => /^[a-z][a-z0-9-]*$/.test(w)).length
  return [a, b, c]
}
const el = (tag, classes = [], attrs = {}) => ({ tag, classes: new Set(classes), attrs })
function matchCompound(comp, node, ancestors) {
  let s = comp
  const pseudoEl = s.match(/::([a-z-]+)/); if (pseudoEl) return false
  let ok = true
  s = s.replace(/:(is|not|where)\(([^()]*(?:\([^()]*\)[^()]*)*)\)/g, (_, fn, args) => {
    const any = splitTop(args, ',').some(arg => matchComplex(arg.trim(), node, ancestors))
    if (fn === 'not' ? any : !any) ok = false
    return ' '
  })
  if (!ok) return false
  s = s.replace(/:has\([^()]*\)/g, ' ') // conservative: treat as matching competitor
  for (const m of s.matchAll(/\[([\w-]+)([*^$~|]?=)?(?:"([^"]*)"|'([^']*)'|([^\]]*))?\]/g)) {
    const [, name, op, dq, sq, bare] = m; const want = dq ?? sq ?? (bare || '').trim()
    const have = name === 'class' ? [...node.classes].join(' ') : node.attrs[name]
    if (have === undefined) return false
    if (op === '*=' && !String(have).includes(want)) return false
    if (op === '=' && String(have) !== want) return false
    if (op && !['*=', '='].includes(op)) return false
  }
  s = s.replace(/\[[^\]]+\]/g, ' ')
  for (const m of s.matchAll(/\.([\w-]+)/g)) if (!node.classes.has(m[1])) return false
  if (/#[\w-]+/.test(s)) return false
  if (/:root\b/.test(s) && node.tag !== 'html') return false
  const tag = s.replace(/\.[\w-]+|::?[a-z-]+(\([^)]*\))?/g, ' ').trim().split(/\s+/).filter(w => /^[a-z][a-z0-9-]*$/.test(w))[0]
  return !tag || tag === node.tag
}
function matchComplex(sel, node, ancestors) {
  const parts = []; { let d = 0, cur = ''; for (const ch of sel.trim()) { if (ch === '(' || ch === '[') d++; if (ch === ')' || ch === ']') d--; if (d === 0 && /[\s>]/.test(ch)) { if (cur) parts.push(cur); if (ch === '>') parts.push('>'); cur = '' } else cur += ch } if (cur) parts.push(cur) }
  const compounds = []; let comb = ' '
  for (const p of parts) { if (p === '>') { comb = '>'; continue } if (p === '+' || p === '~') return false; compounds.push({ comp: p, comb }); comb = ' ' }
  const matchFrom = (idx, n, anc) => {
    if (!matchCompound(compounds[idx].comp, n, anc)) return false
    if (idx === 0) return true
    if (compounds[idx].comb === '>') return anc.length > 0 && matchFrom(idx - 1, anc.at(-1), anc.slice(0, -1))
    for (let k = anc.length - 1; k >= 0; k--) if (matchFrom(idx - 1, anc[k], anc.slice(0, k))) return true
    return false
  }
  return matchFrom(compounds.length - 1, node, ancestors)
}
function winner(node, ancestors, props) {
  let best = null
  for (const rule of allRules) for (const sel of rule.selectors) {
    if (!matchComplex(sel, node, ancestors)) continue
    for (const decl of rule.body.split(';')) {
      const m = decl.match(/^\s*([\w-]+)\s*:\s*([\s\S]+)$/); if (!m || !props.includes(m[1])) continue
      // Unlayered rules beat everything in @layer base, as !important once did.
      const important = !rule.layered
      const cand = { value: m[2].trim(), important, spec: specificity(sel), order: rule.order, file: rule.file, sel }
      if (!best || (cand.important !== best.important ? cand.important
        : cand.spec.join() !== best.spec.join() ? (cand.spec[0] - best.spec[0] || cand.spec[1] - best.spec[1] || cand.spec[2] - best.spec[2]) > 0 : cand.order > best.order)) best = cand
    }
  }
  return best
}
test('mood train wins the CSS cascade with light cards and dark text', () => {
  for (const theme of ['theme-shared']) { // the app always sets theme-shared
    const html = el('html', [theme], { 'data-section-theme': 'mood' })
    const shell = el('div', ['app-shell'])
    const section = el('section', ['content-card', 'mood-dashboard', 'mood-unified', 'mood-train'])
    const anc = [html, el('body'), shell]
    const inTrain = [...anc, section]
    const bg = winner(section, anc, ['background', 'background-color'])
    assert.match(bg.value, /#FFE3D3/, `${theme} train background from ${bg.file}: ${bg.value}`)
    const journey = el('section', ['train-panel', 'train-journey', 'mood-unified-form', 'mood-form-kimia'], { id: 'care-log-home' })
    const stationBody = el('div', ['train-station-body'])
    const cases = [
      ['train title', el('h3', ['train-title']), [...inTrain, el('div', ['train-hero'])], ['color'], /#8F1457/i],
      ['subtab active bg', el('button', ['train-subtab', 'is-active']), [...inTrain, el('div', ['train-subtabs'])], ['background', 'background-color'], /#F472B6/i],
      ['subtab active color', el('button', ['train-subtab', 'is-active']), [...inTrain, el('div', ['train-subtabs'])], ['color'], /#FFFFFF/i],
      ['subtab idle color', el('button', ['train-subtab']), [...inTrain, el('div', ['train-subtabs'])], ['color'], /#6B3A5E/i],
      ['ticket bg', el('article', ['train-ticket', 'train-ticket-kimia']), [...inTrain, el('div', ['train-tickets'])], ['background', 'background-color'], /#FFFFFF/i],
      ['ticket feelings', el('p', ['train-ticket-feelings']), [...inTrain, el('article', ['train-ticket', 'train-ticket-kimia'])], ['color'], /#4A2054/i],
      ['ticket need bg', el('p', ['train-ticket-need']), [...inTrain, el('article', ['train-ticket'])], ['background', 'background-color'], /#FFF7E0/i],
      ['station title', el('span', ['train-station-title']), [...inTrain, journey, el('div', ['train-rail']), el('div', ['train-station']), el('button', ['train-station-head'])], ['color'], /#8F1457/i],
      ['station summary', el('span', ['train-station-summary']), [...inTrain, journey, el('button', ['train-station-head'])], ['color'], /#7A5570/i],
      ['station body bg', stationBody, [...inTrain, journey, el('div', ['train-station', 'is-active'])], ['background', 'background-color'], /#FFFFFF/i],
      ['question', el('b', ['train-question']), [...inTrain, journey, stationBody], ['color'], /#8F1457/i],
      ['sticker tile bg', el('button', ['train-feeling-tile', 'tone-gold']), [...inTrain, journey, stationBody, el('div', ['mood-emoji-picker', 'train-sticker-grid'])], ['background', 'background-color'], /var\(--chip-tint/i],
      ['sticker label', el('small'), [...inTrain, journey, stationBody, el('div', ['train-sticker-grid']), el('button')], ['color'], /#6B3A5E/i],
      ['sticker selected bg', el('button', ['train-feeling-tile', 'tone-pink', 'selected']), [...inTrain, journey, stationBody, el('div', ['train-sticker-grid'])], ['background', 'background-color'], /var\(--chip-fill/i],
      ['sticker selected label', el('small'), [...inTrain, journey, stationBody, el('div', ['train-sticker-grid']), el('button', ['selected'])], ['color'], /#FFFFFF/i],
      ['energy step bg', el('button', ['mood-energy-step']), [...inTrain, journey, stationBody, el('div', ['mood-energy-row', 'train-energy-row'])], ['background', 'background-color'], /#FFF9FC/i],
      ['energy label', el('small'), [...inTrain, journey, stationBody, el('div', ['train-energy-row']), el('button', ['mood-energy-step'])], ['color'], /#6B3A5E/i],
      ['energy selected label', el('small'), [...inTrain, journey, stationBody, el('div', ['train-energy-row']), el('button', ['mood-energy-step', 'selected'])], ['color'], /#92600A/i],
      ['need sentence color', el('p', ['train-need-sentence']), [...inTrain, journey, stationBody], ['color'], /#831843/i],
      ['need sentence bg', el('p', ['train-need-sentence']), [...inTrain, journey, stationBody], ['background', 'background-color'], /#FFF0F7/i],
      ['need chip bg', el('button', ['care-chip', 'train-chip', 'tone-blue']), [...inTrain, journey, stationBody, el('div', ['care-chips', 'train-chips', 'train-need-chips'])], ['background', 'background-color'], /var\(--chip-tint/i],
      ['need chip color', el('button', ['care-chip', 'train-chip', 'tone-blue']), [...inTrain, journey, stationBody, el('div', ['care-chips', 'train-chips'])], ['color'], /var\(--chip-ink/i],
      ['need chip tone tint', el('button', ['care-chip', 'train-chip', 'tone-blue']), [...inTrain, journey, stationBody, el('div', ['train-chips'])], ['--chip-tint'], /#E0F2FE/i],
      ['need chip tone fill', el('button', ['care-chip', 'train-chip', 'tone-pink']), [...inTrain, journey, stationBody, el('div', ['train-chips'])], ['--chip-fill'], /#DB2777/i],
      ['need chip selected bg', el('button', ['care-chip', 'train-chip', 'tone-green', 'selected']), [...inTrain, journey, stationBody, el('div', ['train-chips'])], ['background', 'background-color'], /var\(--chip-fill/i],
      ['need chip selected color', el('button', ['care-chip', 'train-chip', 'tone-gold', 'selected']), [...inTrain, journey, stationBody, el('div', ['train-chips'])], ['color'], /#FFFFFF/i],
      ['help chip tone tint', el('button', ['care-chip', 'train-chip', 'tone-peach']), [...inTrain, journey, stationBody, el('div', ['train-chips', 'train-help-chips'])], ['--chip-tint'], /#FFEDD5/i],
      ['options editor bg', el('div', ['train-options-editor']), [...inTrain, journey, stationBody], ['background', 'background-color'], /#FFF7FB/i],
      ['options chip bg', el('span', ['care-chip', 'train-chip', 'train-options-chip', 'tone-rose']), [...inTrain, journey, stationBody, el('div', ['train-options-editor']), el('div', ['train-options-row'])], ['background', 'background-color'], /var\(--chip-tint/i],
      ['options chip color', el('span', ['care-chip', 'train-chip', 'train-options-chip', 'tone-rose']), [...inTrain, journey, stationBody, el('div', ['train-options-editor']), el('div', ['train-options-row'])], ['color'], /var\(--chip-ink/i],
            ['options add input bg', el('input'), [...inTrain, journey, stationBody, el('div', ['train-options-editor']), el('div', ['train-options-add'])], ['background', 'background-color'], /#fff/i],
      ['options add input color', el('input'), [...inTrain, journey, stationBody, el('div', ['train-options-editor']), el('div', ['train-options-add'])], ['color'], /#4A2054/i],
      ['options save bg', el('button', ['train-options-save']), [...inTrain, journey, stationBody, el('div', ['train-options-editor']), el('div', ['train-options-add'])], ['background', 'background-color'], /#F472B6/i],
      ['options save color', el('button', ['train-options-save']), [...inTrain, journey, stationBody, el('div', ['train-options-editor'])], ['color'], /#FFFFFF/i],
      ['options menu button bg', el('button', ['train-options-menu-button']), [...inTrain, journey, stationBody, el('div', ['train-options-head'])], ['background', 'background-color'], /#FFFFFF/i],
      ['help chip selected bg', el('button', ['care-chip', 'train-chip', 'tone-mint', 'selected']), [...inTrain, journey, stationBody, el('div', ['train-chips', 'train-help-chips'])], ['background', 'background-color'], /var\(--chip-fill/i],
      ['wish input bg', el('input', [], { type: 'text' }), [...inTrain, journey, stationBody, el('label', ['mood-wish-label', 'train-wish-label'])], ['background', 'background-color'], /#FFFFFF/i],
      ['wish input color', el('input', [], { type: 'text' }), [...inTrain, journey, stationBody, el('label', ['train-wish-label'])], ['color'], /#4A2054/i],
      ['note textarea color', el('textarea'), [...inTrain, journey, stationBody, el('label', ['mood-note-label', 'train-note-label'])], ['color'], /#4A2054/i],
      ['summary ticket bg', el('div', ['train-summary-ticket']), [...inTrain, journey, stationBody], ['background', 'background-color'], /#FFF7E0/i],
      ['night card bg', el('section', ['train-night-card']), inTrain, ['background', 'background-color'], /#241A52/i],
      ['history card bg', el('section', ['train-card', 'train-history']), inTrain, ['background', 'background-color'], /#FFFFFF/i],
      ['history day head', el('h5', ['train-history-day-head']), [...inTrain, el('section', ['train-card', 'train-history']), el('section', ['train-history-day'])], ['color'], /#8F1457/i],
      ['history mini kimia bg', el('article', ['train-history-mini', 'train-history-mini-kimia']), [...inTrain, el('section', ['train-history']), el('div', ['train-history-pair'])], ['background', 'background-color'], /#FFF5F9/i],
      ['history mini ramin bg', el('article', ['train-history-mini', 'train-history-mini-ramin']), [...inTrain, el('section', ['train-history']), el('div', ['train-history-pair'])], ['background', 'background-color'], /#F2FAFF/i],
      ['history feeling chip color', el('span', ['train-history-feeling-chip']), [...inTrain, el('article', ['train-history-mini', 'train-history-mini-kimia']), el('div', ['train-history-record']), el('div', ['train-history-feelings'])], ['color'], /#4A2054/i],
      ['history feeling chip border', el('span', ['train-history-feeling-chip']), [...inTrain, el('article', ['train-history-mini', 'train-history-mini-ramin']), el('div', ['train-history-record']), el('div', ['train-history-feelings'])], ['border', 'border-color'], /#7DD3FC/i],
      ['history select hint color', el('p', ['train-history-select-hint']), [...inTrain, el('section', ['train-history'])], ['color'], /#9D174D/i],
      ['history need bg', el('p', ['train-history-need']), [...inTrain, el('article', ['train-history-mini']), el('div', ['train-history-record'])], ['background', 'background-color'], /#FFF7E0/i],
      ['history note', el('p', ['train-history-note']), [...inTrain, el('article', ['train-history-mini']), el('div', ['train-history-record'])], ['color'], /#6B3A5E/i],
      ['history none', el('span', ['train-history-none']), [...inTrain, el('article', ['train-history-mini', 'is-empty']), el('div', ['train-history-empty-row'])], ['color'], /#7A5570/i],
      ['history menu button bg', el('button', ['mood-history-menu-button', 'train-history-menu-button']), [...inTrain, el('article', ['train-history-mini']), el('div', ['train-history-record']), el('div', ['train-history-record-head'])], ['background', 'background-color'], /#FFFFFF/i],
      ['week summary score bg', el('div', ['train-week-summary-score']), [...inTrain, el('section', ['train-card', 'train-week-summary'])], ['background', 'background-color'], /#FFF7E0/i],
      ['week summary sentence', el('p', ['train-week-summary-sentence']), [...inTrain, el('section', ['train-card', 'train-week-summary'])], ['color'], /#6B3A5E/i],
      // 1.1.0.42 (Kimiya): every tab except حال دل ما back to 1.1.0.29
      // colours — plain near-white cards, no vivid section gradient.
      ['generic card bg', el('section', ['content-card']), anc, ['background', 'background-color'], /rgba\(255,255,255,\.94\)|#fff/i],
      ['dreams entry bg', el('div', ['dream-entry']), [...anc, el('section', ['content-card', 'dreams-redesign']), el('div', ['dream-group'])], ['background', 'background-color'], /rgba\(255,255,255,\.94\)|#fff|#F3F9FE/i],
      ['generic card heading', el('h3'), [...anc, el('section', ['content-card'])], ['color'], /--text-main|#[0-9a-f]{3,6}/i]
    ]
    for (const [name, node, ancestors, props, want] of cases) {
      const w = winner(node, ancestors, props)
      assert.ok(w && want.test(w.value), `${theme} ${name}: winner ${w?.file} ${w?.sel} = ${w?.value}`)
    }
  }
})

test('non-mood section colours are the 1.1.0.29 values, mood keeps current', () => {
  const vars = [
    ['us', '--section-soft', /#FCE7F3/i], ['us', '--section-soft-2', /#E0F2FE/i],
    ['dreams', '--section-soft', /#F5F0FF/i], ['dreams', '--section-soft-2', /#FFF0F7/i], // dreams.css own vars, unchanged since 29
    ['calendar', '--section-soft', /#F4EEFF/i], ['letters', '--section-soft', /#FFF5F8/i],
    ['album', '--section-soft', /#FFF0EC/i], ['finance', '--section-soft', /#E9FBF5/i],
    ['mood', '--section-soft', /#FBD3E8/i], ['mood', '--section-soft-2', /#CFE9FD/i]
  ]
  for (const [theme, prop, want] of vars) {
    const w = winner(el('html', ['theme-shared'], { 'data-section-theme': theme }), [], [prop])
    assert.ok(w && want.test(w.value), `${theme} ${prop}: ${w?.file} ${w?.sel} = ${w?.value}`)
  }
  const sky = winner(el('div', ['sky-city', 'is-kimia']), [el('html', ['theme-shared']), el('body'), el('div', ['app-shell'])], ['background', 'background-color'])
  assert.match(sky.value, /#ffe4f1/i, `sky kimia city back to 29: ${sky.file} ${sky.value}`)
})

test('several check-ins a day: dominant feelings, average energy, needs union', () => {
  const at = hour => new Date(2026, 11, 21, hour).toISOString()
  const records = [
    { id: 'k1', owner: 'Kimia', labels: ['دلم گرفته'], energyLevel: 2, needs: ['فضای آروم'], createdAt: at(9) },
    { id: 'k2', owner: 'Kimia', labels: ['خوبم'], energyLevel: 4, needs: ['باهام حرف بزن'], createdAt: at(13) },
    { id: 'k3', owner: 'Kimia', labels: ['خوبم', 'ذوق دارم'], energyLevel: 5, needs: ['باهام حرف بزن'], wish: 'یک پیام عاشقانه بفرست', createdAt: at(18) },
    { id: 'r1', owner: 'Ramin', labels: ['دلتنگِ آغوشتم'], energyLevel: 3, needs: ['بغلم کن از دور'], createdAt: at(10) },
    { id: 'old', owner: 'Kimia', labels: ['عصبانی‌ام'], energyLevel: 1, createdAt: new Date(2026, 11, 20, 9).toISOString() }
  ]
  const day = summarizeMoodDay(records, '2026-12-21')
  assert.equal(day.Kimia.count, 3)
  assert.equal(day.Kimia.latest.id, 'k3')
  assert.equal(JSON.stringify(day.Kimia.dominantLabels), JSON.stringify(['خوبم', 'ذوق دارم']))
  assert.equal(day.Kimia.avgEnergy, 3.7)
  assert.equal(JSON.stringify(day.Kimia.needs), JSON.stringify(['باهام حرف بزن', 'یک پیام عاشقانه بفرست', 'فضای آروم']))
  assert.equal(day.count, 4)
  assert.equal(day.avgEnergy, 3.5)
  assert.ok(day.dominantLabels.includes('خوبم'))
  // home shows the latest entry, counts the day, keeps privacy
  const cards = homeMoodCards({ records, profile: 'Kimia', careShare: { shareMood: true }, privateLog: null, todayKey: '2026-12-21' })
  assert.equal(cards.Kimia.count, 3)
  assert.equal(JSON.stringify(cards.Kimia.labels), JSON.stringify(['خوبم', 'ذوق دارم']))
  assert.equal(cards.Kimia.avgEnergy, 3.7)
  assert.equal(cards.Ramin.count, 1)
})

test('old one-entry-per-day data migrates untouched; week averages every entry', () => {
  const state = normalizeState({
    moods: [{ id: 'legacy', owner: 'Kimia', labels: ['خوبم'], energyLevel: 4, needs: ['فضای آروم'], createdAt: '2026-12-21T08:00:00.000Z', updatedAt: '2026-12-21T09:00:00.000Z' }]
  })
  assert.equal(state.moods.length, 1)
  assert.equal(state.moods[0].id, 'legacy')
  assert.equal(state.moods[0].energyLevel, 4)
  const range = { start: new Date(2026, 11, 21), end: new Date(2026, 11, 22) }
  const at = hour => new Date(2026, 11, 21, hour).toISOString()
  const [kimia] = summarizeMoodRange([
    { id: 'a', owner: 'Kimia', labels: ['دلم پر از عشق توئه'], createdAt: at(9) },
    { id: 'b', owner: 'Kimia', labels: ['عصبانی‌ام'], createdAt: at(18) }
  ], range)
  assert.equal(kimia.days, 1)
  // scores 5 and 1 average to 3 -> (3-1)*25 = 50, not latest-only 0
  assert.equal(kimia.score, 50)
})
