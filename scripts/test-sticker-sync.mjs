import { readAppSource } from './app-source.mjs'
// Private sticker sync + separated card sections + editable card text.
// Uses an in-memory mock of the couple's private Drive space; no image
// ever touches the repository.
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, readdirSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import assert from 'node:assert'

const out = mkdtempSync(join(tmpdir(), 'sticker-sync-test-'))
execFileSync(join(process.cwd(), 'node_modules/.bin/tsc'),
  ['src/tabs/loveCards/sticker-sync.ts', 'src/tabs/loveCards/sticker-text.ts', 'src/tabs/loveCards/sticker-card-art.ts', 'src/lib/sync-merge.ts', 'src/tabs/loveCards/love-cards.ts',
   '--module', 'esnext', '--moduleResolution', 'bundler', '--target', 'es2022', '--outDir', out, '--rootDir', 'src'],
  { stdio: 'inherit' })
const sync = await import(join(out, 'tabs/loveCards/sticker-sync.js'))
const text = await import(join(out, 'tabs/loveCards/sticker-text.js'))
const art = await import(join(out, 'tabs/loveCards/sticker-card-art.js'))
const merge = await import(join(out, 'lib/sync-merge.js'))
const love = await import(join(out, 'tabs/loveCards/love-cards.js'))

const hash = (n) => String(n).padStart(64, '0').replace(/0/g, 'a').slice(0, 63) + n.toString(16)
const entry = (id, n, extra = {}) => ({
  id, hash: hash(n), mime: 'image/webp', size: 1000 + n,
  updatedAt: '2026-12-14T00:00:00.000Z', ...extra,
})
const blob = (label) => new Blob([label], { type: 'image/webp' })

// In-memory private Drive: manifest with revision + hash-named blobs.
function mockDrive() {
  const drive = {
    manifest: null, rev: 0, blobs: new Map(),
    puts: 0, gets: 0, failPutsAfter: Infinity, conflictOnce: false,
  }
  drive.transport = {
    pullManifest: async () => ({ manifest: drive.manifest, rev: String(drive.rev) }),
    pushManifest: async (manifest, baseRev) => {
      if (drive.conflictOnce) { drive.conflictOnce = false; throw new sync.StickerSyncConflictError() }
      if (String(drive.rev) !== String(baseRev ?? '0') && drive.manifest) throw new sync.StickerSyncConflictError()
      drive.manifest = manifest; drive.rev += 1; return { rev: String(drive.rev) }
    },
    hasBlob: async (h) => drive.blobs.has(h),
    putBlob: async (e, b) => {
      drive.puts += 1
      if (drive.puts > drive.failPutsAfter) throw new Error('network dropped')
      drive.blobs.set(e.hash, b)
    },
    getBlob: async (e) => { drive.gets += 1; return drive.blobs.get(e.hash) },
  }
  return drive
}
const runSync = (drive, entries, blobs, saved = new Map(), applied = []) =>
  sync.syncStickerLibrary({
    localEntries: entries, localBlobs: blobs, transport: drive.transport,
    saveDownloaded: async (e, b) => { saved.set(e.id, b); blobs.set(e.hash, b) },
    applyManifest: async (m) => { applied.push(m) },
  })

// 1) First upload is incremental; a second round transfers nothing.
{
  const drive = mockDrive()
  const entries = [entry('kimia-p3-01-hello-faithful', 1, { person: 'Kimia', set: 3, style: 'faithful', mood: 'hello' }),
                   entry('kimia-p3-02-kiss-faithful', 2, { person: 'Kimia', set: 3, style: 'faithful', mood: 'kiss' })]
  const blobs = new Map(entries.map((e) => [e.hash, blob(e.id)]))
  const first = await runSync(drive, entries, blobs)
  assert.equal(first.uploaded, 2); assert.equal(first.downloaded, 0)
  const second = await runSync(drive, entries, blobs)
  assert.equal(second.uploaded, 0, 'no re-upload of known hashes')
  assert.equal(second.downloaded, 0)
  assert.equal(drive.puts, 2)

  // 2) Ramin's empty phone downloads automatically, no pack import.
  const raminBlobs = new Map(); const saved = new Map()
  const got = await runSync(drive, [], raminBlobs, saved)
  assert.equal(got.downloaded, 2)
  assert.deepEqual([...saved.keys()].sort(), entries.map((e) => e.id).sort())
  const again = await runSync(drive, entries, raminBlobs)
  assert.equal(again.downloaded, 0, 'no re-download of known hashes')
}

