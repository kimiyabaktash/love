// 1.0.341.0 — daily tasks: carry-over without duplication and merge
// safety of the keyed record sections between two phones.
// 1.0.357.0 — meals UI/reminders removed at Kimiya's request; the old
// mealRecords/mealTimeSettings data must still normalize and merge so a
// phone on an older version keeps syncing without losing records.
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
const { tasksForDate, carryLabel } = await import(join(out, 'daily-tasks.js'))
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

const snoozed = { id: today + ':Ramin:lunch', date: today, person: 'Ramin', meal: 'lunch', snoozeUntil: today + 'T13:40:00.000Z', createdAt: '' }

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

// Wiring: small home summary low on home + full card in calendar, no new tab.
const app = readFileSync('src/App.tsx', 'utf8')
assert.ok(app.includes('variant="home" onOpen='), 'small home summary wired to open calendar')
assert.ok(app.indexOf('variant="home"') > app.indexOf('home-album-preview'), 'home summary sits low, after album preview')
assert.ok(app.indexOf('variant="home"') > app.indexOf('خانه‌ی عشق') || app.indexOf('variant="home"') > app.indexOf('home-page-heading'), 'home summary below home heading')
const dt = readFileSync('src/daily-tasks.tsx', 'utf8')
assert.ok(dt.includes('dt-home-summary'), 'home renders summary card')
assert.ok(dt.includes('hideHeader') && dt.includes('onCountsChange'), 'calendar card renders headerless under the segment, counts reported up')
assert.ok(!dt.includes('📝 {tr(\'کارهای روزانه\''), 'no sticker on the daily-tasks header')
assert.ok(!readFileSync('src/daily-tasks.css', 'utf8').includes('line-through'), 'done tasks get a tick, no strikethrough')
assert.ok(!dt.includes('وعده') && !dt.includes('dt-meal') && !dt.includes('mealRow') && !dt.includes('Notification'), 'no meals UI or meal reminders left')
assert.ok(!readFileSync('src/daily-tasks.css', 'utf8').includes('dt-meal'), 'meal css removed')
assert.equal((app.match(/variant="calendar"/g) || []).length, 1, 'full daily card only once, in work tab')
assert.ok(app.indexOf('variant="calendar"') > app.indexOf("calendarTab==='work'"), 'daily section inside کار و جلسه tab')
assert.ok(app.includes("setCalendarTab('work');setWorkDayView('tasks')"), 'home summary lands on the daily-tasks segment')
assert.ok(app.includes("useState<'programs' | 'tasks'>('programs')"), 'programs segment is the default')
assert.ok(app.indexOf('work-form-open-button') < app.indexOf('work-day-segments'), 'schedule button stays the only button under the calendar, segments below it')
assert.ok(app.indexOf('work-day-segments') < app.indexOf('variant="calendar"'), 'daily tasks panel sits under the segmented control')
assert.ok(app.includes('برنامه‌های این روز') && app.includes('کارهای روزانه'), 'both segment labels present')
assert.ok(!app.includes('<h4>{tr(\'برنامه‌های این روز\''), 'duplicate programs heading removed, count lives in the segment')
assert.ok(app.includes('dailyTaskCounts.total>0'), 'empty task list shows no «۰ از ۰» in the segment')
const wec = readFileSync('src/work-event-compact.css', 'utf8')
assert.ok(wec.includes('.work-day-segment.active') && wec.includes('#F97316'), 'active segment is calendar orange')
assert.ok(!app.includes("id: 'tasks'"), 'no new tab')
assert.ok(readFileSync('src/main.tsx', 'utf8').includes("import './daily-tasks.css'"), 'dedicated css imported')
// 1.0.357.0 Model 1 notebook: add row first under person pills, ⋮ corner
// menu with edit/star/delete, done collapsed at bottom, short empty line.
assert.ok(dt.indexOf('dt-add') < dt.indexOf('openTasks.map(taskRow)'), 'add row first, before tasks')
assert.ok(dt.includes('dt-done-toggle') && dt.includes('انجام‌شده‌ها'), 'done tasks collapsed at bottom')
assert.ok(dt.includes('مهمش کن') && dt.includes('برداشتن ستاره'), 'star toggle inside the ⋮ menu')
assert.ok(dt.includes('کاری نیست'), 'short empty line')
const dtCss = readFileSync('src/daily-tasks.css', 'utf8')
assert.ok(dtCss.includes('border-bottom:1.5px dashed') && dtCss.includes('border-radius:50%'), 'notebook dashed rows + round tick')
assert.ok(dtCss.includes('.dt-calendar .dt-menu{margin-inline-start:auto'), '⋮ pinned to row corner')
console.log('daily-tasks tests passed')
