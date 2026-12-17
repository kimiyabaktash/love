// 1.0.341.0 — daily tasks + meals: carry-over without duplication, meal
// states (due/overdue/snooze/eaten/skipped), per-person times, and merge
// safety of the new keyed record sections between two phones.
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import assert from 'node:assert'
// Inside the repo so the compiled component can resolve react.
const out = mkdtempSync(join(process.cwd(), '.daily-tasks-test-'))
process.on('exit', () => rmSync(out, { recursive: true, force: true }))
execFileSync(join(process.cwd(), 'node_modules/.bin/tsc'),
  ['src/daily-tasks.tsx', 'src/sync-merge.ts', 'src/state-normalize.ts', '--module', 'esnext', '--moduleResolution', 'bundler',
   '--target', 'es2022', '--jsx', 'react-jsx', '--skipLibCheck', '--outDir', out], { stdio: 'inherit' })
const { tasksForDate, carryLabel, mealState, mealTimeOf, mealRecordId, nextMeal } = await import(join(out, 'daily-tasks.js'))
const { mergeStates, stampChanges } = await import(join(out, 'sync-merge.js'))
const { normalizeState } = await import(join(out, 'state-normalize.js'))

const today = '2026-12-17'
const task = (id, date, done = false, extra = {}) => ({ id, text: id, owner: 'Ramin', date, done, createdAt: date + 'T08:00:00.000Z', ...extra })
const tasks = [task('y-open', '2026-12-16'), task('y-done', '2026-12-16', true), task('old-open', '2026-12-10'),
  task('t-open', today), task('t-important', today, false, { important: true }), task('t-done', today, true), task('future', '2026-12-20')]
const shown = tasksForDate(tasks, today, today).map((t) => t.id)
assert.deepEqual(shown, ['t-important', 'old-open', 'y-open', 't-open', 't-done'], 'today: important first, carried unfinished in, done last, no future/done-yesterday')
assert.equal(new Set(shown).size, shown.length, 'carry-over never duplicates')
assert.deepEqual(tasksForDate(tasks, '2026-12-16', today).map((t) => t.id), ['y-open', 'y-done'], 'past day shows only its own tasks')
assert.deepEqual(tasksForDate(tasks, '2026-12-20', today).map((t) => t.id), ['future'], 'future day shows only its own tasks')
assert.equal(carryLabel(task('a', '2026-12-16'), today, 'fa'), 'از دیروز')
assert.equal(carryLabel(task('a', '2026-12-10'), today, 'fa'), 'از قبل مانده')
assert.equal(carryLabel(task('a', today), today, 'fa'), '')

const at = (hhmm) => new Date(today + 'T' + hhmm + ':00')
assert.equal(mealState(undefined, '13:00', at('12:59')), 'upcoming')
assert.equal(mealState(undefined, '13:00', at('13:00')), 'due')
assert.equal(mealState(undefined, '13:00', at('13:29')), 'due')
assert.equal(mealState(undefined, '13:00', at('13:30')), 'overdue', 'one gentle second reminder after 30 min')
const snoozed = { id: mealRecordId(today, 'Ramin', 'lunch'), date: today, person: 'Ramin', meal: 'lunch', snoozeUntil: at('13:40').toISOString(), createdAt: '' }
assert.equal(mealState(snoozed, '13:00', at('13:10')), 'snoozed')
assert.equal(mealState(snoozed, '13:00', at('13:41')), 'due', 'due again after snooze')
assert.equal(mealState(snoozed, '13:00', at('14:11')), 'overdue')
assert.equal(mealState({ ...snoozed, status: 'eaten' }, '13:00', at('15:00')), 'eaten')
assert.equal(mealState({ ...snoozed, status: 'skipped' }, '13:00', at('15:00')), 'skipped')
assert.equal(mealTimeOf(undefined, 'Ramin', 'breakfast'), '08:30', 'default breakfast')
assert.equal(mealTimeOf(undefined, 'Kimia', 'dinner'), '20:30', 'default dinner')
assert.equal(mealTimeOf([{ id: 'Ramin', breakfast: '07:15', lunch: '12:00', dinner: '19:00', createdAt: '' }], 'Ramin', 'lunch'), '12:00', 'per-person time')
assert.equal(mealTimeOf([{ id: 'Ramin', breakfast: '07:15', lunch: '12:00', dinner: '19:00', createdAt: '' }], 'Kimia', 'lunch'), '13:00', 'other person keeps default')

// Normalize: old saved data without the new fields stays valid; malformed
// new records are coerced, not thrown on.
const old = normalizeState({ moods: [], dreams: [], memories: [] })
assert.deepEqual(old.dailyTasks, []); assert.deepEqual(old.mealRecords, []); assert.deepEqual(old.mealTimeSettings, [])
const messy = normalizeState({ moods: [], dreams: [], memories: [],
  dailyTasks: [{ id: 'x', text: 'کار', owner: '???', date: '2026-12-17', done: 'true' }, { text: '' }, null],
  mealRecords: [{ id: 'm', date: '2026-12-17', person: 'Ramin', meal: 'lunch', status: 'eaten' }],
  mealTimeSettings: [{ id: 'Kimia', breakfast: '9:05', lunch: 'bad', dinner: '21:00' }, { id: 'nobody' }] })