// 3) Interrupted upload resumes with only the remaining hashes.
{
  const drive = mockDrive(); drive.failPutsAfter = 1
  const entries = [entry('a-1', 11), entry('a-2', 12), entry('a-3', 13)]
  const blobs = new Map(entries.map((e) => [e.hash, blob(e.id)]))
  await assert.rejects(() => runSync(drive, entries, blobs), /network dropped/)
  assert.equal(drive.blobs.size, 1)
  drive.failPutsAfter = Infinity
  const resumed = await runSync(drive, entries, blobs)
  assert.equal(resumed.uploaded, 2, 'only remaining hashes upload after interruption')
  assert.equal(drive.blobs.size, 3)
}

// 4) Bidirectional merge: Kimia and Ramin artwork coexist, nothing lost.
{
  const drive = mockDrive()
  const kimia = [entry('kimia-p3-01-hello-faithful', 21, { person: 'Kimia' })]
  const ramin = [entry('ramin-p1-01-hello-faithful', 22, { person: 'Ramin' })]
  await runSync(drive, kimia, new Map(kimia.map((e) => [e.hash, blob(e.id)])))
  const raminBlobs = new Map(ramin.map((e) => [e.hash, blob(e.id)]))
  const mergedRun = await runSync(drive, ramin, raminBlobs)
  assert.equal(mergedRun.uploaded, 1); assert.equal(mergedRun.downloaded, 1)
  assert.equal(mergedRun.active, 2)
  assert.deepEqual(sync.activeStickerEntries(drive.manifest.entries).map((e) => e.id).sort(),
    ['kimia-p3-01-hello-faithful', 'ramin-p1-01-hello-faithful'])
}

// 5) Duplicate hash transfers once; tombstone deletes; newer re-import revives.
{
  const drive = mockDrive()
  const shared = hash(31)
  const entries = [{ ...entry('x-1', 31), hash: shared }, { ...entry('x-2', 31), hash: shared }]
  const blobs = new Map([[shared, blob('same')]])
  const run = await runSync(drive, entries, blobs)
  assert.equal(run.uploaded, 1, 'identical artwork uploads once')

  const tombstone = { ...entries[0], deletedAt: '2026-12-15T00:00:00.000Z', updatedAt: '2026-12-15T00:00:00.000Z' }
  await runSync(drive, [tombstone, entries[1]], blobs)
  assert.deepEqual(sync.activeStickerEntries(drive.manifest.entries).map((e) => e.id), ['x-2'],
    'tombstone removes only that sticker, never the whole pack')
  const revived = { ...entries[0], updatedAt: '2026-12-16T00:00:00.000Z' }
  await runSync(drive, [revived, entries[1]], blobs)
  assert.deepEqual(sync.activeStickerEntries(drive.manifest.entries).map((e) => e.id).sort(), ['x-1', 'x-2'],
    're-importing after delete revives the sticker')
}

// 6) Manifest conflict retries and preserves both sides' versions.
{
  const drive = mockDrive()
  const a = [entry('c-1', 41)]
  await runSync(drive, a, new Map(a.map((e) => [e.hash, blob('a')])))
  drive.conflictOnce = true
  const b = [entry('c-2', 42)]
  const run = await runSync(drive, b, new Map(b.map((e) => [e.hash, blob('b')])))
  assert.equal(run.active, 2, 'conflict retry keeps both phones\u2019 stickers')
}

