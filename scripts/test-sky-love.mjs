// «آسمان عشق»: sky math (weather codes, prayer times, sun arc, distance,
// bearing, best-call) + wiring (tab replaces alerts, home bell/card, banner).
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, existsSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import assert from 'node:assert'

const out = mkdtempSync(join(tmpdir(), 'sky-love-test-'))
execFileSync(join(process.cwd(), 'node_modules/.bin/tsc'),
  ['src/sky-love.ts', '--module', 'esnext', '--moduleResolution', 'bundler',
   '--target', 'es2022', '--outDir', out], { stdio: 'inherit' })
const sky = await import(join(out, 'sky-love.js'))
const [isfahan, regina] = sky.DEFAULT_CITIES
const at = new Date('2026-12-14T09:00:00Z') // 12:30 Tehran, 03:00 Regina

// Weather codes map to Persian labels/icons, unknown codes stay honest.
assert.equal(sky.weatherLabel(0, true).label, 'آفتابی')
assert.equal(sky.weatherLabel(71, true).icon, '❄️')
assert.equal(sky.weatherLabel(95, false).label, 'Thunderstorm')
assert.ok(sky.weatherLabel(1234, true).label.length > 0)

// Clock / timezone difference: Tehran UTC+3:30, Regina UTC-6 in December.
assert.equal(sky.tzOffsetMinutes('Asia/Tehran', at), 210)
assert.equal(sky.tzOffsetMinutes('America/Regina', at), -360)
assert.equal(Math.abs(sky.tzOffsetMinutes(isfahan.tz, at) - sky.tzOffsetMinutes(regina.tz, at)) / 60, 9.5)
assert.equal(sky.fmtClock(12 * 60 + 30), '12:30')
assert.equal(sky.fmtClock(-30), '23:30')

// Prayer times: sane ordering and ranges for both cities/methods.
for (const [city, method] of [[isfahan, 'tehran'], [regina, 'isna']]) {
  const t = sky.prayerTimes(city, method, at)
  for (const k of ['fajr', 'sunrise', 'dhuhr', 'sunset', 'maghrib', 'midnight'])
    assert.ok(Number.isFinite(t[k]) && t[k] >= 0 && t[k] < 1440, `${city.id} ${k} in range`)
  assert.ok(t.fajr < t.sunrise && t.sunrise < t.dhuhr && t.dhuhr < t.sunset, `${city.id} day order`)
  assert.ok(t.maghrib >= t.sunset, `${city.id} evening order`)
  assert.equal(t.isha, undefined, `${city.id} no isha`)
  const arc = sky.sunArc(t, sky.minutesOfDayIn(city.tz, at))
  assert.ok(arc.dayLength > 480 && arc.dayLength < 960, `${city.id} December day length sane`)
  assert.ok(arc.progress >= 0 && arc.progress <= 1)
}
// Isfahan mid-December: sunrise ~07:00, sunset ~17:00 local (wide tolerance).
const ti = sky.prayerTimes(isfahan, 'tehran', at)
assert.ok(ti.sunrise > 6 * 60 && ti.sunrise < 8 * 60, 'Isfahan sunrise ~07:00, got ' + sky.fmtClock(ti.sunrise))
assert.ok(ti.sunset > 16 * 60 && ti.sunset < 18 * 60, 'Isfahan sunset ~17:00, got ' + sky.fmtClock(ti.sunset))
// Tehran method: maghrib is after sunset (4.5°), unlike ISNA.
assert.ok(ti.maghrib > ti.sunset + 5, 'Tehran maghrib after sunset')
const tr2 = sky.prayerTimes(regina, 'isna', at)
assert.ok(Math.abs(tr2.maghrib - tr2.sunset) < 1, 'ISNA maghrib equals sunset')

// Next prayer wraps to tomorrow and counts down correctly.
const next = sky.nextPrayer(ti, 12 * 60 + 30)
assert.equal(next.key, 'sunset'); assert.ok(next.inMinutes > 0 && !next.tomorrow)
// اذان عشا removed (1.0.351.0): absent from labels, and next-prayer skips
// from مغرب straight to نیمه‌شب شرعی.
assert.ok(!sky.PRAYER_LABELS.some(p => p.key === 'isha' || p.fa.includes('عشا')), 'no isha label')
const afterMaghrib = sky.nextPrayer(ti, ti.maghrib + 1)
assert.equal(afterMaghrib.key, 'midnight', 'after maghrib comes midnight, not isha')
for (let m = 0; m < 1440; m += 15) assert.notEqual(sky.nextPrayer(ti, m).key, 'isha')
const late = sky.nextPrayer(ti, 23 * 60 + 59)
assert.ok(late.tomorrow && late.inMinutes > 0, 'late night wraps to tomorrow')

