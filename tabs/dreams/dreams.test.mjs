import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
const read = path => readFileSync(new URL('../../' + path, import.meta.url), 'utf8')

test('ticking a dream moves it to lived dreams and edit carries its date', () => {
  const dreams = read('tabs/dreams/dreams.js')
  assert.match(dreams, /setDreamDone\(dream\.id, event\.currentTarget\.checked\)/)
  assert.match(dreams, /تاریخ زندگی‌کردنش/)
  const model = read('tabs/dreams/model.js')
  assert.match(model, /editingDreamDate/)
  assert.match(model, /done: editingDreamDate \? true : dream\.done/)
})

test('shared bank card uses Kimiya watercolor art', () => {
  const css = read('tabs/money/shared-budgets.css')
  assert.match(css, /background:var\(--bankcard-art/)
})

test('money action icons are Kimiya artwork', () => {
  const js = read('tabs/money/shared-budgets.js')
  for (const kind of ['deposit','withdraw','saving','tithe']) assert.match(js, new RegExp("kind: '" + kind + "'"))
  const css = read('tabs/money/shared-budgets.css')
  assert.match(css, /--money-icon-deposit/)
})

test('cinema ticket replaces movie rating and notes', () => {
  const js = read('tabs/music/music.js')
  assert.match(js, /بلیت سینمای ما/)
  assert.match(js, /دوباره ببینیمش؟/)
  assert.equal(js.includes('نظر کوتاه'), false)
  assert.equal(js.includes('حس فیلم'), false)
})
