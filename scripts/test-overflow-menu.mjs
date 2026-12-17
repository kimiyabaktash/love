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
assert.equal(pos.top, 144, 'menu is glued 6px below its trigger')
assert.ok(pos.left + W <= VW - 12)
// Regression (Kimia, session card): a short two-item menu (~112px) whose
// trigger sits lower on the page must NOT flip up with a huge gap just
// because an imaginary 240px height would not fit above the bottom nav.
pos = clampMenuPosition({ left: 20, right: 58, top: 560, bottom: 598 }, W, 112, VW, VH)
assert.equal(pos.up, false, 'short menu that fits below stays below')
assert.equal(pos.top, 604, 'short menu opens 6px below the trigger, not far above it')
// Trigger at top-right: panel right edge aligns, still inside.
pos = clampMenuPosition({ left: 332, right: 370, top: 100, bottom: 138 }, W, H, VW, VH)
assert.equal(pos.left + W, 370); assert.ok(pos.left >= 12)
// Narrow phone: width caps to viewport minus margins.
pos = clampMenuPosition({ left: 8, right: 46, top: 100, bottom: 138 }, W, H, 320, VH)
assert.ok(pos.left >= 12 && pos.left + Math.min(W, 320 - 24) <= 320 - 12 + 0.001)
// Near the bottom nav: flips upward, never under it, edge glued to trigger.
pos = clampMenuPosition({ left: 20, right: 58, top: 700, bottom: 738 }, W, H, VW, VH)
assert.equal(pos.up, true); assert.ok(pos.top + H <= 700)
assert.equal(pos.top + H, 694, 'flipped menu bottom edge is 6px above the trigger')
// Short menu truly near the bottom: flips up but stays glued to the button.
pos = clampMenuPosition({ left: 20, right: 58, top: 690, bottom: 728 }, W, 112, VW, VH)
assert.equal(pos.up, true); assert.equal(pos.top + 112, 684, 'no large gap when flipped')
// Visual viewport (keyboard / browser chrome) offsets are honoured.
pos = clampMenuPosition({ left: 20, right: 58, top: 420, bottom: 458 }, W, 112, VW, VH,
  { left: 0, top: 120, width: VW, height: 500, bottomInset: 92 })
assert.equal(pos.up, true, 'menu flips within the visual viewport, not the layout viewport')
assert.equal(pos.top + 112, 414, 'visual-viewport flip stays glued to the trigger')
// Every position stays inside the viewport.
for (const left of [0, 40, 180, 330, 380]) {
  for (const top of [0, 300, 600, 800]) {
    const p = clampMenuPosition({ left, right: left + 38, top, bottom: top + 38 }, W, H, VW, VH)
    assert.ok(p.left >= 12 && p.left + W <= VW - 12 + 0.001, `left ${p.left}`)
    assert.ok(p.top >= 12 && p.top + p.maxHeight <= VH - 92 + 0.001, `top ${p.top} maxHeight ${p.maxHeight}`)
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
for (const needle of ['Escape', 'pointerdown', "'scroll'", 'claimMenu', 'aria-expanded', 'visualViewport', 'scrollHeight', 'ResizeObserver', 'nav-heart-toggle']) {
  assert.ok(menu.includes(needle), 'menu behavior: ' + needle)
}
const css = readFileSync('src/overflow-menu.css', 'utf8')
assert.ok(css.includes('position:fixed') && css.includes('100vw - 24px'), 'fixed clamped panel')
assert.ok(!menu.includes('clampMenuPosition(rect, 230, 240'), 'no imaginary fixed 240px menu height')
// 1.0.356.0 Kimiya's rule: item edit/delete inside ⋮ menus app-wide.
for (const id of ['care-idea-', 'gift-', 'sticker-', 'mood-', 'wheel-', 'dispute-', 'quiz-', 'memory-', 'media-', 'shop-', 'letter-', 'expense-'])
  assert.ok(app.includes("id={'" + id) || app.includes('id="' + id), '⋮ menu for ' + id)
for (const file of ['src/daily-tasks.tsx', 'src/shared-budgets.tsx', 'src/together.tsx'])
  assert.ok(readFileSync(file, 'utf8').includes('OverflowMenu'), '⋮ menus in ' + file)
assert.ok(!app.includes('icon-delete'), 'no visible trash-icon delete buttons left in App')
console.log('overflow-menu tests passed')