// Distance / bearing Isfahan -> Regina: ~9,600 km, roughly northwest.
const dist = sky.haversineKm(isfahan, regina)
assert.ok(dist > 9000 && dist < 10500, 'distance sane: ' + Math.round(dist))
const bearing = sky.bearingDeg(isfahan, regina)
assert.ok(bearing > 300 && bearing < 360, 'Regina is northwest of Isfahan: ' + Math.round(bearing))
assert.ok(['شمال','شمال‌غربی'].includes(sky.compassLabel(bearing, true)), 'compass label north/northwest')
const back = sky.bearingDeg(regina, isfahan)
assert.ok(back > 0 && back < 90, 'Isfahan is northeast of Regina: ' + Math.round(back))

// Moon phase: known new moon 2000-01-06, full ~14.77 days later.
const newMoon = sky.moonPhase(new Date(Date.UTC(2000, 0, 6, 18, 14)))
assert.ok(newMoon.illumination < 0.02 && newMoon.nameFa === 'ماه نو', 'new moon phase')
const fullMoon = sky.moonPhase(new Date(Date.UTC(2000, 0, 21, 12, 0)))
assert.ok(fullMoon.illumination > 0.95, 'full moon illumination: ' + fullMoon.illumination)
assert.ok(newMoon.nextFull > new Date(Date.UTC(2000, 0, 6)) && newMoon.nextNew > newMoon.nextFull, 'next full/new ordered')
const mr = sky.moonRiseSet(isfahan, at)
assert.ok(mr.rise == null || (mr.rise >= 0 && mr.rise < 1440), 'Isfahan moonrise sane or honestly null')
assert.ok(mr.set == null || (mr.set >= 0 && mr.set < 1440), 'Isfahan moonset sane or honestly null')
const mr2 = sky.moonRiseSet(regina, at)
assert.ok(mr2.rise != null || mr2.set != null, 'Regina has a moon crossing that day')
// Seasons: mid-December is autumn in both cities, winter next on Dec 21.
const season = sky.seasonInfo(isfahan, at)
assert.equal(season.current, 'autumn'); assert.equal(season.next, 'winter')
assert.ok(season.daysToNext >= 0 && season.daysToNext <= 10, 'winter starts soon: ' + season.daysToNext)
assert.equal(sky.seasonInfo(regina, at).current, 'autumn')
const days = sky.upcomingSeasonalDays(at)
assert.ok(days.some(d => d.fa === 'شب یلدا') && days.some(d => d.fa === 'کریسمس'), 'Yalda + Christmas upcoming')
assert.ok(days.every((d, i) => i === 0 || days[i - 1].date <= d.date), 'seasonal days sorted')

// --- wiring ---------------------------------------------------------------
const app = readFileSync('src/App.tsx', 'utf8')
assert.ok(app.includes("id: 'sky' as const, label: tr('آسمان عشق'"), 'sky tab in nav')
assert.ok(!app.includes("id: 'activity' as const, label:"), 'alerts tab removed from nav')
assert.ok(!app.includes('آسمان ما'), 'rejected sky name absent')
assert.ok(app.includes('home-bell') && app.includes("setSection('activity')"), 'home bell opens latest')
assert.ok(app.includes('تازه‌های ما'), 'latest page renamed')
assert.ok(app.includes('<SkyHomeCard') && app.includes("onOpen={()=>setSection('sky')}"), 'home card opens sky tab')
assert.ok(!app.includes('home-dual-clock'), 'old home clock replaced')
assert.ok(app.includes('<SkyLove'), 'sky section rendered')
assert.ok(app.includes('اعلان‌ها و تازه‌های ما'), 'notification settings row in settings')
const skyTsx = readFileSync('src/SkyLove.tsx', 'utf8')
for (const needle of ['اوقات شرعی', 'قطب‌نمای دلتنگی', 'نقشه‌ی دو قلب', 'ماه و ستاره‌های ما', 'طلوع و غروب ما', 'فصل‌های ما', 'Open-Meteo', 'فقط وقتی اپ باز است'])
  assert.ok(skyTsx.includes(needle), 'sky page has ' + needle)
