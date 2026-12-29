import test from 'node:test'
import assert from 'node:assert/strict'
import { occursOn, skipOccurrence } from '../tabs/dates/recurrence.js'
import { phaseOn, sharedView } from '../core/lib/cycle.js'
import { ledgerEntryFor, goalProgress, monthlyHistory } from '../tabs/money/money-logic.js'
import { endingImage, seasonFrame } from '../tabs/memories/memories-logic.js'
import { sunTimes, prayerTimes } from '../tabs/sky/sun.js'
import { kindOf, sceneFile } from '../core/services/weather.js'
import { dueReminders } from '../core/services/reminders.js'
import { mediaRefs } from '../core/lib/media-refs.js'
import { peaksFrom } from '../core/components/wave-player.js'
import { newRecoveryKey, isRecoveryKey, keyFromRecovery, seal, open, sha256Hex } from '../core/services/crypto.js'
import { seasonOf } from '../tabs/sky/sky-logic.js'

test('weekly recurrence with exceptions and end', () => {
  const e = { date: '2026-01-05', repeat: 'weekly', until: '2026-02-01', exceptions: [] }
  assert.ok(occursOn(e, '2026-01-12'))
  assert.ok(!occursOn(e, '2026-01-13'))
  assert.ok(!occursOn({ ...e, ...skipOccurrence(e, '2026-01-12') }, '2026-01-12'))
  assert.ok(!occursOn(e, '2026-02-02'))
  assert.ok(occursOn({ date: '2020-03-21', repeat: 'yearly' }, '2026-03-21'))
  assert.ok(!occursOn({ date: '2026-03-21', repeat: 'none' }, '2027-03-21'))
})

test('cycle phase and permissions default off', () => {
  const starts = ['2026-01-01', '2026-01-29']
  assert.equal(phaseOn('2026-01-30', starts), 'period')
  assert.equal(phaseOn('2026-02-22', starts), 'pms')
  const s = { prefs: { careShare: { status: false, daily: false, history: false } } }
  assert.deepEqual(sharedView(s, 'b'), { status: false, daily: false, history: false })
  assert.equal(sharedView(s, 'a').history, true)
})

test('ledger transfer is idempotent and goals add up', () => {
  const item = { id: 'x', title: 'نان', amount: 5, author: 'a' }
  const entry = ledgerEntryFor(item, 'shopping', [])
  assert.equal(entry.sourceId, 'x')
  assert.equal(ledgerEntryFor(item, 'shopping', [entry]), null)
  assert.equal(ledgerEntryFor({ id: 'y', title: 'z' }, 'trips', []), null)
  const p = goalProgress({ id: 'g', target: 100 }, [{ goalId: 'g', amount: 50 }, { goalId: 'g', amount: -10 }])
  assert.deepEqual(p, { saved: 40, left: 60, percent: 40 })
  assert.deepEqual(monthlyHistory([{ kind: 'expense', amount: 3, date: '2026-01-02' }, { kind: 'expense', amount: 2, date: '2026-01-09' }]), [['2026-01', 5]])
})

test('album endings and seasonal frames', () => {
  assert.equal(endingImage({ cover: 'cover-set-blossom-frame.webp', ending: 'back' }), 'cover-set-blossom-back.webp')
  assert.equal(endingImage({ ending: 'golomorgh' }), 'ending-golomorgh.webp')
  assert.equal(seasonFrame('2026-07-01'), 'summer')
  assert.equal(seasonOf(new Date('2026-07-01'), -30).id, 'winter')
})

test('sun and prayer times are plausible for Tehran', () => {
  const t = sunTimes('2026-06-21', 35.69, 51.39)
  const h = d => d.getUTCHours() + d.getUTCMinutes() / 60
  assert.ok(Math.abs(h(t.sunrise) - 1.32) < 0.1, 'sunrise ~05:49 Tehran time')
  const p = prayerTimes('2026-06-21', 35.69, 51.39)
  assert.ok(p.fajr < p.sunrise && p.sunrise < p.dhuhr && p.dhuhr < p.asr && p.asr < p.sunset && p.sunset <= p.maghrib && p.maghrib < p.isha)
})

test('weather codes map to scenes', () => {
  assert.equal(kindOf(0), 'clear'); assert.equal(kindOf(63), 'rain'); assert.equal(kindOf(95), 'storm')
  assert.equal(sceneFile('rain', false), 'weather-rain-night.webp')
})

test('reminders respect permissions and fire once', () => {
  const state = { profile: { self: 'b', names: { a: 'A', b: 'B' } }, prefs: { careShare: { status: true }, notified: {} },
    cycles: [{ date: '2026-01-01' }, { date: '2026-01-29' }], letters: [], events: [] }
  assert.equal(dueReminders(state, '2026-01-30').length, 1)
  assert.equal(dueReminders({ ...state, prefs: { careShare: {}, notified: {} } }, '2026-01-30').length, 0)
  assert.equal(dueReminders({ ...state, prefs: { careShare: { status: true }, notified: { 'care-2026-01-30': true } } }, '2026-01-30').length, 0)
})

test('media refs and waveform peaks', () => {
  assert.deepEqual(mediaRefs({ memories: [{ media: [{ id: 'm1' }] }, { deleted: true, media: [{ id: 'm2' }] }], letters: [], stickers: [{ mediaId: 'm3' }] }), ['m1', 'm3'])
  const peaks = peaksFrom(new Float32Array([0, 0.5, -1, 0.25]), 2)
  assert.deepEqual(peaks, [0.5, 1])
})

test('recovery key encrypts and rejects the wrong key', async () => {
  const key = newRecoveryKey()
  assert.ok(isRecoveryKey(key))
  const salt = new Uint8Array(16)
  const box = await seal(await keyFromRecovery(key, salt), { hello: 'سلام' })
  assert.deepEqual(await open(await keyFromRecovery(key, salt), box), { hello: 'سلام' })
  await assert.rejects(open(await keyFromRecovery(newRecoveryKey(), salt), box))
  assert.equal((await sha256Hex('abc')).slice(0, 8), 'ba7816bf')
})
