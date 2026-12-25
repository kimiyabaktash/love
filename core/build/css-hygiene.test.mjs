import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'

const root = fileURLToPath(new URL('../../', import.meta.url))
const page = readFileSync(join(root, 'core/build/page.html'), 'utf8')
const sheets = [...page.matchAll(/(?:href|data-href)="([^"]+\.css)"/g)].map(match => match[1].replace(/^\.\//, ""))
// Generated/asset sheets: font faces and artwork variables, not hand-written rules.
const exempt = new Set(['core/styles/local-fonts.css', 'core/styles/artwork.css'])

test('page lists stylesheets', () => assert.ok(sheets.length > 50))

test('no stylesheet uses !important', () => {
  for (const sheet of sheets) {
    const css = readFileSync(join(root, sheet), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')
    assert.equal(/!\s*important/i.test(css), false, sheet)
  }
})

test('stylesheets stay small and readable', () => {
  for (const sheet of sheets) {
    if (exempt.has(sheet)) continue
    const lines = readFileSync(join(root, sheet), 'utf8').split('\n')
    assert.ok(lines.length <= 520, `${sheet}: ${lines.length} lines`)
    assert.ok(lines.every(line => line.length <= 2000), `${sheet}: overlong line`)
  }
})
