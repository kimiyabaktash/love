import test from 'node:test'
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
