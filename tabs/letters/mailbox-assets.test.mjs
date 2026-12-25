import {appCss, cssRules} from '../../core/build/css-text.mjs'
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

// 1.1.0.47 — compact watercolor mailbox buttons + «فال حافظ امروز ما»
// (Hafezieh strip). Artwork is WebP files in core/public/assets/.
const root = new URL('../../', import.meta.url)
const read = path => readFileSync(new URL(path, root), 'utf8')
const webpSize = name => {
  const bytes = readFileSync(new URL('core/public/assets/' + name + '.webp', root))
  assert.equal(bytes.subarray(0, 4).toString(), 'RIFF', name + ' is a WebP file')
  return bytes.length
}

test('every picture named by the letters tab is a small WebP file', () => {
  const names = [...read('tabs/letters/letter-art.js').matchAll(/assetUrl\('([a-z-]+)'\)/g)].map(m => m[1])
  assert.equal(names.length, 9)
  for (const name of names) assert.ok(webpSize(name) < 60_000, name + ' stays small')
})

test('letters artwork list loads only with the letters chunk', () => {
  const runtime = read('core/build/tab-scripts.mjs')
  const lettersChunk = runtime.match(/"letters": \[([\s\S]*?)\]/)[1]
  assert.ok(lettersChunk.includes('"tabs/letters/letter-art.js"'))
  assert.equal(runtime.split('letter-art.js').length - 1, 1)
})

test('fal is named «فال حافظ امروز ما» in letters and home, old name gone', () => {
  for (const path of ['tabs/letters/letters.js', 'tabs/home/home.js']) {
    const source = read(path)
    assert.ok(source.includes('فال حافظ امروز ما'), path + ' uses the new fal name')
    assert.ok(source.includes('Our Hafez fal today'), path + ' uses the new English name')
    assert.ok(!source.includes('فال امروز ما'), path + ' has no old fal name')
    assert.ok(!source.includes('Our daily fal') && !source.includes('Our daily fortune'),
      path + ' has no old English fal name')
  }
  const letters = read('tabs/letters/letters.js')
  assert.ok(letters.includes('شعر امروز از دیوان حافظ'), 'fal subtitle names the Divan')
  assert.ok(!letters.includes('letters-author-tabs'), 'old author filter section is gone')
  assert.ok(!letters.includes('نامه‌های چه کسی را ببینیم؟'), 'old filter caption is gone')
  assert.ok(letters.includes('className: "mailbox-grid"'), 'mailboxes stay on top')
  assert.ok(letters.includes('className: "fal-launch-art"'), 'fal button shows the Hafezieh art')
})

test('envelope picker offers 39 designs, newest first, each with its file', () => {
  const models = read('tabs/letters/envelope-models.js')
  const ids = [...models.matchAll(/id: 'model-(\d+)', fa: '[^']+', en: '[^']+'/g)].map(m => +m[1])
  const range = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => from + i)
  assert.deepEqual(ids, [...range(40, 63), ...range(25, 39)])
  for (const id of ids) assert.ok(webpSize('envelope-model-' + id) < 60_000, id + ' stays small')
})

test('letters saved with a retired envelope fall back to a current one', () => {
  const letters = read('tabs/letters/letters.js')
  assert.equal(letters.includes("'model-11'"), false)
  assert.match(letters, /future \? 'model-40' : author === 'Kimia' \? 'model-47' : 'model-46'/)
})

test('old letter sheets are replaced by Kimiya eighteen artwork sheets', () => {
  const letters = read('tabs/letters/letters.js')
  assert.equal(letters.includes("'رز کرمی'"), false)
  assert.equal(letters.includes('LETTER_ROSE_TL'), false)
  assert.match(letters, /SHEET_MODELS\.map/)
  assert.match(letters, /sheetModelOf\(item\.sheetModel\)/)
  const sheets = read('tabs/letters/sheet-models.js')
  const ids = [...sheets.matchAll(/id: '(art-[a-z-]+)'/g)].map(m => m[1])
  assert.equal(ids.length, 18)
  assert.equal(new Set(ids).size, 18)
  const runtime = read('core/build/tab-scripts.mjs')
  assert.match(runtime, /"tabs\/letters\/sheet-models\.js"/)
  const css = appCss()
  for (const id of ids) assert.match(css, new RegExp('sheet-model-' + id))
  const model = read('tabs/letters/model.js')
  assert.match(model, /state\('art-rose-moon'\)/)
})