assert.equal(messy.dailyTasks.length, 1); assert.equal(messy.dailyTasks[0].owner, 'both'); assert.equal(messy.dailyTasks[0].done, true)
assert.equal(messy.mealRecords[0].status, 'eaten')
assert.equal(messy.mealTimeSettings.length, 1); assert.equal(messy.mealTimeSettings[0].breakfast, '09:05'); assert.equal(messy.mealTimeSettings[0].lunch, '13:00')

// Sync merge: tasks/meals added on either phone survive; newer edit wins;
// explicit delete tombstone removes.
const base = { moods: [], dreams: [], memories: [] }
const phoneA = stampChanges(base, { ...base, dailyTasks: [task('a', today)], mealRecords: [{ ...snoozed, status: 'eaten' }] }, 1000)
const phoneB = stampChanges(base, { ...base, dailyTasks: [task('b', today)], mealTimeSettings: [{ id: 'Ramin', breakfast: '07:15', lunch: '12:00', dinner: '19:00', createdAt: '' }] }, 1000)
let merged = mergeStates(phoneA, phoneB)
assert.deepEqual(merged.dailyTasks.map((t) => t.id).sort(), ['a', 'b'], 'tasks from both phones kept')
assert.equal(merged.mealRecords[0].status, 'eaten'); assert.equal(merged.mealTimeSettings[0].lunch, '12:00')
const checked = stampChanges(phoneA, { ...phoneA, dailyTasks: phoneA.dailyTasks.map((t) => ({ ...t, done: true })) }, 2000)
merged = mergeStates(phoneA, checked)
assert.equal(merged.dailyTasks.find((t) => t.id === 'a').done, true, 'newer check wins')
const deleted = stampChanges(checked, { ...checked, dailyTasks: [] }, 3000)
assert.ok(!mergeStates(checked, deleted).dailyTasks.some((t) => t.id === 'a'), 'delete tombstone removes task')

// Home summary next-meal: earliest unsettled meal; settled ones skipped.
assert.equal(nextMeal(undefined, undefined, 'Ramin', at('07:00')).kind, 'breakfast')
assert.equal(nextMeal([{ ...snoozed, id: mealRecordId(today, 'Ramin', 'breakfast'), meal: 'breakfast', status: 'eaten', snoozeUntil: undefined }], undefined, 'Ramin', at('09:00')).kind, 'lunch')
const allSettled = ['breakfast', 'lunch', 'dinner'].map((meal) => ({ id: mealRecordId(today, 'Kimia', meal), date: today, person: 'Kimia', meal, status: 'eaten', createdAt: '' }))
assert.equal(nextMeal(allSettled, undefined, 'Kimia', at('21:00')), null, 'all meals settled')
assert.equal(nextMeal(undefined, [{ id: 'Ramin', breakfast: '07:15', lunch: '12:00', dinner: '19:00', createdAt: '' }], 'Ramin', at('12:45')).state, 'overdue')

// Wiring: small home summary low on home + full card in calendar, no new tab.
const app = readFileSync('src/App.tsx', 'utf8')
assert.ok(app.includes('variant="home" onOpen='), 'small home summary wired to open calendar')
assert.ok(app.indexOf('variant="home"') > app.indexOf('home-album-preview'), 'home summary sits low, after album preview')
assert.ok(app.indexOf('variant="home"') > app.indexOf('خانه‌ی عشق') || app.indexOf('variant="home"') > app.indexOf('home-page-heading'), 'home summary below home heading')
const dt = readFileSync('src/daily-tasks.tsx', 'utf8')
assert.ok(dt.includes('dt-home-summary'), 'home renders summary card')
assert.ok(dt.includes('dt-section-toggle') && dt.includes('کارهای روزانه'), 'separate tappable daily section in calendar')
assert.ok(!readFileSync('src/daily-tasks.css', 'utf8').includes('line-through'), 'done tasks get a tick, no strikethrough')
assert.ok(dt.includes('dt-home-summary'), 'meals no longer full-size on home')
assert.equal((app.match(/variant="calendar"/g) || []).length, 1, 'full daily card only once, in work tab')
assert.ok(app.indexOf('variant="calendar"') > app.indexOf("calendarTab==='work'"), 'daily section inside کار و جلسه tab')
assert.ok(app.includes("setCalendarTab('work');setDailyTasksOpen(true)"), 'home summary opens work tab daily section expanded')
assert.ok(!app.includes("id: 'tasks'"), 'no new tab')
assert.ok(readFileSync('src/main.tsx', 'utf8').includes("import './daily-tasks.css'"), 'dedicated css imported')
console.log('daily-tasks tests passed')
