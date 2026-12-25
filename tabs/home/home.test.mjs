import test from 'node:test'
import { readFileSync } from 'node:fs'
const read = path => readFileSync(new URL('../../' + path, import.meta.url), 'utf8')
import assert from 'node:assert/strict'
import { checkedSource, previewSource } from '../../core/data.js'
import { favoritesFor } from './contract.js'
import { dailyHafezIndex, HAFEZ_FALS } from './poems.js'

test('Tehran day changes at midnight and avoids repeats for 30 days', () => {
  const start = Date.parse('2026-12-16T20:30:00Z')
  const selections = Array.from({ length: 31 }, (_, i) =>
    dailyHafezIndex(new Date(start + i * 86400000)))
  assert.equal(new Set(selections).size, 31)
  assert.notEqual(dailyHafezIndex(new Date(start - 1)), selections[0])
  assert.equal(dailyHafezIndex(new Date(start + 86399999)), selections[0])
})

test('saved IDs survive remounts, never leak to another preview and reject bad data', async () => {
  const source = checkedSource(previewSource())
  const open = () => favoritesFor(source.favorites, HAFEZ_FALS.length)
  await open().set(0, true)
  await open().set(0, true)
  assert.deepEqual(await open().list(), [0])
  assert.deepEqual(await previewSource().favorites.list(), [])
  await assert.rejects(open().set(-1, true))
  await assert.rejects(open().set(0, 'false'))
  await assert.rejects(favoritesFor({list: async () => [40]}, 40).list())
  await open().set(0, false)
  assert.deepEqual(await open().list(), [])
})

test('home shows the latest letter envelope and tapping opens it', () => {
  const home = read('tabs/home/home.js')
  assert.match(home, /HomeLetterCard/)
  const card = read('tabs/home/home-letter.js')
  assert.match(card, /آخرین نامه ما/)
  assert.match(card, /openLetter: letter\.id/)
  assert.match(card, /setSection\('shared'\)/)
  assert.match(card, /unlockAt/)
  // 1.1.0.137 speed: home fetches only the one envelope art file,
  // never the whole letters artwork chunks.
  assert.doesNotMatch(card, /paper2|paper3/)
  assert.match(card, /envelope-' \+ modelId \+ '\.webp\.b64\.txt'/)
  const letters = read('tabs/letters/letters.js')
  assert.match(letters, /jump\.openLetter/)
  assert.match(letters, /setOpenLetterId\(jump\.openLetter\)/)
  const runtime = read('core/build/tab-scripts.mjs')
  assert.match(runtime, /"tabs\/home\/home-letter\.js"/)
})