assert.ok(skyTsx.includes('us-sky-weather-') && skyTsx.includes('آخرین هوای ذخیره‌شده'), 'offline weather cache + honest message')
const headers = readFileSync('src/header-assets.ts', 'utf8')
assert.ok(headers.includes('"header-sky"'), 'sky banner in header pipeline')
assert.ok(existsSync('public/assets/header-sky.webp.b64.txt'), 'sky banner b64 asset exists')
const art = readFileSync('src/SectionArt.tsx', 'utf8')
assert.ok(art.includes("'sky'"), 'SectionArt knows sky kind')
const css = readFileSync('src/sky-love.css', 'utf8')
assert.ok(css.includes('--hdr-header-sky') && css.includes('sky-home-card') && css.includes('padding-bottom:calc(190px'), 'sky css: banner, home card, bottom space')
for (const needle of ['ساعت ما','ساعت و هوا','نقشه و قطب‌نما','ماه و ستاره‌های ما','طلوع و غروب ما','فصل‌های ما','us-sky-tab','sky-compass-svg','sky-compass-needle-group','bearing - heading'])
  assert.ok(skyTsx.includes(needle), 'sky sub-tabs/compass/date: ' + needle)
assert.ok(!skyTsx.includes('type="date"'), 'no native date input in sky section')
assert.ok(skyTsx.includes('length: 72') && skyTsx.includes('i * 5'), 'compass ticks every 5 degrees')
assert.ok(css.includes('.sky-tabs') && css.includes('.sky-tab.is-active'), 'sky sub-tab styles')
// City search mapping: approximate centre only, country kept, bad rows dropped.
const mapped = sky.mapGeocodingResults([
  { id: 1, name: 'تهران', latitude: 35.69439, longitude: 51.42151, timezone: 'Asia/Tehran', country: 'ایران' },
  { id: 2, name: 'Nowhere', latitude: NaN, longitude: 0 },
])
assert.equal(mapped.length, 1); assert.equal(mapped[0].lat, 35.69); assert.equal(mapped[0].tz, 'Asia/Tehran')
assert.ok(mapped[0].nameFa.includes('ایران'))
assert.ok(skyTsx.includes('openCitySearch') && skyTsx.includes('scrollIntoView') && skyTsx.includes('شهر قبلی‌ات سر جاش مونده'), 'city search visible + error keeps old city')
assert.ok(skyTsx.includes('شهری با این نام پیدا نشد'), 'empty city result message')
const appTsx = readFileSync('src/App.tsx', 'utf8')
assert.ok(appTsx.indexOf('home-bell') < appTsx.indexOf('section-heading home-page-heading'), 'bell in top header row')
assert.ok(css.includes('.nav-tile-sky') && css.includes('#7dd3fc'), 'sky tile is sky blue')
assert.ok(!skyTsx.includes("fa ? 'اختلاف' : 'Difference'"), 'home card has no time-difference chip')
assert.equal(sky.dayPhase(ti, ti.sunrise), 'dawn')
assert.equal(sky.dayPhase(ti, 12 * 60 + 30), 'day')
assert.equal(sky.dayPhase(ti, ti.sunset), 'dusk')
assert.equal(sky.dayPhase(ti, 2 * 60), 'night')
assert.ok(skyTsx.includes('sky-phase-') && skyTsx.includes('DAY_PHASE_ICON'), 'living day/night phase wiring')
// Living sky backgrounds: stars + moon at night, clouds + sun by day,
// soft clouds + low sun at dawn/dusk, decor behind text, readable night text.
for (const phase of ['night', 'day', 'dawn', 'dusk']) {
  assert.ok(css.includes(`.sky-home-city.sky-phase-${phase}::before`) && css.includes(`.sky-city.sky-phase-${phase}::before`), phase + ' sky decor on home + city cards')
  assert.ok(css.includes(`.sky-home-city.sky-phase-${phase}::after`) && css.includes(`.sky-city.sky-phase-${phase}::after`), phase + ' sun/moon on home + city cards')
}
assert.ok(css.includes('radial-gradient(1.6px 1.6px at 8% 18%,#ffffff'), 'night stars scattered in background')
assert.ok(css.includes('rgba(255,244,214,.95)'), 'night moon glow')
assert.ok(css.includes('radial-gradient(46px 17px at 14% 22%,rgba(255,255,255,.92)'), 'day clouds in background')
assert.ok(css.includes('#ffd43b'), 'day sun')
assert.ok(css.includes('#ffb35c') && css.includes('#ff9e5e'), 'dawn/dusk low sun')
assert.ok(css.includes('pointer-events:none') && css.includes('z-index:1'), 'sky decor behind text')
assert.ok(css.includes('.sky-home-city.sky-phase-night :is(small,b,span){color:#fff8ec!important;-webkit-text-fill-color:#fff8ec!important'), 'home night text warm white, not dimmed')
assert.ok(css.includes('.sky-city.sky-phase-night .sky-weather-now :is(b,span,small){color:#fff8ec!important'), 'city night weather text readable')
assert.ok(css.includes('.sky-city.sky-phase-night :is(.sky-hourly,.sky-daily) :is(small,b){color:#fff8ec!important'), 'city night forecast text readable')
assert.ok(css.includes(':is(.sky-phase-day,.sky-phase-dawn,.sky-phase-dusk) small{color:#5b2340!important'), 'day/dawn/dusk home text dark and readable')
// Real world map: Natural Earth outlines, Iran/Canada highlighted,
// great-circle golden arc, pins projected from city coordinates.
const worldMap = readFileSync('src/world-map.ts', 'utf8')
assert.ok(worldMap.includes('WORLD_LAND_PATH') && worldMap.includes('IRAN_PATH') && worldMap.includes('CANADA_PATH'), 'world map paths present')
assert.ok(worldMap.length > 20000, 'real coastline data, not fake polygons')
assert.ok(skyTsx.includes('WORLD_LAND_PATH') && skyTsx.includes('greatCirclePath(cities[0], cities[1])'), 'map renders land + great-circle arc')
assert.ok(!skyTsx.includes('M6 14 L16 8'), 'fake polygon continents removed')
assert.ok(skyTsx.includes('mapProject(city.lat, city.lon)'), 'pins follow city coordinates')
assert.ok(skyTsx.includes('sky-distance-line') && css.includes('.sky-distance-line span{white-space:nowrap}'), 'distance + time difference on one readable line')
// Decluttered compass: no degree numbers, no intercardinal labels,
// only ticks, four cardinals, faint rose, needle + heart, short guide.
assert.ok(!skyTsx.includes('sky-compass-degrees'), 'degree numbers removed from compass face')
assert.ok(!skyTsx.includes('sky-compass-inter'), 'intercardinal labels removed from compass face')
for (const cardinal of ['N','E','S','W'])
  assert.ok(skyTsx.includes("['"+cardinal+"',"), 'English cardinal kept: ' + cardinal)
