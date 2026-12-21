import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'

const read = path => readFileSync(new URL('../../' + path, import.meta.url), 'utf8')
const modules = { poems: { HAFEZ_FALS: [] } }
const Kimia = { define(key, init) { init(modules[key] = {}, id => modules[id]) } }
for (const file of ['core/lib/presence', 'core/lib/sync-merge', 'tabs/calendar/care-support', 'tabs/mood/mood-unified', 'tabs/mood/sky-model', 'tabs/home/fal-records', 'tabs/memories/album-covers', 'core/lib/state-normalize'])
  runInNewContext(read(file + '.js'), { Kimia, URL, crypto })
const { sharedSkySentence, weekConstellation } = modules['tabs/mood/sky-model']
const { normalizeState, moodRecordScore } = modules['lib/state-normalize']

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

// --- CSS cascade regression (1.1.0.32 rendered the sky WHITE and
// 1.1.0.33 energy labels/placeholders were invisible on heavy purple).
// Parse every boot stylesheet in index.html order and compute winning
// background/color for train elements under both legacy themes: light
// cards + dark plum text must win. ---
const bootCss = [...read('index.html').matchAll(/<link[^>]+(?:href|data-href)="\.\/([^"]+\.css)"/g)].map(m => m[1])
const splitTop = (s, sep) => { const out = []; let d = 0, cur = ''; for (const ch of s) { if (ch === '(' || ch === '[') d++; if (ch === ')' || ch === ']') d--; if (ch === sep && d === 0) { out.push(cur); cur = '' } else cur += ch } if (cur) out.push(cur); return out }
function parseRules(css) {
  css = css.replace(/\/\*[\s\S]*?\*\//g, '')
  const rules = []; let i = 0
  const walk = () => {
    while (i < css.length) {
      const open = css.indexOf('{', i); if (open < 0) return
      const prelude = css.slice(i, open).trim(); i = open + 1
      if (prelude.startsWith('@')) { if (/keyframes/.test(prelude)) { let d = 1; while (i < css.length && d) { if (css[i] === '{') d++; if (css[i] === '}') d--; i++ } } else { walk(); if (css[i] === '}') i++ } continue }
      const close = css.indexOf('}', i); if (close < 0) return
      rules.push({ selectors: splitTop(prelude, ',').map(x => x.trim()).filter(Boolean), body: css.slice(i, close) }); i = close + 1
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
      const important = /!important\s*$/.test(m[2].trim())
      const cand = { value: m[2].replace(/!important\s*$/, '').trim(), important, spec: specificity(sel), order: rule.order, file: rule.file, sel }
      if (!best || (cand.important !== best.important ? cand.important
        : cand.spec.join() !== best.spec.join() ? cand.spec > best.spec : cand.order > best.order)) best = cand
    }
  }
  return best
}
test('mood train wins the CSS cascade with light cards and dark text', () => {
  for (const theme of ['theme-shared', 'theme-ramin']) {
    const html = el('html', [theme], { 'data-section-theme': 'us' })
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
      ['help chip selected bg', el('button', ['care-chip', 'train-chip', 'tone-mint', 'selected']), [...inTrain, journey, stationBody, el('div', ['train-chips', 'train-help-chips'])], ['background', 'background-color'], /var\(--chip-fill/i],
      ['wish input bg', el('input', [], { type: 'text' }), [...inTrain, journey, stationBody, el('label', ['mood-wish-label', 'train-wish-label'])], ['background', 'background-color'], /#FFFFFF/i],
      ['wish input color', el('input', [], { type: 'text' }), [...inTrain, journey, stationBody, el('label', ['train-wish-label'])], ['color'], /#4A2054/i],
      ['note textarea color', el('textarea'), [...inTrain, journey, stationBody, el('label', ['mood-note-label', 'train-note-label'])], ['color'], /#4A2054/i],
      ['summary ticket bg', el('div', ['train-summary-ticket']), [...inTrain, journey, stationBody], ['background', 'background-color'], /#FFF7E0/i],
      ['night card bg', el('section', ['train-night-card']), inTrain, ['background', 'background-color'], /#241A52/i],
      ['history card bg', el('section', ['train-card', 'train-history']), inTrain, ['background', 'background-color'], /#FFFFFF/i],
      ['history row small', el('small'), [...inTrain, el('section', ['train-card']), el('div', ['mood-history-row', 'train-history-row', 'kimia']), el('div')], ['color'], /#7A5570/i],
      ['generic card bg', el('section', ['content-card']), anc, ['background', 'background-color'], /var\(--section-soft\)/],
      ['generic card heading', el('h3'), [...anc, el('section', ['content-card'])], ['color'], /--section-accent/]
    ]
    for (const [name, node, ancestors, props, want] of cases) {
      const w = winner(node, ancestors, props)
      assert.ok(w && want.test(w.value), `${theme} ${name}: winner ${w?.file} ${w?.sel} = ${w?.value}`)
    }
  }
})
