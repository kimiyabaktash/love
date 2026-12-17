import { readAppSource } from './app-source.mjs'
// Private Kimia/Ramin sticker artwork on love cards.
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import assert from 'node:assert'

const out = mkdtempSync(join(tmpdir(), 'sticker-card-art-test-'))
execFileSync(join(process.cwd(), 'node_modules/.bin/tsc'),
  ['src/tabs/loveCards/sticker-card-art.ts', '--module', 'esnext', '--moduleResolution', 'bundler', '--target', 'es2022', '--outDir', out],
  { stdio: 'inherit' })
const art = await import(join(out, 'sticker-card-art.js'))
const {
  parseKimiaArtId, availableKimiaArtSets, normalizeKimiaArtPreference,
  resolveKimiaArtId, resolveStickerCardArtId, stickerCardMood,
} = art

// Legacy set 1/2 naming is understood, including heart-hands and sulk.
assert.deepEqual(parseKimiaArtId('kimia-p1-00-cartoon'),
  { id: 'kimia-p1-00-cartoon', set: 1, mood: 'smile', style: 'faithful' })
assert.deepEqual(parseKimiaArtId('kimia-p1-05-heart-hands'),
  { id: 'kimia-p1-05-heart-hands', set: 1, mood: 'heart', style: 'chibi' })
assert.deepEqual(parseKimiaArtId('kimia-p1-08-sulk'),
  { id: 'kimia-p1-08-sulk', set: 1, mood: 'sulk', style: 'faithful' })
assert.deepEqual(parseKimiaArtId('kimia-p2-01-chibi'),
  { id: 'kimia-p2-01-chibi', set: 2, mood: 'smile', style: 'chibi' })
assert.deepEqual(parseKimiaArtId('kimia-p4-12-laugh-chibi'),
  { id: 'kimia-p4-12-laugh-chibi', set: 4, mood: 'laugh', style: 'chibi' })
assert.equal(parseKimiaArtId('kimia-salam'), null, 'card ids are not artwork ids')

const allKimia = []
for (const set of [1, 2, 3]) {
  for (const mood of ['smile', 'hello', 'kiss', 'hug', 'heart', 'laugh', 'missing', 'sleepy']) {
    for (const style of ['faithful', 'chibi']) allKimia.push(`kimia-p${set}-01-${mood}-${style}`)
  }
}
allKimia.push('kimia-p1-08-sulk')
for (const mood of ['smile', 'hello', 'kiss', 'hug', 'heart', 'laugh']) {
  for (const style of ['faithful', 'chibi']) allKimia.push(`kimia-p4-01-${mood}-${style}`)
}
assert.deepEqual(availableKimiaArtSets(allKimia), [1, 2, 3, 4])
assert.deepEqual(normalizeKimiaArtPreference(null, [1, 2, 3, 4]), { set: 3, style: 'faithful' },
  'complete set 3 faithful is the default')
assert.deepEqual(normalizeKimiaArtPreference({ set: 4, style: 'chibi' }, [1, 2, 3, 4]),
  { set: 4, style: 'chibi' }, 'saved set/style preference is honoured')
assert.equal(resolveKimiaArtId('hello', allKimia, { set: 3, style: 'faithful' }),
  'kimia-p3-01-hello-faithful')
assert.equal(resolveKimiaArtId('missing', allKimia, { set: 4, style: 'chibi' }),
  'kimia-p1-01-missing-chibi', 'incomplete set 4 falls back without losing the mood/style')
assert.equal(resolveKimiaArtId('sulk', allKimia, { set: 3, style: 'chibi' }),
  'kimia-p1-08-sulk', 'sulk artwork is used when present')

const card = (id, owner, category = 'greeting') => ({ id, owner, category })
assert.equal(stickerCardMood(card('both-virtual-kiss', 'both', 'romantic')), 'kiss')
assert.equal(stickerCardMood(card('both-good-night', 'both')), 'sleepy')
assert.equal(resolveStickerCardArtId(card('kimia-salam', 'Kimia'), 'Kimia', allKimia,
  { set: 3, style: 'faithful' }), 'kimia-p3-01-hello-faithful', 'pink Kimia card uses Kimia hello')
assert.equal(resolveStickerCardArtId(card('kimia-deltang', 'Kimia'), 'Ramin', allKimia,
  { set: 3, style: 'chibi' }), 'kimia-p3-01-missing-chibi', 'pink card still depicts Kimia')