assert.ok(skyTsx.includes('sky-compass-cardinal-badge'), 'compass letters on light badges inside inner ring')
assert.ok(skyTsx.includes('sky-compass-guide') && skyTsx.includes('گوشی را صاف نگه دار'), 'short compass guide inside card')
assert.ok(css.includes('.sky-compass-card{margin-bottom:24px}'), 'compass card bottom space')
// 1.0.352.0 — Kimiya: compass card first, map card after it.
assert.ok(skyTsx.indexOf('sky-compass-card') < skyTsx.indexOf('sky-map-card'), 'compass before map')
// Sub-sections, call/meeting removed, duplicates merged: the sun arc
// lives only in 'طلوع و غروب ما' with the moon card at its very end
// (1.0.353.0, empty moon sub-tab removed), seasons only in 'فصل‌های ما';
// home card stays a short summary.
for (const gone of ['تماس و دیدار', 'بهترین ساعت تماس', 'نقطه‌ی دیدار', 'bestCallWindows'])
  assert.ok(!skyTsx.includes(gone), 'removed duplicate/call section: ' + gone)
assert.equal((skyTsx.match(/sky-arc/g) || []).length >= 1, true)
assert.ok(skyTsx.indexOf("skyTab === 'sun'") < skyTsx.indexOf('sky-arc'), 'sun arc inside sunrise/sunset section')
assert.ok(skyTsx.indexOf('sky-arc') > skyTsx.indexOf("skyTab === 'map'"), 'sun arc not in weather/prayer/map')
assert.ok(css.includes('.sky-tabs{grid-template-columns:repeat(3,1fr)}'), 'tabs in tidy rows of three')
assert.ok(!skyTsx.includes("skyTab === 'moon'") && !skyTsx.includes("['moon',"), 'empty moon sub-tab removed')
assert.ok(skyTsx.indexOf('sky-moon-card') > skyTsx.indexOf("skyTab === 'sun'"), 'moon card inside sunrise/sunset')
assert.equal((skyTsx.match(/<TimeConvertCard/g) || []).length, 1, 'exactly one clock, no duplicate')
assert.ok(skyTsx.indexOf('<TimeConvertCard') > skyTsx.indexOf("skyTab === 'clock'") && skyTsx.indexOf('<TimeConvertCard') < skyTsx.indexOf("skyTab === 'weather'"), 'clock card in its own ساعت ما section, weather is weather only')
assert.ok(skyTsx.includes('moonRiseSet(city, now)') && skyTsx.includes('امروز در این شهر طلوع ماه نداریم'), 'honest moonrise per chosen city')
assert.ok(skyTsx.includes('seasonInfo(city, now)') && skyTsx.includes('upcomingSeasonalDays(now)'), 'seasons per chosen city + special days')
// 1.0.318: moon text readable, calendar clock removed, map pins unclipped.
assert.ok(css.includes('.sky-moon-card :is(h4,p,b,span,small,div){color:#fff8ec!important'), 'moon card text warm white')
assert.ok(css.includes('.sky-moon-card .sky-note{color:#e9e2ff!important'), 'moon note readable')
assert.ok(!app.includes('calendar-clocks-only') && !app.includes('dual-clock-diff'), 'calendar dual-clock card removed')
assert.ok(app.includes('calendar-legend') && app.includes('کنارتم'), 'calendar legend + care card kept')
assert.ok(skyTsx.includes('clampPin') && skyTsx.includes('Math.max(11, pt.x)') && skyTsx.includes('Math.max(18, pt.y)'), 'map pins clamped inside frame')
assert.ok(skyTsx.includes('label-above') && css.includes('.sky-pin.label-above small'), 'pin label flips above near bottom')
assert.ok(css.includes('.sky-pin{width:72px;height:38px;transform:translate(-50%,-50%)'), 'heart centred on city point, not pushed off top')
assert.ok(css.includes('.sky-pin-heart{display:block;font-size:30px'), 'map hearts bigger and clear')
// 1.0.319: weather scenes, sunrise/sunset contrast, compass letter badges.
assert.equal(sky.weatherScene(0, 12), 'clear')
assert.equal(sky.weatherScene(1, 12), 'clear')
assert.equal(sky.weatherScene(2, 6), 'cloudy')
assert.equal(sky.weatherScene(3, 6), 'cloudy')
assert.equal(sky.weatherScene(61, 9), 'rain')
assert.equal(sky.weatherScene(71, -4), 'snow')
assert.equal(sky.weatherScene(45, 3), 'fog')
assert.equal(sky.weatherScene(95, 18), 'storm')
assert.equal(sky.weatherScene(1234, 10), null, 'unknown code keeps plain day/night sky')
// Regina in Ramin's photo: -11 and partly cloudy, snowy ground scene.
assert.equal(sky.weatherScene(2, -11), 'snow', 'freezing partly-cloudy gets snowy scene')
assert.equal(sky.weatherScene(0, -11), 'clear', 'freezing sunny stays clear')
// 1.0.320: watercolor weather scenes like the headers; cartoon SVG gone.
assert.ok(!skyTsx.includes('WeatherSceneArt') && !skyTsx.includes('sky-weather-art'), 'cartoon weather SVG removed')
assert.ok((skyTsx.match(/artClass\(/g) || []).length >= 3, 'watercolor art on home + weather + sunrise/sunset cards')
assert.equal(sky.weatherArtKey('clear','day'),'clear-day'); assert.equal(sky.weatherArtKey('clear','night'),'clear-night')
assert.equal(sky.weatherArtKey('cloudy','day'),'cloudy-day'); assert.equal(sky.weatherArtKey('cloudy','night'),'cloudy-night')
assert.equal(sky.weatherArtKey('rain','day'),'rain-day'); assert.equal(sky.weatherArtKey('rain','night'),'rain-night')
assert.equal(sky.weatherArtKey('snow','day'),'snow-day'); assert.equal(sky.weatherArtKey('snow','night'),'snow-night')
assert.equal(sky.weatherArtKey('fog','day'),'fog'); assert.equal(sky.weatherArtKey('fog','night'),'fog')
assert.equal(sky.weatherArtKey('storm','day'),'storm'); assert.equal(sky.weatherArtKey('storm','night'),'storm')
assert.equal(sky.weatherArtKey('clear','dawn'),'dawn'); assert.equal(sky.weatherArtKey('cloudy','dusk'),'dusk')
assert.equal(sky.weatherArtKey('rain','dawn'),'rain-day'); assert.equal(sky.weatherArtKey('snow','dusk'),'snow-night')
assert.equal(sky.weatherArtKey(null,'day'),'clear-day'); assert.equal(sky.weatherArtKey(null,'night'),'clear-night')
for (const key of ['clear-day','clear-night','cloudy-day','cloudy-night','rain-day','rain-night','snow-day','snow-night','fog','storm','dawn','dusk']) {
  assert.ok(css.includes('.sky-art-' + key + '{background-image:linear-gradient'), 'art background + veil: ' + key)
  assert.ok(css.includes('var(--wx-' + key + ',none)'), 'gradient fallback if art missing: ' + key)
  assert.ok(existsSync('public/assets/weather-' + key + '.webp.b64.txt'), 'lazy b64 art ships: ' + key)
}
assert.ok(css.includes('[class*="sky-phase-"]::before') && css.includes('content:none!important'), 'old pseudo decor removed')
assert.ok(css.includes('.sky-art-storm :is(header,.sky-sun-title,h4){color:#fff8ec!important'), 'storm text warm white')
assert.ok(!skyTsx.includes('sky-clock') && !skyTsx.includes('sky-date'), 'no big clock/date in weather cards (ساعت ما has the clock)')
assert.ok(readFileSync('src/weather-assets.ts','utf8').includes('weather-${key}.webp.b64.txt'), 'art lazy-loaded per scene like banners')
assert.ok(css.includes('.sky-city.sky-phase-night :is(.sky-sun-title,h4,header,header span){color:#fff8ec!important'), 'sunrise/sunset night title warm white')
assert.ok(css.includes('.sky-city:is(.sky-phase-day,.sky-phase-dawn,.sky-phase-dusk) :is(.sky-sun-title,h4){color:#5b2340!important'), 'sunrise/sunset day title dark readable')
assert.ok(css.includes('radial-gradient(circle at 7% 93%') && css.includes('radial-gradient(circle at 94% 93%'), 'sun/moon decor in bottom corner, off city name and clock')
assert.ok(css.includes('.sky-compass-cardinal-badge circle{fill:rgba(255,255,255,.96)'), 'compass letter badges light')
assert.ok(css.includes('.sky-compass-cardinal{font-size:17px;font-weight:900;fill:#7c2d12}'), 'compass letters big and bold')
assert.ok(skyTsx.indexOf('sky-compass-cardinal-badge') > skyTsx.indexOf('sky-compass-needle-group'), 'compass badges drawn after needle')
// 1.0.321: text contrast on all 12 watercolor scenes. Scene brightness
// picks the palette (fog/dawn/dusk paintings are light even at night;
// storm is dark even by day), the home temperature/condition row gets a
// translucent pill, and forecast chips get readable translucent panels.
const lightScenes = ['clear-day','cloudy-day','rain-day','snow-day','fog','dawn','dusk']
const darkScenes = ['clear-night','cloudy-night','rain-night','snow-night','storm']
for (const key of lightScenes) assert.ok(css.includes('.sky-art-' + key), 'light scene palette: ' + key)
for (const key of darkScenes) assert.ok(css.includes('.sky-art-' + key), 'dark scene palette: ' + key)
assert.ok(css.includes('--sky-ink:#3d0f2b') && css.includes('--sky-ink-ramin:#043a5c'), 'bold dark ink on light scenes')
assert.ok(css.includes('--sky-ink:#fff8ec') && css.includes('--sky-panel:rgba(10,18,42,.66)'), 'warm white ink on dark scenes')
assert.ok(css.includes('--sky-panel:rgba(255,255,255,.82)') && css.includes('--sky-chip:rgba(255,255,255,.78)'), 'light translucent panels/chips')
assert.ok(css.includes('--sky-chip:rgba(10,18,42,.62)'), 'dark translucent forecast chips')
assert.ok(css.includes('.sky-home-city[class*="sky-art-"]>small:last-child') && css.includes('background:var(--sky-panel)') && css.includes('border-radius:999px'), 'home temp/condition pill over painting')
assert.ok(css.includes('.sky-home-city[class*="sky-art-"]>small:first-child') && css.includes('.sky-home-city[class*="sky-art-"]>b'), 'home city name + clock bold ink')
assert.ok(css.includes('.sky-city[class*="sky-art-"] .sky-weather-now{background:var(--sky-panel)'), 'weather-now readable panel')
assert.ok(css.includes('.sky-city[class*="sky-art-"] :is(.sky-hourly,.sky-daily)>span{background:var(--sky-chip)'), 'forecast chips readable panel')
assert.ok(css.includes('.sky-city[class*="sky-art-"] :is(.sky-hourly,.sky-daily) i{opacity:1!important'), 'forecast icons not faded')
assert.ok(css.includes('.sky-city[class*="sky-art-"] .sky-arc{background:transparent!important'), 'sun arc panel transparent, painting visible')
// WCAG contrast of ink on its panel, worst case over a pure black/white
// painting pixel: every scene must stay above 4.5:1.
const lum = ([r,g,b]) => [r,g,b].map(c => { c /= 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4 })
  .reduce((sum, c, i) => sum + c * [0.2126, 0.7152, 0.0722][i], 0)
const contrast = (a, b) => { const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x); return (hi + 0.05) / (lo + 0.05) }
const over = (fg, alpha, bg) => fg.map((c, i) => c * alpha + bg[i] * (1 - alpha))
assert.ok(contrast([61,15,43], over([255,255,255], .82, [0,0,0])) > 4.5, 'Kimia ink contrast on light panel')
assert.ok(contrast([4,58,92], over([255,255,255], .82, [0,0,0])) > 4.5, 'Ramin ink contrast on light panel')
assert.ok(contrast([255,248,236], over([10,18,42], .66, [255,255,255])) > 4.5, 'warm white contrast on dark panel')
assert.ok(contrast([255,248,236], over([10,18,42], .62, [255,255,255])) > 4.5, 'warm white contrast on dark chip')
// Sun/moon arc safe margin: radii 74x60 around (100,92) in a 200x118
// viewBox; halo r=20 must fit at both ends, the top and the horizon.
assert.ok(skyTsx.includes('viewBox="0 0 200 118"') && skyTsx.includes('M26 92 A 74 60 0 0 1 174 92'), 'arc shrunk inside safe margin')
assert.ok(skyTsx.includes('const x = 100 + 74 * Math.cos(a); const y = 92 - 60 * Math.sin(a)'), 'sun/moon travel the safe arc')
assert.ok(26 - 20 >= 5 && 200 - (174 + 20) >= 5, 'halo fits at sunrise/sunset ends')
assert.ok((92 - 60) - 20 >= 5 && 118 - (92 + 20) >= 5, 'halo fits at noon top and horizon bottom')
assert.ok(skyTsx.includes('sky-watercolor-sun') && skyTsx.includes('sky-sun-halo-') && skyTsx.includes('sky-sun-core-'), 'watercolor sun gradient + halo + rays')
assert.ok(skyTsx.includes('sky-watercolor-moon') && skyTsx.includes('sky-moon-halo-') && skyTsx.includes('sky-moon-core-'), 'watercolor moon gradient + halo + stars')
assert.ok(!skyTsx.includes('fill="rgba(229,219,255,.30)"') && !skyTsx.includes('stroke="#f08c00"'), 'no grey disc or flat frame around sun/moon')
// 1.0.322: veil much lighter and arc slab gone so painting shows through;
// words keep local capsules with panel contrast.
assert.ok(css.includes('rgba(255,255,255,.30),rgba(255,255,255,.05) 48%'), 'light veil transparent in middle')
assert.ok(css.includes('rgba(10,18,42,.34),rgba(10,18,42,.08) 48%'), 'dark veil transparent in middle')
assert.ok(css.includes('.sky-arc{background:transparent!important;border:none!important;box-shadow:none!important;backdrop-filter:none!important'), 'arc slab removed')
assert.ok(css.includes('.sky-arc-labels span{display:inline-block;background:var(--sky-panel)'), 'arc labels local capsules')
assert.ok(css.includes('.sky-arc p{display:inline-block;background:var(--sky-panel)'), 'countdown local capsule')
// 1.0.324: exact two-circle moon — lit disc minus equal shadow disc
// shifted 2r x illumination, waxing opens right, waning opens left.
assert.ok(skyTsx.includes('sky-moon-shadow') && skyTsx.includes('60 - 88 * moon.illumination') && skyTsx.includes('60 + 88 * moon.illumination'), 'two-circle crescent geometry')
assert.ok(!skyTsx.includes('<ellipse cx={moon.phase01'), 'no vertical ellipse moon')

