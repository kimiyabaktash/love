import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

// 1.1.0.47 — compact watercolor mailbox buttons + «فال حافظ امروز ما»
// (Hafezieh strip). Artwork ships as WebP data URIs in a module that
// loads only with the letters tab chunk.
const root = new URL('../../', import.meta.url)
const read = path => readFileSync(new URL(path, root), 'utf8')

test('mailbox artwork module exports five small WebP data URIs', () => {
  const source = read('tabs/letters/mailbox-assets.js')
  const names = ['MAILBOX_KIMIA', 'MAILBOX_RAMIN', 'MAILBOX_FUTURE', 'MAILBOX_LONGING', 'HAFEZIEH']
  let total = 0
  for (const name of names) {
    const match = source.match(new RegExp(`exports\\.${name} = 'data:image/webp;base64,([A-Za-z0-9+/=]+)'`))
    assert.ok(match, name + ' is a WebP data URI')
    const bytes = Buffer.from(match[1], 'base64')
    assert.equal(bytes.subarray(0, 4).toString(), 'RIFF', name + ' decodes to WebP')
    total += bytes.length
  }
  assert.ok(total < 300_000, 'artwork stays under 300 KB, got ' + total)
})

test('mailbox artwork loads only with the letters chunk', () => {
  const runtime = read('core/build/tab-scripts.mjs')
  const lettersChunk = runtime.match(/"letters": \[([\s\S]*?)\]/)[1]
  assert.ok(lettersChunk.includes('"tabs/letters/mailbox-assets.js"'))
  assert.equal(runtime.split('mailbox-assets.js').length - 1, 1)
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

test('envelope picker offers the 24 earlier models plus Kimia 15 new envelopes', () => {
  const runtime = read('core/build/tab-scripts.mjs')
  const lettersChunk = runtime.match(/"letters": \[([\s\S]*?)\]/)[1]
  assert.ok(lettersChunk.includes('"tabs/letters/paper2.js"'))
  const models = read('tabs/letters/envelope-models.js')
  assert.ok(models.includes("get('paper2').items"))
  const paper2 = read('tabs/letters/paper2.js')
  const ids = [...paper2.matchAll(/\{ id: '(model-\d+)', fa: '([^']+)', en: '([^']+)', src: 'data:image\/webp;base64,([A-Za-z0-9+/=]+)' \}/g)]
  assert.equal(ids.length, 15)
  assert.deepEqual(ids.map(m => m[1]), Array.from({ length: 15 }, (_, i) => 'model-' + (25 + i)))
  for (const [, id, , , b64] of ids) {
    const bytes = Buffer.from(b64, 'base64')
    assert.equal(bytes.subarray(0, 4).toString(), 'RIFF', id + ' decodes to WebP')
    assert.ok(bytes.length < 60_000, id + ' stays small')
  }
})

test('old envelope models are replaced by Kimiya new eight', () => {
  const runtime = read('core/build/tab-scripts.mjs')
  assert.equal(runtime.includes('tabs/letters/paper0.js'), false)
  assert.equal(runtime.includes('tabs/letters/paper1.js'), false)
  assert.match(runtime, /"tabs\/letters\/paper3\.js"/)
  const models = read('tabs/letters/envelope-models.js')
  assert.match(models, /paper3.*paper2/)
  assert.equal(models.includes("get('paper0')"), false)
  const paper3 = read('tabs/letters/paper3.js')
  const ids = [...paper3.matchAll(/id: '(model-\d+)'/g)].map(m => m[1])
  assert.deepEqual(ids, ['model-40','model-41','model-42','model-43','model-44','model-45','model-46','model-47','model-48','model-49','model-50','model-51','model-52','model-53','model-54','model-55','model-56','model-57','model-58','model-59','model-60','model-61','model-62','model-63'])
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
  const css = read('tabs/letters/letter-sheets-art.css')
  for (const id of ids) assert.match(css, new RegExp('sheet-model-' + id))
  const model = read('tabs/letters/model.js')
  assert.match(model, /state\('art-rose-moon'\)/)
})

test('artwork sheets keep natural aspect without stretching', () => {
  const css = read('tabs/letters/letter-sheets-art.css')
  assert.match(css, /background-size:100% auto/)
  assert.match(css, /background-position:top center/)
  assert.match(css, /background-position:bottom center/)
  assert.equal(css.includes('background-size:100% 100%!important'), false)
})

test('long letters fade sheet art inside the art, text clear of flowers', () => {
  // 1.1.0.138 — Kimiya's screenshot: percentage mask stops outgrew
  // the art on a long letter, leaving a hard seam and text over the
  // flowers. Fades must be cqw (sheet-width) stops that always end
  // inside the 133cqw-tall art, with padding clear of the border.
  const css = read('tabs/letters/letter-sheets-art.css')
  assert.match(css, /container-type:inline-size/)
  assert.match(css, /mask-image:linear-gradient\(180deg,#000 0,#000 66cqw,transparent 104cqw\)/)
  assert.match(css, /mask-image:linear-gradient\(180deg,transparent calc\(100% - 104cqw\),#000 calc\(100% - 66cqw\),#000 100%\)/)
  assert.match(css, /padding:22% 15\.5% 32%!important/)
  assert.match(css, /letter-sheet-body\{font-size:17\.5px!important;line-height:2\.05!important\}/)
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
  const css = read('tabs/letters/letter-latin-font.css')
  assert.match(css, /@font-face\{font-family:'Dancing Script'/)
  assert.match(css, /src:url\(data:font\/woff2;base64,[A-Za-z0-9+/=]+\)/)
  assert.ok(css.length < 70_000, 'embedded font stays small, got ' + css.length)
  assert.match(read('core/build/page.html'), /letter-latin-font\.css/)
})