assert.equal(resolveStickerCardArtId(card('both-good-night', 'both'), 'Kimia', allKimia,
  { set: 2, style: 'faithful' }), 'kimia-p2-01-sleepy-faithful', 'shared card follows Kimia sender')
assert.equal(resolveStickerCardArtId(card('both-virtual-kiss', 'both', 'romantic'), 'Kimia', allKimia,
  { set: 3, style: 'faithful' }), 'kimia-p3-01-kiss-faithful')
assert.equal(resolveStickerCardArtId(card('kimia-support', 'Kimia', 'support'), 'Kimia', allKimia,
  { set: 3, style: 'faithful' }), 'kimia-p3-01-hug-faithful')
assert.equal(resolveStickerCardArtId(card('kimia-khande', 'Kimia', 'fun'), 'Kimia', allKimia,
  { set: 3, style: 'faithful' }), 'kimia-p3-01-laugh-faithful')

const raminArt = ['ramin-hello-hearts', 'ramin-heart', 'ramin-laughing', 'ramin-peace', 'ramin-arms-crossed']
assert.equal(resolveStickerCardArtId(card('ramin-hello-hearts', 'Ramin'), 'Ramin', raminArt),
  'ramin-hello-hearts', 'blue Ramin card uses imported Ramin artwork')
assert.equal(resolveStickerCardArtId(card('ramin-deltang', 'Ramin'), 'Kimia', raminArt),
  'ramin-heart', 'blue missing-you card uses Ramin artwork, not Kimia artwork')
assert.equal(resolveStickerCardArtId(card('both-good-night', 'both'), 'Ramin', raminArt),
  'ramin-peace', 'shared card follows Ramin sender')
assert.equal(resolveStickerCardArtId(card('ramin-hello-hearts', 'Ramin'), 'Ramin', allKimia),
  null, 'Kimia artwork is never substituted on a blue Ramin card')
assert.equal(resolveStickerCardArtId(card('kimia-salam', 'Kimia'), 'Kimia', []),
  null, 'no imported pack keeps the emoji fallback')

// Import paths: manifest packs, legacy manifest-less zips and loose named
// images all keep stable artwork ids; artwork does not become extra cards.
const vaultSource = readFileSync('src/tabs/loveCards/sticker-vault.ts', 'utf8')
assert.ok(vaultSource.includes('isKimiaArtId(stem)'), 'loose Kimia files keep artwork ids')
assert.ok(vaultSource.includes('Legacy private packs'), 'manifest-less legacy zip import')
assert.ok(vaultSource.includes('stickerIdFromFileName(name)'), 'legacy zip names resolve artwork')
assert.ok(vaultSource.includes('!isPrivateStickerArtId(record.id)'), 'artwork excluded from custom cards')
assert.ok(vaultSource.includes("person: 'Kimia'"), 'exported pack carries artwork metadata')

const appSource = readAppSource()
assert.ok(appSource.includes('renderKimiaArtPicker'), 'set/style picker is visible')
assert.ok(appSource.includes('us-kimia-sticker-art-preference'), 'set/style choice persists on device')
assert.ok(appSource.includes('stickerArtUrlFor(st, sectionSender(stickerSection))'), 'cards resolve private artwork by section')
assert.ok(appSource.includes('stickerArtUrlFor(st, send.author)'), 'home/recent resolve by sender')
assert.ok(appSource.includes('stickerArtUrlFor(gift, profile)'), 'scratch gift resolves private artwork')
assert.ok(appSource.includes('پک خصوصی استیکرها را فقط یک بار روی یک گوشی وارد کن'), 'one-time private pack guidance')
assert.ok(appSource.includes('renderStickerSyncStatus'), 'private sync status is visible')
assert.ok(appSource.includes('استیکر دونفره بعداً ساخته می‌شود'), 'shared cards note future couple sticker')
assert.ok(appSource.includes('sticker-art-import-hint'), 'cards explain the missing private pack')
assert.ok(!appSource.includes('kimia-p3-03-hello-faithful.png'), 'no private image bundled in app code')

const css = readFileSync('src/tabs/loveCards/styles/sticker-card-art.css', 'utf8')
assert.ok(css.includes('padding-bottom:150px'), 'composer clears the home heart')
assert.ok(css.includes('object-fit:contain'), 'artwork is centered without cropping')
assert.ok(readFileSync('src/main.tsx', 'utf8').includes("import './tabs/loveCards/styles/sticker-card-art.css'"),
  'card artwork CSS is loaded')

console.log('sticker-card-art tests passed')
