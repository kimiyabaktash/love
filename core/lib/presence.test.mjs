import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import vm from 'node:vm'

// presence.js registers itself through Kimia.define; capture its exports.
const captured = {}
const sandbox = {
  Kimia: { define: (name, fn) => fn(captured, () => ({}), {}) },
  Intl, Date, Number, String, Object
}
vm.runInNewContext(readFileSync(new URL('./presence.js', import.meta.url), 'utf8'), sandbox)
const { PRESENCE_ONLINE_MS, stampPresence, mergePresence, isOnlinePresence, lastSeenText, presenceClockText } = captured

test('stampPresence stamps only the owner profile and never mutates', () => {
  const before = { moods: [], presence: { Ramin: '2026-12-24T08:00:00.000Z' } }
  const after = stampPresence(before, 'Kimia', '2026-12-24T08:45:00.000Z')
  assert.equal(after.presence.Kimia, '2026-12-24T08:45:00.000Z')
  assert.equal(after.presence.Ramin, '2026-12-24T08:00:00.000Z')
  assert.equal(before.presence.Kimia, undefined)
  assert.equal(stampPresence(before, 'Nobody', '2026-12-24T08:45:00.000Z'), before)
  assert.equal(stampPresence(before, 'Kimia', 'not-a-date'), before)
  assert.equal(stampPresence(null, 'Kimia', '2026-12-24T08:45:00.000Z'), null)
})

test('mergePresence keeps the newest stamp per person', () => {
  const merged = mergePresence(
    { Kimia: '2026-12-24T08:00:00.000Z', Ramin: '2026-12-24T09:00:00.000Z' },
    { Kimia: '2026-12-24T08:30:00.000Z', Ramin: 'bad' }
  )
  assert.equal(merged.Kimia, '2026-12-24T08:30:00.000Z')
  assert.equal(merged.Ramin, '2026-12-24T09:00:00.000Z')
})

test('online window covers the sync cadence and rejects future stamps', () => {
  const now = Date.parse('2026-12-24T12:00:00.000Z')
  assert.equal(isOnlinePresence(new Date(now - PRESENCE_ONLINE_MS).toISOString(), now), true)
  assert.equal(isOnlinePresence(new Date(now - PRESENCE_ONLINE_MS - 1000).toISOString(), now), false)
  assert.equal(isOnlinePresence(new Date(now + 60000).toISOString(), now), false)
  assert.equal(isOnlinePresence(undefined, now), false)
})

test('last seen and city clocks are honest and localized', () => {
  const now = Date.parse('2026-12-24T12:00:00.000Z')
  assert.equal(lastSeenText(undefined, now, true), 'هنوز ثبت نشده')
  assert.equal(lastSeenText(new Date(now - 5 * 60000).toISOString(), now, true), '۵ دقیقه پیش')
  // 2026-12-24T08:45Z is 12:15 in Tehran and 02:45 in Regina.
  assert.equal(presenceClockText('2026-12-24T08:45:00.000Z', true, 'Asia/Tehran'), '۱۲:۱۵')
  assert.equal(presenceClockText('2026-12-24T08:45:00.000Z', true, 'America/Regina'), '۰۲:۴۵')
  assert.equal(presenceClockText('bad', true, 'Asia/Tehran'), '')
})
