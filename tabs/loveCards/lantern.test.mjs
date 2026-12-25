import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'

// 1.1.0.51 — «کارت عشق ما + فانوس دلتنگی» (Kimiya): merged card flow,
// sealed lantern arrival on home, seen state syncing back to sender.
const root = new URL('../../', import.meta.url)
const read = path => readFileSync(new URL(path, root), 'utf8')
const modules = { poems: { HAFEZ_FALS: [] } }
const Kimia = { define(key, init) { init(modules[key] = {}, id => modules[id]) } }
for (const file of ['tabs/calendar/care-support', 'tabs/mood/mood-unified', 'tabs/mood/mood-options',
  'tabs/home/fal-records', 'tabs/memories/album-covers', 'core/lib/sticker-sheets',
  'core/lib/love-cards', 'core/lib/state-normalize'])
  runInNewContext(read(file + '.js'), { Kimia, URL, crypto })
const cards = modules['lib/love-cards']
const { normalizeState } = modules['lib/state-normalize']

const lantern = (id, author, extra = {}) => ({
  id, author, caption: 'سلام', lantern: true,
  createdAt: '2026-12-22T00:00:00.000Z', ...extra
})

test('sealed only for recipient until opened; sender always sees own card', () => {
  const hidden = lantern('a', 'Kimia', { hidden: true })
  assert.equal(cards.isCardSealed(hidden, 'Ramin'), true)
  assert.equal(cards.isCardSealed(hidden, 'Kimia'), false)
  assert.equal(cards.isCardSeen(hidden), false)
  const open = lantern('b', 'Kimia')
  assert.equal(cards.isCardSealed(open, 'Ramin'), false)
  assert.equal(cards.isCardSeen(open), false)
})

test('opening stamps seen once, only by recipient, idempotent', () => {
  const list = [lantern('a', 'Kimia', { hidden: true })]
  assert.equal(cards.markCardSeen(list, 'a', 'Kimia', '2026-12-22T01:00:00Z'), list)
  const seen = cards.markCardSeen(list, 'a', 'Ramin', '2026-12-22T01:00:00Z')
  assert.equal(seen[0].seenAt, '2026-12-22T01:00:00.000Z'.replace('.000Z', 'Z'))
  assert.equal(seen[0].seenBy, 'Ramin')
  assert.equal(cards.isCardSeen(seen[0]), true)
  assert.equal(cards.isCardSealed(seen[0], 'Ramin'), false)
  assert.equal(cards.markCardSeen(seen, 'a', 'Ramin', '2026-12-22T02:00:00Z'), seen)
})

test('legacy cards migrate visible and never seal shut', () => {
  const out = normalizeState({
    moods: [],
    stickerSends: [
      { id: 'old-gift', stickerId: 'both-video-date', author: 'Kimia', gift: true,
        caption: 'قرار تصویری', createdAt: '2026-12-20T00:00:00Z',
        stickerDef: { id: 'both-video-date', emoji: '📹💗', labelFa: 'قرار تصویری امشب', captionFa: 'امشب قرار تصویری داریم' } },
      { id: 'old-sheet', stickerId: 'sheet:s:1', sheetId: 's', cell: 1, author: 'Ramin',
        caption: 'سلام', createdAt: '2026-12-20T01:00:00Z' },
      { id: 'new', stickerId: 'sheet:s:2', sheetId: 's', cell: 2, author: 'Kimia',
        caption: 'پنهان', lantern: true, hidden: true, gift: true,
        createdAt: '2026-12-22T00:00:00Z',
        stickerDef: { id: 'both-coffee', emoji: '🍵💗', labelFa: 'چای دونفره', captionFa: 'چای بخوریم؟' } },
      { id: 'seen', stickerId: 'sheet:s:3', sheetId: 's', cell: 3, author: 'Ramin',
        caption: 'دیده شد', lantern: true, seenAt: '2026-12-22T02:00:00Z', seenBy: 'Kimia',
        createdAt: '2026-12-22T01:00:00Z' }
    ]
  })
  const byId = Object.fromEntries(out.stickerSends.map(c => [c.id, c]))
  assert.equal(byId['old-gift'].gift, true)
  assert.equal(byId['old-gift'].stickerDef.labelFa, 'قرار تصویری امشب')
  assert.equal(cards.isCardSeen(byId['old-gift']), true)
  assert.equal(cards.isCardSealed(byId['old-gift'], 'Ramin'), false)
  assert.equal(cards.isCardSeen(byId['old-sheet']), true)
  assert.equal(byId.new.lantern, true)
  assert.equal(byId.new.hidden, true)
  assert.equal(byId.new.stickerDef.labelFa, 'چای دونفره')
  assert.equal(cards.isCardSealed(byId.new, 'Ramin'), true)
  assert.equal(byId.seen.seenBy, 'Kimia')
  assert.equal(cards.isCardSeen(byId.seen), true)
})

