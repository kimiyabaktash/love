# Rebuild spec — Infinite Love | عشق بی‌نهایت

Starting point for a clean rebuild. The old code (branch `no-spaghetti`, app version 1.1.0.147) costs more to maintain than to rewrite. This branch has no history. It holds only:

- `REBUILD.md`: this functional summary
- `screenshots/`: every tab on mobile (390 px, @2x) and desktop (1440 px), with empty demo data
- `public/`: static files copied as-is (watercolor headers, weather scenes, envelopes, sticker sheets, album covers, fonts, icons, manifest, privacy page)

The full list of the owner's design wishes is in `docs/KIMIA_RULES_AND_WISHES.md` on the old branch. Read it before designing anything.

## 1. Product

- A private PWA for two people (one couple). Persian-first RTL, with English supported. Installable on Android and iPhone. Works offline first.
- Two partners (woman = pink/magenta, man = sky blue). The names and genders are set once at onboarding and then locked.
- Each partner uses their own device. Data is shared between the two devices only.

## 2. Core logic (cross-cutting)

| Area | Behaviour |
|---|---|
| Onboarding / access | You pick a sign-in method: new offline space, new space with Google, second device via Google, replace a device with the recovery key, migrate from an older version in the same browser, or restore an encrypted backup. A 64-hex recovery key is shown and must be typed back. After that comes a two-step pair registration (choose your gender, enter both names, confirm, permanent lock). |
| Local storage | Encrypted local store (IndexedDB plus a WebCrypto key from the recovery key). No passwords. Tokens stay in memory only. |
| Sync | Optional Google Drive through a per-couple Apps Script Web App (URL plus secret, max 2 device IDs) or the `drive.file` scope. One `us-shared-data.json` holds the data. Records merge by stable ID. Deletes are tombstones. A revision guard means concurrent uploads merge instead of overwriting. Private face stickers are stored as separate hash-named Drive files plus a manifest. Sync is incremental and resumable. There is a header status chip ("not connected" / "upload"). |
| Records | Every record has an id, author, createdAt/updatedAt (UTC), a version and a deleted flag. Calendar dates are stored separately from the timezone. |
| Backup | Independent encrypted export/import with preview and rollback. |
| Activity feed | Every create or edit by the partner becomes an activity item, read or unread per profile, with a header bell badge. |
| Presence | The partner's last time in the app and an online indicator. |
| Dates | Dual calendar (Shamsi/Gregorian, plus Hijri lunar on display). The woman defaults to Shamsi and the man to Gregorian. Switch: «شمسی / میلادی». |
| Cities | Two home cities (default Isfahan and Regina), used for time, weather, prayer times and the map. |
| Media | Photos and videos are resized, validated, quota-checked and stored as separate media records. |
| App shell | Header (logo, name, notifications, sync, profile chip), a section nav, a watercolor header per tab, a theme color per section, and hash routing (`#home`, `#sky`, …). |
| Updates | A service worker caches static assets. "Check for update" in Settings. |

## 3. Tabs (route id → name)

1. **home: خانه‌ی عشق**: today's Hafez fal (the same for both partners, with no repeats on nearby days, an interpretation and past fals), both partners' latest stickers side by side with their sentence underneath, a compact mood card (latest feelings of both, energy, needs), sealed lantern cards from the partner, the last letter, an activity preview and shortcuts to every section.
2. **sky: آسمان عشق**: sub-sections: clock and weather for both cities (watercolor scenes by real weather and day/night, from open-meteo), time difference and a converter, prayer times (method selectable), a map and compass (Iran to Canada, two hearts, a "longing compass"), moon phase and stars, sunrise/sunset and seasons.
3. **mood: حال دل ما**: a check-in with multiple feelings at once (the score is their average), energy level, energy sources and needs, all as "stations". Editable feeling options. One list ordered by score. Weekly shared mood and best day. Mood stickers or meteors. Links to cycle care.
4. **memories: خاطرات ما**: memories (title, note, date/time, heart score, photos/videos, optional album) and albums in one unified grid with a three-dot edit/delete menu. Deleting an album returns its memories to "all". Covers come from one "album cover" gallery. Album sets, photo frames (seasonal, golomorgh, polaroid, cinematic, minimal), three album endings and a photo-size setting. Search.
5. **fun: بازی و سرگرمی**: get to know each other (preset and custom quiz questions, answers per partner, compare: match or different), reconcile and talk (disputes: topic, status pending/talking/resolved, turn-taking), and a wheel of fortune with editable items.
6. **dreams: رؤیاهای ما**: a list of dreams and goals with add, edit (title and date), delete, and "we lived it" to mark one done.
7. **love: هدیه‌های عاشقانه**: love cards. Pick a sticker from a sticker set (the woman's cards are pink with her sticker only, the man's blue with his), one sentence, optionally a hidden surprise and a date/gift option (editable gift options). The card reaches the partner as a sealed watercolor lantern. Opening it sets seenAt. Our lanterns history.
8. **music: کتابخانه‌ی عشق**: music (title, artist, mood, shared memory, lyrics, date, link). In-app playback, one track at a time, and the wave bar is a seekable progress bar. Search covers lyrics. A mood filter. Also films, series and books (ticket-style cards: seen or read together, "watch again?").
9. **dates: تقویم ما**: a month grid with three calendars. Shared events and special days. Period and PMS: cycle stats, predictions, ovulation window, correcting the actual start date, care log, care ideas and support messages, and a "کنارتم" card for the partner. Three separate sharing permissions (status / daily / history), off by default. Work and meetings: recurring events with per-week exceptions. Daily tasks.
10. **money: حساب مشترک ما**: shared expenses (title, amount, currency defaulting to CAD, date, note, payer) and a balance. Shared budgets: "سبد ما" shopping list, piggy bank deposit/withdraw, goals (future home, adventure), FHSA deposits and goal, tithe (عشریه) tracking, and monthly history.
11. **shared: نامه و دلنوشته**: letters with envelope and paper designs (39 envelope models, sheet models), photo and voice attachments, a written time, and a future open date/time (time capsule, locked until then). Mailboxes: future, longing, "my letters / partner's letters" filters with correct counts. Hafez fal archive. Trips (سفرهای ما) and a link to the shared account.
12. **activity: تازه‌های ما**: a feed grouped by today, yesterday and earlier. Unread markers per profile. Opening an item jumps to its source. Last presence of both partners.
13. **settings: تنظیمات**: profile and language, appearance and notifications, sticker sets (add sheets, per-partner sets, edit the options for feelings, gifts and so on), sync and account (Google sign-in, upload/sync, end the session), update app, current version, sign out of this device, backup.

## 4. Rebuild rules worth keeping

- Plain HTML, CSS and JS. Small modules. One folder per tab (view, logic, data contract, scoped CSS). No global shared state file.
- Images are real files in `public/assets`, never base64 in the code.
- Never commit real personal data. Keep the repository private.
- A four-part app version `MAJOR.MINOR.PATCH.BUILD`.