// 7) Separated sections + per-user default.
{
  const cards = [
    { id: 'kimia-salam', owner: 'Kimia' }, { id: 'ramin-salam', owner: 'Ramin' },
    { id: 'both-hello', owner: 'both' }, { id: 'kimia-kiss', owner: 'Kimia' },
  ]
  assert.deepEqual(text.stickersInSection(cards, 'Kimia').map((c) => c.id), ['kimia-salam', 'kimia-kiss'])
  assert.deepEqual(text.stickersInSection(cards, 'Ramin').map((c) => c.id), ['ramin-salam'])
  assert.deepEqual(text.stickersInSection(cards, 'both').map((c) => c.id), ['both-hello'])
  assert.equal(text.defaultStickerSection('Kimia'), 'Kimia')
  assert.equal(text.defaultStickerSection('Ramin'), 'Ramin')
  assert.deepEqual(text.STICKER_SECTIONS.map((s) => s.fa),
    ['کارت‌های کیمیا', 'کارت‌های رامین', 'کارت‌های مشترک ما'])
}

// 8) Editable text: edit, empty never textless, reset, simultaneous edits merge.
{
  const card = { id: 'kimia-salam', owner: 'Kimia', category: 'greeting', emoji: '👋',
    labelFa: 'سلام', labelEn: 'Hello', captionFa: 'سلام عزیز دلم', captionEn: 'Hello my love' }
  const edit = text.makeStickerTextVersion(card.id, 'سلام دنیای من 💗', 'fa', 'Kimia', new Date('2026-12-14T10:00:00Z'))
  assert.equal(text.applyStickerText(card, [edit]).captionFa, 'سلام دنیای من 💗')
  const empty = text.makeStickerTextVersion(card.id, '   ', 'fa', 'Kimia', new Date('2026-12-14T11:00:00Z'))
  assert.equal(text.applyStickerText(card, [edit, empty]).captionFa, 'سلام عزیز دلم',
    'empty edit falls back to the original text')
  const reset = text.makeStickerTextReset(card.id, 'Ramin', new Date('2026-12-14T12:00:00Z'))
  assert.equal(text.applyStickerText(card, [edit, reset]).captionFa, 'سلام عزیز دلم')

  // Both phones edit at once: shared-state merge keeps both versions.
  const base = { moods: [], dreams: [], memories: [] }
  const kimiaState = { ...base, stickerTexts: [text.makeStickerTextVersion(card.id, 'متن کیمیا', 'fa', 'Kimia', new Date('2026-12-14T10:00:00Z'))],
    stickerSends: [{ id: 'send-1', stickerId: card.id, caption: 'سلام', author: 'Kimia', createdAt: '2026-12-14T09:00:00Z' }] }
  const raminState = { ...base, stickerTexts: [text.makeStickerTextVersion(card.id, 'متن رامین', 'fa', 'Ramin', new Date('2026-12-14T10:05:00Z'))] }
  const mergedState = merge.mergeStates(kimiaState, raminState)
  assert.equal(mergedState.stickerTexts.length, 2, 'simultaneous text edits are both kept')
  assert.equal(text.applyStickerText(card, mergedState.stickerTexts).captionFa, 'متن رامین',
    'newest version is shown')
  assert.equal(mergedState.stickerSends.length, 1, 'send history survives text sync')
}