test('home picks unread incoming and latest outgoing lantern', () => {
  const list = [
    lantern('old-out', 'Kimia', { createdAt: '2026-12-21T00:00:00Z', seenAt: '2026-12-21T01:00:00Z' }),
    lantern('new-out', 'Kimia', { createdAt: '2026-12-22T00:00:00Z' }),
    lantern('in-1', 'Ramin', { createdAt: '2026-12-22T01:00:00Z', hidden: true }),
    lantern('in-2', 'Ramin', { createdAt: '2026-12-22T02:00:00Z' }),
    { id: 'legacy', author: 'Ramin', caption: 'قدیمی', createdAt: '2026-12-22T03:00:00Z' }
  ]
  assert.equal(cards.unreadIncoming(list, 'Kimia').map(c => c.id).join(','), 'in-2,in-1')
  assert.equal(cards.latestOutgoing(list, 'Kimia').id, 'new-out')
  assert.equal(cards.latestIncoming(list, 'Kimia').id, 'in-2')
})

test('lantern artwork is two small WebP data URIs in home+love chunks', () => {
  const source = read('core/components/lantern-assets.js')
  let total = 0
  for (const name of ['LANTERN_CLOSED', 'LANTERN_LIT']) {
    const match = source.match(new RegExp(`exports\\.${name} = 'data:image/webp;base64,([A-Za-z0-9+/=]+)'`))
    assert.ok(match, name + ' is a WebP data URI')
    const bytes = Buffer.from(match[1], 'base64')
    assert.equal(bytes.subarray(0, 4).toString(), 'RIFF', name + ' decodes to WebP')
    total += bytes.length
  }
  assert.ok(total < 200_000, 'artwork stays under 200 KB, got ' + total)
  const runtime = read('core/build/tab-scripts.mjs')
  assert.equal(runtime.split('lantern-assets.js').length - 1, 2)
  assert.equal(runtime.split('LanternCard.js').length - 1, 2)
})

test('cards and surprise merged into «کارت عشق ما», album subtab stays', () => {
  const screen = read('tabs/loveCards/loveCards.js')
  assert.ok(screen.includes('کارت عشق ما'))
  assert.ok(screen.includes('سورپرایز پنهان باشد؟'))
  assert.ok(screen.includes('فرستادن فانوس برای'))
  assert.ok(screen.includes('استیکرها'), 'sticker album subtab stays')
  assert.ok(!screen.includes('کارت سورپرایز'), 'separate surprise section gone')
  const home = read('tabs/home/home.js')
  assert.ok(home.includes('LanternCard'), 'home shows the lantern')
  assert.ok(home.includes('openedLanternId'), 'just-opened lantern stays lit on home with its message')
  assert.ok(!home.includes('home-sticker-card'), 'home sticker duo removed by Kimia')
  const activity = read('tabs/activity/model.js')
  assert.ok(activity.includes('فانوس دلتنگی پنهان'), 'activity feed seals hidden cards')
})

// 1.1.0.54 — no gift emoji icons, romantic ready-made texts, old
// saved cards cleaned on display, creation separate from the list,
// one lantern card on home.
test('gift options carry no emoji and no imperative ready-made text', () => {
  assert.equal(cards.GIFT_DEFAULTS.length, 16)
  for (const option of cards.GIFT_DEFAULTS) {
    assert.ok(!('emoji' in option), option.id + ' has no emoji field')
    assert.equal(cards.stripGiftIcons(option.captionFa), option.captionFa, option.id)
    assert.equal(cards.stripGiftIcons(option.labelFa), option.labelFa, option.id)
    assert.ok(!option.captionFa.includes('آماده شو'), option.id)
  }
  const videoDate = cards.GIFT_DEFAULTS.find(o => o.id === 'both-video-date')
  assert.ok(videoDate.captionFa.includes('نزدیک‌ترین آغوشِ دور از هم'))
})