// 1.0.353.0 — real night sky: constellations (sidereal, local), meteor
// showers (calendar, local), aurora Kp (live NOAA online, honest offline).
const nightOut = mkdtempSync(join(process.cwd(), 'node_modules/.cache/night-sky-test-'))
execFileSync(join(process.cwd(), 'node_modules/.bin/tsc'),
  ['src/night-sky.tsx', '--module', 'esnext', '--moduleResolution', 'bundler',
   '--target', 'es2022', '--jsx', 'react-jsx', '--outDir', nightOut], { stdio: 'inherit' })
const night = await import(join(nightOut, 'night-sky.js'))
// Mid-December 22:00 Isfahan: Orion/Taurus up; summer constellation Cygnus not.
const decNight = new Date('2026-12-17T18:30:00Z') // 22:00 Tehran
const isfVisible = night.visibleConstellations(isfahan.lat, isfahan.lon, decNight).map(c => c.id)
assert.ok(isfVisible.includes('orion') && isfVisible.includes('taurus'), 'winter constellations up in Isfahan: ' + isfVisible)
assert.ok(!isfVisible.includes('cygnus') && !isfVisible.includes('scorpius'), 'summer constellations down')
const regVisible = night.visibleConstellations(regina.lat, regina.lon, new Date('2026-12-18T04:00:00Z')) // 22:00 Regina
assert.ok(regVisible.length >= 3 && regVisible[0].directionFa.length > 0, 'Regina constellations with direction')
// Showers: 17 Dec -> Ursids peak 22 Dec upcoming/active window; Geminids just peaked.
const showerDec = night.nextMeteorShower(new Date(2026, 11, 17))
assert.equal(showerDec.shower.id, 'geminids'); assert.equal(showerDec.active, true)
const showerLateDec = night.nextMeteorShower(new Date(2026, 11, 25))
assert.equal(showerLateDec.shower.id, 'ursids'); assert.equal(showerLateDec.active, true)
const showerAug = night.nextMeteorShower(new Date(2026, 7, 10))
assert.equal(showerAug.shower.id, 'perseids'); assert.equal(showerAug.active, true)
const showerJan = night.nextMeteorShower(new Date(2026, 0, 20))
assert.equal(showerJan.shower.id, 'lyrids')
// Kp parsing + offline fallback (null, never faked) + aurora levels.
assert.deepEqual(night.parseKp([{ time_tag: '2026-12-17T00:00:00', Kp: 2 }, { time_tag: '2026-12-17T03:00:00', Kp: 5.33 }]),
  { kp: 5.33, timeTag: '2026-12-17T03:00:00' })
