import test from 'node:test'
import assert from 'node:assert/strict'
import { createDataSource, normalizeState, validProfile } from '../core/data.js'
import { createMemoryStore } from '../core/services/local-store.js'
import { feed, unreadCount } from '../core/activity-feed.js'

const profile = { self: 'a', names: { a: 'الف', b: 'ب' } }

test('records get stable ids, author, timestamps, version and tombstone', () => {
  const data = createDataSource(createMemoryStore(), null)
  data.setProfile(profile)
  const r = data.add('dreams', { title: 'سفر' })
  assert.match(r.id, /^dre_/)
  assert.equal(r.author, 'a'); assert.equal(r.version, 1); assert.equal(r.deleted, false)
  data.update('dreams', r.id, { title: 'سفر به دریا', id: 'hack' })
  assert.equal(data.get('dreams', r.id).title, 'سفر به دریا')
  assert.equal(data.get('dreams', r.id).version, 2)
  data.remove('dreams', r.id)
  assert.equal(data.list('dreams').length, 0)
  assert.equal(data.state.dreams[0].deleted, true)
})

test('profile validation rejects empty names', () => {
  assert.equal(validProfile({ self: 'a', names: { a: 'x', b: ' ' } }), false)
  assert.equal(validProfile(profile), true)
})

test('normalize drops invalid records and unknown schemas', () => {
  assert.equal(normalizeState({ schema: 99 }).profile, null)
  const s = normalizeState({ schema: 1, profile, dreams: [{ id: 'x' }] })
  assert.equal(s.dreams.length, 0)
})

test('backup round trip keeps counts', () => {
  const a = createDataSource(createMemoryStore(), null); a.setProfile(profile)
  a.add('letters', { title: 't', text: 'x' }); a.add('moods', { feelings: ['calm'] })
  const { next, counts } = a.previewBackup(a.exportBackup())
  assert.equal(counts.letters, 1); assert.equal(counts.moods, 1)
  const b = createDataSource(createMemoryStore(), null)
  assert.equal(b.restore(next).ok, true)
  assert.equal(b.list('letters').length, 1)
  assert.throws(() => b.previewBackup('{"kind":"other"}'))
})

test('feed shows only partner changes and counts unread', () => {
  const data = createDataSource(createMemoryStore(), null); data.setProfile(profile)
  data.add('dreams', { title: 'mine' })
  data.setProfile({ ...profile, self: 'b' })
  data.add('dreams', { title: 'his' })
  data.setProfile(profile)
  assert.deepEqual(feed(data.state).map(i => i.title), ['his'])
  assert.equal(unreadCount(data.state), 1)
})

test('quota errors are reported, not thrown', () => {
  const data = createDataSource({ save: () => ({ ok: false, error: 'quota' }) }, null)
  data.setProfile(profile)
  assert.equal(data.lastError, 'quota')
})
