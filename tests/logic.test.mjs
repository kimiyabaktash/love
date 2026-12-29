import test from 'node:test'
import assert from 'node:assert/strict'
import { scoreOf, weeklyAverage } from '../core/lib/mood.js'
import { cleanNumber, cleanUrl, cleanText } from '../core/lib/validate.js'
import { isDateKey, formatDate } from '../core/lib/dates.js'
import { dailyCouplet } from '../core/lib/hafez.js'
import { totals } from '../tabs/money/money-logic.js'
import { isLocked, counts } from '../tabs/letters/letters-logic.js'
import { cycleStats } from '../core/lib/cycle.js'
import { monthDays } from '../tabs/dates/month-grid.js'
import { convert, moonPhase } from '../tabs/sky/sky-logic.js'
import { matches, embedFor } from '../tabs/music/music-logic.js'
import { compare } from '../tabs/fun/fun-logic.js'

test('mood score is the average of the chosen feelings', () => {
  assert.equal(scoreOf(['happy', 'tired']), 3.5)
  assert.equal(scoreOf([]), null)
  assert.equal(weeklyAverage([{ createdAt: new Date().toISOString(), score: 4 }, { createdAt: '2000-01-01T00:00:00Z', score: 1 }]), 4)
})

test('validation', () => {
  assert.equal(cleanNumber('۱۲٫5').ok, false)
  assert.equal(cleanNumber('۱۲۰').value, 120)
  assert.equal(cleanUrl('javascript:alert(1)').ok, false)
  assert.equal(cleanText(' ', { required: true }).ok, false)
  assert.equal(isDateKey('2026-02-30'), true)
  assert.equal(isDateKey('2026-13-01'), false)
  assert.ok(formatDate('2026-12-28', 'shamsi').includes('دی'))
})

test('daily couplet is the same for one Tehran day and changes the next', () => {
  const a = dailyCouplet(new Date('2026-12-28T05:00:00Z')), b = dailyCouplet(new Date('2026-12-28T15:00:00Z'))
  assert.deepEqual(a, b)
  assert.notDeepEqual(a, dailyCouplet(new Date('2026-12-29T15:00:00Z')))
})

test('money totals and balance', () => {
  const t = totals([{ kind: 'deposit', amount: 100 }, { kind: 'expense', amount: 30 }, { kind: 'saving', amount: 20 }])
  assert.equal(t.balance, 50)
})

test('letters lock and box counts', () => {
  assert.equal(isLocked({ openAt: '2999-01-01' }), true)
  assert.equal(isLocked({ openAt: '' }), false)
  assert.deepEqual(counts([{ author: 'a' }, { author: 'b' }, { author: 'b', openAt: '2999-01-01' }], 'a'), { all: 3, mine: 1, theirs: 1, future: 1 })
})

test('cycle predictions', () => {
  const s = cycleStats(['2026-10-01', '2026-10-31', '2026-11-30'])
  assert.equal(s.length, 30); assert.equal(s.next, '2026-12-30'); assert.equal(s.ovulation, '2026-12-16')
})

test('month grid covers the whole Shamsi month', () => {
  const days = monthDays('2026-12-28', 'shamsi')
  assert.equal(days[0].day, 1); assert.equal(days.length, 30)
  assert.equal(monthDays('2026-02-10', 'gregorian').length, 28)
})

test('time conversion and moon', () => {
  const d = new Date('2026-12-28T12:00:00Z')
  assert.equal(convert('20:00', 'Asia/Tehran', 'America/Regina', d), '۱۰:۳۰')
  assert.ok(moonPhase(d).light >= 0 && moonPhase(d).light <= 1)
})

test('library search and embeds', () => {
  assert.equal(matches({ title: 'x', lyrics: 'باران' }, 'بار'), true)
  assert.equal(embedFor('https://youtu.be/abc'), 'https://www.youtube-nocookie.com/embed/abc')
  assert.equal(embedFor('https://example.com/a.mp3'), '')
})

test('quiz compare', () => {
  assert.equal(compare({ answerA: 'Tea', answerB: 'tea' }), 'match')
  assert.equal(compare({ answerA: 'a' }), 'waiting')
})
