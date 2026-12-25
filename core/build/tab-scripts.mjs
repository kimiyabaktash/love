// Classic scripts behind each lazy tab, in load order. The bundle step joins
// each list into core/bundle/tab-<name>.js; home ships inside the main bundle.
export const chunks = {
  "calendar": [
    "tabs/calendar/model.js",
    "tabs/calendar/calendar.js",
    "tabs/calendar/work-recurrence.js",
    "tabs/calendar/ovulation.js"
  ],
  "dreams": [
    "tabs/dreams/model.js",
    "tabs/dreams/dreams.js"
  ],
  "letters": [
    "tabs/letters/envelope-assets.js",
    "tabs/letters/envelope-models.js",
    "tabs/letters/letter-sheet-ornaments.js",
    "tabs/letters/letters-filter.js",
    "tabs/letters/mailbox-assets.js",
    "tabs/letters/model.js",
    "tabs/letters/together.js",
    "tabs/letters/letters.js",
    "tabs/letters/paper3.js",
    "tabs/letters/sheet-models.js",
    "tabs/letters/paper2.js"
  ],
  "fun": [
    "tabs/fun/model.js",
    "tabs/fun/fun.js"
  ],
  "loveCards": [
    "core/components/lantern-assets.js",
    "core/components/LanternCard.js",
    "tabs/loveCards/model.js",
    "tabs/loveCards/loveCards.js"
  ],
  "memories": [
    "tabs/memories/model.js",
    "tabs/memories/memories.js"
  ],
  "money": [
    "tabs/money/model.js",
    "tabs/money/money.js"
  ],
  "mood": [
    "tabs/mood/model.js",
    "tabs/mood/mood.js"
  ],
  "music": [
    "tabs/music/model.js",
    "tabs/music/music-lyrics.js",
    "tabs/music/music.js"
  ],
  "settings": [
    "tabs/settings/model.js",
    "tabs/settings/sticker-settings.js",
    "tabs/settings/settings.js"
  ],
  "home": [
    "core/components/lantern-assets.js",
    "core/components/LanternCard.js",
    "tabs/home/model.js",
    "tabs/home/home-letter.js",
    "tabs/home/home.js"
  ]
}