test('artwork sheets keep natural aspect without stretching', () => {
  const css = cssRules(/letter-sheet|sheet-model/)
  assert.match(css, /background-size:100% auto/)
  assert.match(css, /background-position:top center/)
  assert.match(css, /background-position:bottom center/)
  assert.equal(css.includes('background-size:100% 100%'), false)
})

test('long letters fade sheet art inside the art, text clear of flowers', () => {
  // 1.1.0.138 — Kimiya's screenshot: percentage mask stops outgrew
  // the art on a long letter, leaving a hard seam and text over the
  // flowers. Fades must be cqw (sheet-width) stops that always end
  // inside the 133cqw-tall art, with padding clear of the border.
  const css = appCss()
  assert.match(css, /container-type:inline-size/)
  assert.match(css, /mask-image:linear-gradient\(180deg,#000 0,#000 66cqw,transparent 104cqw\)/)
  assert.match(css, /mask-image:linear-gradient\(180deg,transparent calc\(100% - 104cqw\),#000 calc\(100% - 66cqw\),#000 100%\)/)
  assert.match(css, /padding:22% 15\.5% 32%/)
  assert.match(css, /letter-sheet-body\{font-size:17\.5px;line-height:2\.05\}/)
})

test('letter three-dot menu edits the letter in the compose form', () => {
  const letters = read('tabs/letters/letters.js')
  assert.match(letters, /ویرایش نامه/)
  assert.match(letters, /setEditingLetterId\(item\.id\)/)
  assert.match(letters, /ذخیره ویرایش نامه/)
  assert.match(letters, /filter\(x => x\.id !== editingLetterId\)/)
  const model = read('tabs/letters/model.js')
  assert.match(model, /editingLetterId/)
})

test('longing mailbox tap opens the longing envelopes panel', () => {
  // 1.1.0.140 — Kimiya: «صندوق دلتنگی رو میزنم روش باز نمیشه». The
  // tap only scrolled to a section removed in 92; now it toggles
  // the panel under the mailboxes, wired through model + runtime.
  const letters = read('tabs/letters/letters.js')
  assert.match(letters, /get\("tabs\/letters\/together"\)/)
  assert.match(letters, /longingOpen && Dom\.element\(LongingEnvelopes/)
  assert.match(letters, /setLongingOpen\(next\)/)
  const model = read('tabs/letters/model.js')
  assert.match(model, /const \[longingOpen, setLongingOpen\] = ViewState\.state\(false\)/)
  const runtime = read('core/build/tab-scripts.mjs')
  const lettersChunk = runtime.match(/"letters": \[([\s\S]*?)\]/)[1]
  assert.ok(lettersChunk.includes('"tabs/letters/together.js"'))
})

test('english letter text is ltr in a readable script font', () => {
  // 1.1.0.141 — Kimiya: English inside a letter writes left-to-right
  // in a good readable font like Nastaliq; Persian stays Nastaliq RTL.
  const filter = read('tabs/letters/letters-filter.js')
  let exported
  globalThis.Kimia = { define: (name, fn) => { exported = {}; fn(exported, () => ({}), {}) } }
  eval(filter)
  assert.equal(exported.textDirection('I miss you so much'), 'ltr')
  assert.equal(exported.textDirection('دلم برایت تنگ شده'), 'rtl')
  assert.equal(exported.textDirection(''), 'rtl')
  assert.equal(exported.textDirection('عشقم my endless love'), 'ltr')
  const letters = read('tabs/letters/letters.js')
  assert.match(letters, /letter-line.*letter-latin/)
  assert.match(letters, /dir: textDirection\(letterBody\)/)
  assert.match(letters, /dir: textDirection\(letterTitle\)/)
  const css = appCss()
  assert.match(css, /@font-face\{font-family:'Dancing Script'/)
  assert.match(css, /fonts\/DancingScript\/DancingScript-latin\.woff2/)
})