// 9) Artwork ownership: pink=Kimia, blue=Ramin, shared=sender now,
//    future couple artwork wins when it exists (none created yet).
{
  const ids = ['kimia-p3-01-hello-faithful', 'ramin-p1-01-hello-faithful', 'ramin-hello']
  const card = (id, owner) => ({ id, owner, category: 'greeting' })
  assert.equal(art.resolveStickerCardArtId(card('kimia-salam', 'Kimia'), 'Ramin', ids), 'kimia-p3-01-hello-faithful')
  assert.equal(art.resolveStickerCardArtId(card('ramin-salam', 'Ramin'), 'Kimia', ids), 'ramin-p1-01-hello-faithful')
  assert.equal(art.resolveStickerCardArtId(card('both-hello', 'both'), 'Kimia', ids), 'kimia-p3-01-hello-faithful',
    'shared card temporarily uses sender artwork')
  assert.equal(art.resolveStickerCardArtId(card('both-hello', 'both'), 'Ramin', ids), 'ramin-p1-01-hello-faithful')
  assert.equal(art.resolveStickerCardArtId(card('both-hello', 'both'), 'Kimia',
    [...ids, 'both-p1-01-hello-faithful']), 'both-p1-01-hello-faithful',
    'future couple sticker replaces sender artwork automatically')
  assert.deepEqual(art.availableRaminArtSets(ids), [1])
  assert.equal(art.isPrivateStickerArtId('both-p1-01-hello-faithful'), true)
}

// 10) Privacy: no face artwork in the public bundle/repo, script is gated.
{
  const publicFiles = readdirSync('public', { recursive: true }).map(String)
  assert.ok(!publicFiles.some((f) => /kimia-p\d|ramin-p\d|both-p\d/i.test(f)),
    'no private sticker files under public/')
  const app = readAppSource()
  assert.ok(!/kimia-p\d-\d\d-|ramin-p\d-\d\d-/.test(app), 'no artwork ids hard-coded in App')
  const script = readFileSync('docs/apps-script/Code.gs', 'utf8')
  for (const needle of ['stickerManifestPull', 'stickerBlobPut', 'us-private-stickers', 'device_limit']) {
    assert.ok(script.includes(needle), `Apps Script handles ${needle}`)
  }
  assert.ok(!/setSharing|ANYONE_WITH_LINK|Access\.ANYONE/.test(script),
    'Apps Script never creates public sharing')
}

// 11) Ready cards are few, useful and non-duplicated; builder model works.
{
  assert.equal(love.readyCardsInSection('Kimia').length, 8)
  assert.equal(love.readyCardsInSection('Ramin').length, 8)
  assert.equal(love.readyCardsInSection('both').length, 6)
  for (const section of ['Kimia', 'Ramin', 'both']) {
    const cards = love.readyCardsInSection(section)
    assert.equal(new Set(cards.map((c) => c.mood)).size, cards.length, section + ' moods are unique')
    assert.equal(new Set(cards.map((c) => c.captionFa)).size, cards.length, section + ' texts are unique')
    assert.ok(cards.every((c) => c.owner === section))
  }
  assert.deepEqual(love.readyCardsInSection('Kimia').map((c) => c.labelFa),
    ['سلام', 'دلتنگتم', 'بوس', 'بغل', 'قلبم برای تو', 'خنده‌ات قشنگه', 'صبح بخیر', 'شب بخیر'])
  assert.equal(love.BUILDER_TEXTS.length, 8)
  assert.ok(love.backgroundsFor('Kimia').every((b) => b.owner !== 'Ramin'))
  assert.ok(love.backgroundsFor('Ramin').every((b) => b.owner !== 'Kimia'))
  const made = love.makeCustomLoveCard({ owner: 'both', mood: 'kiss', artId: 'kimia-p3-01-kiss-faithful',
    caption: 'یه بوس از دور', background: 'both-love', author: 'Kimia', now: new Date('2026-12-14T10:00:00Z') })
  assert.equal(love.customCardDef(made).captionFa, 'یه بوس از دور')
  // Custom card + saved text survive the private shared-state merge,
  // and old favorites/history records are preserved alongside.
  const base = { moods: [], dreams: [], memories: [] }
  const a = { ...base, customLoveCards: [made],
    savedCardTexts: [{ id: 't1', text: 'کنارتم', author: 'Kimia', createdAt: '2026-12-14T10:00:00Z' }],
    stickerSends: [{ id: 's1', stickerId: 'kimia-qanun', caption: 'قدیمی', author: 'Kimia', createdAt: '2026-12-13T10:00:00Z' }] }
  const b = { ...base, customLoveCards: [love.makeCustomLoveCard({ owner: 'Ramin', mood: 'hug',
    caption: 'بغلت می‌کنم', background: 'ramin-sky', author: 'Ramin', now: new Date('2026-12-14T11:00:00Z') })] }
  const mergedCards = merge.mergeStates(a, b)
  assert.equal(mergedCards.customLoveCards.length, 2, 'handmade cards merge without loss')
  assert.equal(mergedCards.savedCardTexts.length, 1)
  assert.equal(mergedCards.stickerSends.length, 1, 'old send history preserved')
  const app = readAppSource()
  for (const tab of ['کارت‌ها', 'استیکرها', 'کارت سورپرایز 🎁', 'ساخت کارت تازه ✨']) {
    assert.ok(app.includes(tab), 'clear tab: ' + tab)
  }
  assert.ok(!app.includes('sticker-category-tabs'), 'confusing category tabs removed from main view')
  assert.ok(app.includes('readyCardsInSection(stickerSection)'), 'ready grid is the curated set only')
}

