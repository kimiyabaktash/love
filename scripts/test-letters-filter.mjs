import { readAppSource } from './app-source.mjs'
// Letter filters from both users' views: labels relative to the current
// user, counters consistent with the list, unknown legacy author counted.
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import assert from 'node:assert'

const out = mkdtempSync(join(tmpdir(), 'letters-filter-test-'))
execFileSync(join(process.cwd(), 'node_modules/.bin/tsc'),
  ['src/tabs/letters/letters-filter.ts', '--module', 'esnext', '--moduleResolution', 'bundler', '--target', 'es2022', '--outDir', out],
  { stdio: 'inherit' })
const { letterAuthorMatches, letterCounts, otherProfile } = await import(join(out, 'letters-filter.js'))

// Screenshot case: 3 letters, one Kimia, one Ramin, one legacy unknown.
const items = [
  { author: 'Kimia', locked: false },
  { author: 'Ramin', locked: false },
  { author: undefined, locked: true },
]
const isLocked = item => item.locked
for (const profile of ['Kimia', 'Ramin']) {
  const c = letterCounts(items, profile, 'all', isLocked)
  assert.equal(c.all, 3, profile + ': all')
  assert.equal(c.mine + c.other, c.all, profile + ': mine + other = all, none lost')
  assert.equal(c.past + c.future, c.timeAll, profile + ': past + future = timeAll')
  assert.equal(c.future, 1, profile + ': future letter counted once')
}
assert.equal(letterCounts(items, 'Kimia', 'all', isLocked).mine, 2, 'unknown legacy counts as Kimia (as listed)')
assert.equal(letterCounts(items, 'Ramin', 'all', isLocked).mine, 1, 'Ramin mine')
assert.equal(letterCounts(items, 'Ramin', 'all', isLocked).other, 2, 'Ramin other = Kimia letters')
assert.ok(letterAuthorMatches('Kimia', 'other', 'Ramin'), 'Kimia letter under other for Ramin')
assert.ok(!letterAuthorMatches('Ramin', 'other', 'Ramin'), 'own letter never under other')
assert.equal(otherProfile('Kimia'), 'Ramin'); assert.equal(otherProfile('Ramin'), 'Kimia')

const app = readAppSource()
assert.ok(app.includes("tr('نامه‌های کیمیا 🩷','Kimia’s letters 🩷')"), 'Ramin sees Kimia label')
assert.ok(app.includes("tr('نامه‌های رامین 🩵','Ramin’s letters 🩵')"), 'Kimia sees Ramin label')
assert.ok(app.includes('letterOtherLabel') && app.includes('letterMineLabel'), 'relative labels wired')
assert.ok(!app.includes("letterAuthorFilter==='Ramin'"), 'no hardcoded Ramin filter')
console.log('PASS: letters-filter (both views, counters consistent)')
