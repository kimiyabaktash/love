import { readAppSource } from './app-source.mjs'
// سربرگ‌های بلندتر و عکس‌های همه‌ی بخش‌ها: نسبت قاب، وجود فایل هر عکس
// (سربرگ/جلد/آب‌وهوا) و دیده‌شدن صحنه‌ی آبرنگی زیر متن.
import { readFileSync, existsSync } from 'node:fs'
import assert from 'node:assert'

const css = readFileSync('src/styles/header-photo-tall.css', 'utf8')
assert.ok(css.includes('aspect-ratio:3/1'), 'header frame exactly matches 1080x360 image ratio')
assert.ok(css.includes('aspect-ratio:1080/309'), 'home frame exactly matches home image ratio')
assert.ok(!css.includes('aspect-ratio:2.15/1')&&!css.includes('aspect-ratio:2.05/1'), 'frame is not taller than the image')
assert.ok(css.includes('.section-art-home'), 'home header taller')
assert.ok(css.includes('.album-header-banner'), 'memories header taller')
assert.ok(css.includes('background-size:100% 100%'), 'header picture shown complete, no zoom or crop')
assert.ok(css.includes('album-cover-banner')&&css.includes('background-size:contain'), 'album cover on album header complete without crop')
assert.ok(css.includes('var(--wx-scene'), 'weather scene painted on cards')
assert.ok(!css.includes('rgba(255,255,255,.5'), 'no heavy veil hiding the painting')

const main = readFileSync('src/main.tsx', 'utf8')
assert.ok(main.indexOf('header-photo-tall.css') > main.indexOf('sky-love.css'), 'tall header rules win last')

const headers = readFileSync('src/lib/header-assets.ts', 'utf8')
const names = [...headers.matchAll(/"([a-z0-9-]+)"/g)].map(m => m[1]).filter(n => n.includes('-'))
assert.ok(names.length >= 23, 'all section headers listed: ' + names.length)
for (const n of names) assert.ok(existsSync(`public/assets/${n}.webp.b64.txt`), 'header asset ' + n)
assert.ok(headers.includes('k < 6'), 'headers load in parallel, not one by one')

for (const key of ['clear-day','clear-night','cloudy-day','cloudy-night','rain-day','rain-night','snow-day','snow-night','fog','storm','dawn','dusk'])
  assert.ok(existsSync(`public/assets/weather-${key}.webp.b64.txt`), 'weather asset ' + key)

const sky = readFileSync('src/tabs/sky/sky-love.ts', 'utf8')
assert.ok(!sky.includes('🌫️'), 'fog icon is not the square tile')


const compact = readFileSync('src/styles/headers-compact.css', 'utf8')
assert.ok(compact.includes('.album-arch-copy{display:flex'), 'memories title in one compact row')
assert.ok(compact.includes('aspect-ratio:3/1') && compact.includes('background-size:100% 100%'), 'memories header picture complete, frame matches image')
const app = readAppSource()
assert.ok(!app.includes('باغ خاطره‌های ما'), 'duplicate memories header eyebrow removed')
assert.ok(!app.includes("<p>{toFaDigits(visibleMemories.length)+' '+tr('خاطره','memories')}</p>"), 'memories header counter removed')
assert.ok(app.includes('love-sync-icon') && app.includes('#EC4899') && app.includes('#38BDF8'), 'pink and blue love sync icon')
assert.ok(compact.includes('love-sync-orbit') && compact.includes('.sync-action'), 'gentle rotating orbit around sync hearts')
for (const state of ['download','upload','done','pending','error']) assert.ok(app.includes("'"+state+"'") || app.includes(state), 'sync state '+state)
assert.ok(app.includes('همه‌چیز دریافت و همگام شده است') && app.includes('در حال دریافت اطلاعات') && app.includes('همگام‌سازی انجام نشد'), 'clear sync status explanation')
assert.ok(main.indexOf('headers-compact.css') > main.indexOf('album-compact-layout.css'), 'compact header rules win last')


const endings = readFileSync('src/tabs/memories/album-covers.ts', 'utf8')
for (const id of ['back-cover','golomorgh','sunset-tea']) assert.ok(endings.includes(id), 'album ending model ' + id)
for (const id of ['golomorgh','sunset-tea']) assert.ok(existsSync(`public/assets/ending-${id}.webp.b64.txt`), 'ending asset ' + id)
assert.ok(app.includes('us-album-ending'), 'album ending choice saved on device')
assert.ok(app.includes('album-ending-pick'), 'ending picker inside album style button')
assert.ok(compact.includes('ending-golomorgh') && compact.includes('ending-sunset-tea'), 'ending art complete without crop')

console.log('test-header-art OK')
