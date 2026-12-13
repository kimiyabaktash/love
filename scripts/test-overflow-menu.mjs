// Shared three-dot menu: viewport clamping math + every section uses it.
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import assert from 'node:assert'

const out = mkdtempSync(join(tmpdir(), 'overflow-menu-test-'))
execFileSync(join(process.cwd(), 'node_modules/.bin/tsc'),
  ['src/overflow-menu-position.ts', '--module', 'esnext', '--moduleResolution', 'bundler',
   '--target', 'es2022', '--jsx', 'react-jsx', '--outDir', out],
  { stdio: 'inherit' })
const { clampMenuPosition } = await import(join(out, 'overflow-menu-position.js'))

const VW = 390, VH = 844, W = 230, H = 240
// Trigger at physical top-left (calendar/music cards): opens rightward, inside.
let pos = clampMenuPosition({ left: 20, right: 58, top: 100, bottom: 138 }, W, H, VW, VH)
assert.equal(pos.left, 20); assert.equal(pos.up, false)
assert.ok(pos.left + W <= VW - 12)
// Trigger at top-right: panel right edge aligns, still inside.
pos = clampMenuPosition({ left: 332, right: 370, top: 100, bottom: 138 }, W, H, VW, VH)
assert.equal(pos.left + W, 370); assert.ok(pos.left >= 12)
// Narrow phone: width caps to viewport minus margins.
pos = clampMenuPosition({ left: 8, right: 46, top: 100, bottom: 138 }, W, H, 320, VH)
assert.ok(pos.left >= 12 && pos.left + Math.min(W, 320 - 24) <= 320 - 12 + 0.001)
// Near the bottom nav: flips upward, never under it.
pos = clampMenuPosition({ left: 20, right: 58, top: 700, bottom: 738 }, W, H, VW, VH)
assert.equal(pos.up, true); assert.ok(pos.top + H <= 700)
// Every position stays inside the viewport.
for (const left of [0, 40, 180, 330, 380]) {
  for (const top of [0, 300, 600, 800]) {
    const p = clampMenuPosition({ left, right: left + 38, top, bottom: top + 38 }, W, H, VW, VH)
    assert.ok(p.left >= 12 && p.left + W <= VW - 12 + 0.001, `left ${p.left}`)
    assert.ok(p.top >= 12 && p.top + H <= VH - 12 + 0.001, `top ${p.top}`)
  }
}

// All three-dot menus in the app go through the shared component.
const app = readFileSync('src/App.tsx', 'utf8')
for (const id of ["'work-'", "'music-'", "'cycle-'", "'dream-'", "'dream-done-'"]) {
  assert.ok(app.includes('OverflowMenu id={' + id), 'shared menu: ' + id)
}
for (const legacy of ['work-event-menu-up', 'dream-action-menu', 'cycle-history-menu"', 'music-menu"']) {
  assert.ok(!app.includes(legacy), 'legacy clipped panel removed: ' + legacy)
}
assert.ok(app.includes('فقط همین جلسه') && app.includes('همه‌ی تکرارها'), 'recurrence scope kept')
const menu = readFileSync('src/OverflowMenu.tsx', 'utf8')
for (const needle of ['Escape', 'pointerdown', "'scroll'", 'claimMenu', 'aria-expanded']) {
  assert.ok(menu.includes(needle), 'menu behavior: ' + needle)
}
const css = readFileSync('src/overflow-menu.css', 'utf8')
assert.ok(css.includes('position:fixed') && css.includes('100vw - 24px'), 'fixed clamped panel')
console.log('overflow-menu tests passed')
