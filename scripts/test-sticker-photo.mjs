// Photo-like sticker sending + local library + slimming decisions.
// No library sync: a sent sticker's image travels with that send,
// keyed by hash, uploaded/downloaded exactly once. No image ever
// touches the repository.
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, readdirSync, existsSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import assert from 'node:assert'

const out = mkdtempSync(join(tmpdir(), 'sticker-photo-test-'))
execFileSync(join(process.cwd(), 'node_modules/.bin/tsc'),
  ['src/sticker-photo.ts', 'src/sticker-text.ts', 'src/sticker-card-art.ts', 'src/sync-merge.ts', 'src/love-cards.ts', 'src/state-normalize.ts',
   '--module', 'esnext', '--moduleResolution', 'bundler', '--target', 'es2022', '--outDir', out],
  { stdio: 'inherit' })
const photo = await import(join(out, 'sticker-photo.js'))
const text = await import(join(out, 'sticker-text.js'))
const art = await import(join(out, 'sticker-card-art.js'))
const merge = await import(join(out, 'sync-merge.js'))
const love = await import(join(out, 'love-cards.js'))
const normalize = await import(join(out, 'state-normalize.js'))

const hash = (n) => String(n).padStart(64, '0').replace(/0/g, 'a').slice(0, 63) + n.toString(16)
const blob = (label) => new Blob([label], { type: 'image/webp' })

// 1) Slimming targets + migration decision.
{
  assert.equal(photo.STICKER_MAX_EDGE, 512)
  assert.equal(photo.STICKER_TARGET_BYTES, 90 * 1024)
  assert.equal(photo.STICKER_WEBP_QUALITY, 0.78)
  assert.equal(photo.nextStickerQuality(0.78, 200 * 1024), 0.68)
  assert.equal(photo.nextStickerQuality(0.68, 50 * 1024), null, 'fits target: stop')
  assert.equal(photo.nextStickerQuality(0.48, 200 * 1024), null, 'ladder exhausted')
  assert.equal(photo.stickerNeedsSlim({ slimVersion: photo.STICKER_SLIM_VERSION }), false)
  assert.equal(photo.stickerNeedsSlim({ slimVersion: photo.STICKER_SLIM_VERSION, hasOriginal: true }), true,
    'originals are dropped by migration')
  assert.equal(photo.stickerNeedsSlim({ slimVersion: photo.STICKER_SLIM_VERSION, hasVersions: true }), true)
  assert.equal(photo.stickerNeedsSlim({}), true, 'legacy record migrates')
  assert.equal(photo.isStickerHash(hash(3)), true)
  assert.equal(photo.isStickerHash('not-a-hash'), false)
}

// 2) Upload exactly once per hash; known/present hashes never re-upload.
{
  const drive = { blobs: new Map(), puts: 0, has: 0 }
  const transport = {
    hasBlob: async (h) => { drive.has++; return drive.blobs.has(h) },
    putBlob: async (h, mime, b) => { drive.puts++; drive.blobs.set(h, b) },
    getBlob: async (h) => drive.blobs.get(h),
  }
  const h = hash(7)
  await photo.ensureStickerImageUploaded({ hash: h, mime: 'image/webp', blob: blob('x'), knownUploaded: false, transport })
  assert.equal(drive.puts, 1)
  // Same sticker sent again: present in Drive, no second upload.
  await photo.ensureStickerImageUploaded({ hash: h, mime: 'image/webp', blob: blob('x'), knownUploaded: false, transport })
  assert.equal(drive.puts, 1, 'resend reuses the same hash')
  // Known-uploaded short-circuits even the existence check.
  const hasBefore = drive.has
  await photo.ensureStickerImageUploaded({ hash: h, mime: 'image/webp', blob: blob('x'), knownUploaded: true, transport })
  assert.equal(drive.has, hasBefore)
}