// Only the editable caption is shown under a ready-card sticker: the
// fixed internal title stays in data/aria, never as a second line.
const appSource = readAppSource()
assert.ok(!appSource.includes('<b>{language===\'fa\'?st.labelFa:st.labelEn}</b>'), 'no fixed title under ready sticker')
assert.ok(appSource.includes('className="sticker-tile-caption">{language===\'fa\'?st.captionFa:st.captionEn}</small>'), 'editable caption under ready sticker')
assert.ok(!appSource.includes('home-sticker-card-text'), 'home sticker has one caption only')
// 1.0.323: home shows both partners' latest stickers side by side.
assert.ok(appSource.includes('home-sticker-duo') && appSource.includes("(['Kimia','Ramin'] as const).map"), 'home sticker duo for both partners')
assert.ok(appSource.includes('item.author===author'), 'latest sticker picked per author')
assert.ok(appSource.includes('home-sticker-empty-person'), 'gentle empty panel per partner')
assert.ok(appSource.includes('فرستادن استیکر تازه'), 'send new sticker button stays')
assert.ok(!appSource.includes('<strong>{language===\'fa\'?st.labelFa:st.labelEn}</strong>'), 'preview has no fixed title')
assert.ok(appSource.includes('sticker-composer-preview-caption'), 'preview caption remains')
assert.ok(appSource.includes('favChips.map') && appSource.includes('st.captionFa:st.captionEn}</button>'), 'favorites/recent show editable caption')

console.log('sticker-sync tests passed')

// Surprise card rename: no scratch-gift wording in the UI, and the
// sticker-text editor lives only in Cards, not in the surprise section.
assert.ok(!appSource.includes('هدیه خراش') && !appSource.includes('کارت خراش'), 'scratch-gift name removed from UI')
assert.ok(appSource.includes("tr('کارت سورپرایز 🎁','Surprise card 🎁')"), 'surprise card tab and title')
const surpriseStart = appSource.indexOf('surprise-card-section')
const surpriseSection = appSource.slice(surpriseStart, appSource.indexOf("loveTab==='vault'", surpriseStart))
assert.ok(!surpriseSection.includes('openStickerTextEditor'), 'no sticker-text edit button in surprise card')
assert.ok(!surpriseSection.includes('renderStickerTextEditor'), 'no sticker-text editor in surprise card')
assert.ok(surpriseSection.includes('giftOptionsList') && surpriseSection.includes('gift.captionFa'), 'surprise options and edited caption still shown')
assert.ok(appSource.includes("loveTab==='gift'"), 'internal gift tab id preserved for saved data')
