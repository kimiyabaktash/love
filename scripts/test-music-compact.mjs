import { readAppSource } from './app-source.mjs'
// Music tab declutter: search on top, add-song form closed by default
// behind a button, edit opens the same form, save closes it.
import { readFileSync } from 'node:fs'
import assert from 'node:assert'

const app = readAppSource()
const css = readFileSync('src/tabs/music/styles/music-compact.css', 'utf8')
const main = readFileSync('src/main.tsx', 'utf8')

assert.ok(app.includes('const [musicFormOpen, setMusicFormOpen] = useState(false)'), 'form closed by default')
assert.ok(app.includes('ثبت آهنگ تازه 🎵') && app.includes('music-add-toggle'), 'clear add-song button')
assert.ok(app.includes('{musicFormOpen&&') && app.includes('id="music-form"'), 'form only rendered when open')
assert.ok(app.includes('onClick={()=>setMusicFormOpen(true)}'), 'button opens the form')
// Search sits above the add button and the form, under the intro.
const intro = app.indexOf('موسیقی مشترک ما')
const tools = app.indexOf('music-tools')
const toggle = app.indexOf('music-add-toggle')
const form = app.indexOf('id="music-form"')
const grid = app.indexOf('music-count')
assert.ok(intro < tools && tools < toggle && toggle < form && form < grid, 'order: intro, search, add button, form, list')
// Search covers title/artist/memory/lyrics and clears easily.
assert.ok(app.includes('نام آهنگ، هنرمند، خاطره یا متن آهنگ…'), 'search placeholder covers fields')
assert.ok(app.includes('music-search-clear') && app.includes("onClick={()=>setMusicSearch('')}"), 'clear search button')
assert.ok(app.includes('musicMatchesSearch(track, musicSearch)'), 'search matching wired')
// Privacy/link hint lives inside the opened form, not on top of the page.
assert.ok(app.indexOf('music-privacy') > form, 'privacy note inside form')
// Cancel/close always available; edit opens form and scrolls to it;
// saving closes the form and clears filters so the song is visible.
assert.ok(app.includes("tr('لغو','Cancel')") && app.includes('لغو ویرایش'), 'cancel/close button')
assert.ok(app.includes('setMusicFormOpen(true)\n    setMusicEditingId(track.id)'), 'edit opens the unified form')
assert.ok(app.includes("document.getElementById('music-form')?.scrollIntoView"), 'edit scrolls form into view')
assert.ok(app.includes("setMusicSearch(''); setMusicMoodFilter('all')"), 'save clears filters so song shows')
assert.ok(app.includes('setMusicEditingId(null); setMusicFormOpen(false)'), 'reset/save closes form')
// Player, sent date (no help text under it) and lyrics preserved.
assert.ok(app.includes('<MusicPlayer') && app.includes('تاریخ ارسال/خاطره‌ی آهنگ') && app.includes('متن آهنگ (اختیاری)'), 'player/date/lyrics kept')
assert.ok(!app.includes('music-date-help'), 'no explanatory text under song date')
// Bottom space so the home heart never covers form/date/buttons.
assert.ok(css.includes('.music-add-toggle') && css.includes('padding-bottom:calc(190px'), 'toggle style + bottom space')
assert.ok(main.includes("import './tabs/music/styles/music-compact.css'"), 'compact css imported')
console.log('PASS: music-compact (search on top, form behind button)')