// 3) Fetch order: latest per person first, deduped, cached skipped.
{
  const sends = [
    { id: '1', author: 'Kimia', createdAt: '2026-12-17T10:00:00Z', imageHash: hash(1) },
    { id: '2', author: 'Ramin', createdAt: '2026-12-17T11:00:00Z', imageHash: hash(2) },
    { id: '3', author: 'Kimia', createdAt: '2026-12-17T12:00:00Z', imageHash: hash(1) },
    { id: '4', author: 'Ramin', createdAt: '2026-12-16T09:00:00Z' },
    { id: '5', author: 'Kimia', createdAt: '2026-12-15T09:00:00Z', imageHash: hash(5) },
  ]
  assert.deepEqual(photo.stickerImageFetchOrder(sends, new Set()), [hash(1), hash(2)],
    'latest Kimia + latest Ramin, same hash once')
  assert.deepEqual(photo.stickerImageFetchOrder(sends, new Set([hash(1)])), [hash(2)],
    'cached image is not downloaded again')
  assert.deepEqual(photo.missingStickerImageHashes(sends, new Set([hash(2)])), [hash(1), hash(5)])
}

// 4) Send record shape survives normalization; junk hashes are dropped,
//    and no base64 image ever rides inside shared state.
{
  const state = normalize.normalizeState({
    moods: [], dreams: [], memories: [],
    stickerSends: [
      { id: 's1', stickerId: 'kimia-salam', caption: 'سلام', author: 'Kimia', createdAt: '2026-12-17T10:00:00Z',
        imageHash: hash(9), imageMime: 'image/webp', imageSize: 54321,
        stickerDef: { id: 'kimia-salam', owner: 'Kimia', category: 'greeting', emoji: '👋', labelFa: 'سلام', labelEn: 'Hi', captionFa: 'سلام', captionEn: 'Hi' } },
      { id: 's2', stickerId: 'old', caption: 'قدیمی', author: 'Ramin', createdAt: '2026-12-10T10:00:00Z', imageHash: 'data:image/png;base64,AAAA' },
    ],
  })
  assert.equal(state.stickerSends[0].imageHash, hash(9))
  assert.equal(state.stickerSends[0].imageSize, 54321)
  assert.equal(state.stickerSends[0].stickerDef.labelFa, 'سلام')
  assert.equal(state.stickerSends[1].imageHash, undefined, 'legacy send without a real hash stays emoji/placeholder')
  assert.ok(!JSON.stringify(state.stickerSends).includes('base64'))
}

// 5) Library sync is gone from the app: no manifest round, no sync UI.
{
  assert.equal(existsSync('src/sticker-sync.ts'), false)
  const app = readFileSync('src/App.tsx', 'utf8')
  for (const gone of ['syncStickerLibrary', 'renderStickerSyncBadge', 'renderStickerSyncStatus',
    'همگام‌سازی استیکر', 'در انتظار همگام‌سازی', 'stickerManifest']) {
    assert.ok(!app.includes(gone), `no leftover library-sync UI/code: ${gone}`)
  }
  const drive = readFileSync('src/google-drive.ts', 'utf8')
  assert.ok(!drive.includes('stickerManifestPull') && !drive.includes('stickerManifestPush'),
    'transport is blob-by-hash only')
  assert.ok(app.includes('در حال فرستادن عکس استیکر'), 'honest pending-photo state')
  assert.ok(app.includes('imageHash'), 'sends carry the image hash')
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
  const app = readFileSync('src/App.tsx', 'utf8')
  assert.ok(!/kimia-p\d-\d\d-|ramin-p\d-\d\d-/.test(app), 'no artwork ids hard-coded in App')
  const script = readFileSync('docs/apps-script/Code.gs', 'utf8')
  for (const needle of ['stickerBlobHas', 'stickerBlobPut', 'stickerBlobGet', 'us-private-stickers', 'device_limit']) {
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
  const app = readFileSync('src/App.tsx', 'utf8')
  for (const tab of ['کارت‌ها', 'استیکرها', 'کارت سورپرایز 🎁', 'ساخت کارت تازه ✨']) {
    assert.ok(app.includes(tab), 'clear tab: ' + tab)
  }
  assert.ok(!app.includes('sticker-category-tabs'), 'confusing category tabs removed from main view')
  assert.ok(app.includes('readyCardsInSection(stickerSection)'), 'ready grid is the curated set only')
}

// Only the editable caption is shown under a ready-card sticker: the
// fixed internal title stays in data/aria, never as a second line.
const appSource = readFileSync('src/App.tsx', 'utf8')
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

console.log('sticker-photo tests passed')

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