assert.equal(night.parseKp([]), null)
assert.equal(night.parseKp('offline'), null)
assert.equal(night.auroraLevel(5, regina.lat), 'likely')
assert.equal(night.auroraLevel(4, regina.lat), 'possible')
assert.equal(night.auroraLevel(5, isfahan.lat), 'none')
assert.equal(night.auroraLevel(9, isfahan.lat), 'low')
assert.ok(skyTsx.includes('KP_URL') && skyTsx.includes('us-kp-cache') && skyTsx.includes('الان آنلاین نیست'), 'live Kp fetch + cached offline state')
assert.ok(skyTsx.includes('<Starfield />') && skyTsx.includes('صورت‌های فلکی امشب') && skyTsx.includes('شفق قطبی آنلاین') && skyTsx.includes('بارش شهابی'), 'night sections in moon card')
assert.ok(css.includes('.sky-starfield') && css.includes('prefers-reduced-motion:reduce){html body .app-shell .sky-starfield i{animation:none'), 'starfield + reduced motion')
const togetherTsx = readFileSync('src/together.tsx', 'utf8')
assert.ok(!togetherTsx.includes('TonightSky') && !skyTsx.includes('ستاره‌های پاکت‌های دلتنگی ما') && !skyTsx.includes('sky-longing-stars'), 'blue card and envelope-stars list removed')
// Sync icon: no badge dot, whole icon takes state color.
assert.ok(!appTsx.includes('love-sync-badge') && !appTsx.includes('badgeColor'), 'sync badge dot removed')
for (const hex of ['#F59E0B', '#22C55E', '#0EA5E9', '#F43F5E'])
  assert.ok(appTsx.includes(hex), 'sync state color ' + hex)
console.log('PASS: night sky + sync icon color')

console.log('PASS: sky-love (weather, prayer, map, compass, moon, sun, seasons, wiring)')