test('old saved gift cards show romantic text without heart/camera icons', () => {
  const old = { id: 'both-video-date', emoji: '📹💗', labelFa: 'قرار تصویری امشب',
    captionFa: 'امشب قرار تصویری داریم؛ مثل یک قرار واقعی آماده شو 📹💗' }
  const text = cards.giftOptionText(old, 'fa')
  assert.equal(text.label, 'قرار تصویری امشب')
  assert.ok(text.caption.includes('دلم می‌خواهد صدایت را بشنوم'))
  assert.ok(!text.caption.includes('آماده شو'))
  assert.equal(cards.stripGiftIcons(text.caption), text.caption)
  // Free user text is kept, only attached gift icons are removed.
  assert.equal(cards.cleanCardCaption({ caption: 'دوستت دارم، همین امشب 💗📹' }, 'fa'), 'دوستت دارم، همین امشب')
  assert.equal(cards.giftOptionText({ id: 'custom', labelFa: 'هدیه من 🎁', captionFa: 'متن خودم 💗' }, 'fa').caption, 'متن خودم')
})

test('two subtabs like the calendar, cards default, create form apart, one home card', () => {
  const screen = read('tabs/loveCards/loveCards.js')
  assert.ok(screen.includes('ساختن هدیه تازه'))
  assert.ok(screen.includes('کارت عشق ما'))
  assert.ok(screen.includes('فانوس‌های ما'))
  assert.ok(screen.includes('love-subtabs'), 'side-by-side subtab bar')
  assert.ok(screen.includes("setLoveTab('cards')"), 'cards subtab')
  assert.ok(screen.includes("setLoveTab('create')"), 'create subtab where stickers sat')
  assert.ok(screen.includes("loveTab === 'create' ? 'create' : 'cards'"),
    'cards is the default subtab')
  assert.ok(!screen.includes('love-create-toggle'), 'no create button in two places')
  assert.ok(!screen.includes('بستن فرم ساخت هدیه'), 'no close-form button; subtabs switch')
  assert.ok(screen.includes('love-lantern-list-section'))
  assert.ok(!screen.includes('st.emoji'), 'gift chips show no emoji')
  const model = read('tabs/loveCards/model.js')
  assert.ok(!model.includes('createOpen'), 'form lives in its subtab, not behind a toggle')
  assert.ok(model.includes("setLoveTab('cards')"), 'sending returns to the cards subtab')
  const home = read('tabs/home/home.js')
  assert.ok(home.includes('homeLanternCard'), 'home picks a single lantern')
  assert.ok(home.includes('home-lantern-empty-card'), 'gentle empty home card')
  assert.ok(home.includes("setSection('love')"), 'home card tap goes to gifts')
  assert.ok(!home.includes('latestOutgoing'), 'no second outgoing duplicate card')
  const list = [
    lantern('seen-in', 'Ramin', { createdAt: '2026-12-22T03:00:00Z', seenAt: '2026-12-22T04:00:00Z' }),
    lantern('mine', 'Kimia', { createdAt: '2026-12-22T02:00:00Z' })
  ]
  assert.equal(cards.homeLanternCard(list, 'Kimia', null).id, 'seen-in', 'latest card shows even when seen')
  assert.equal(cards.homeLanternCard([], 'Kimia', null), null)
})

// 1.1.0.60 — Kimiya: «متن و تاریخ و ساعت رو درست کن از کادر خارج شده».
test('sender and date render inside the lantern frame, mood meta wraps tidily', () => {
  const card = read('core/components/LanternCard.js')
  assert.ok(card.includes('lantern-card-meta'), 'meta element inside LanternCard body')
  assert.ok(card.includes('meta &&'), 'meta renders in sealed, opened and lit states')
  const home = read('tabs/home/home.js')
  assert.ok(home.includes('meta: nameOf(card.author)'), 'home passes sender + time into the card')
  assert.ok(!home.includes('home-lantern-meta'), 'no meta sibling outside the frame')
  const homeCss = read('tabs/home/home-sticker.css')
  assert.ok(!homeCss.includes('margin:-'), 'no negative margins pulling text out of the frame')
  assert.ok(home.includes('home-mood-meta-line'), 'latest time and count on tidy lines')
  assert.ok(home.includes("card.count.toLocaleString('fa-IR')"), 'count in Persian digits')
})
