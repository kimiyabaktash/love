# Us | ما دو نفر

**App version:** `1.0.2.2` (four-part version; see [VERSIONING.md](VERSIONING.md)).

A bilingual Persian/English installable PWA for couples. Each couple uses **one dedicated shared Google account** on both partners' devices and one private Google Drive space.

## Important account model
- Each couple creates or chooses its own dedicated shared Gmail account.
- Both partners sign into that same Google account on their own devices and grant the app Drive access.
- Do not use one universal Gmail account for every couple. If multiple couples share one Google account, they can access the same Drive data.
- The app offers a local profile selector so each device can label entries as Partner 1 or Partner 2. This is not identity verification; anyone with access to the shared Google login can access the shared data.
- Never store the Google password in the app or repository.

## Repository and hosting
- This repository is public to support GitHub Pages on GitHub Free.
- The published app's code and static assets are public; never put couple data, credentials, photos, or personal exports in Git.
- All couple content must stay in IndexedDB on each device and the couple's private shared Google Drive.
- The app's static code may be public; couple data must remain in the couple's Google Drive and never be bundled into the site.

## Current implementation status
- Local-first React + TypeScript + Vite PWA with IndexedDB.
- Google Identity Services token flow waits for the asynchronous Google library before attempting silent session restoration after refresh. Access tokens remain in memory and are reacquired silently using the existing Google session and consent; Google may require sign-in again if the account session or consent expires.
- Both devices must authorize the same dedicated shared Google account.
- Drive sync is currently user-triggered from Settings; automatic background sync, conflict-safe concurrent edits, and a complete feature set are not finished. Memory photos are compressed in the browser and included in the shared data file. Menstrual-cycle records stay in device-local storage and are not sent to the shared Drive.
- The local profile selector is not a secure login or proof of who entered a record.

## Google setup
1. In Google Cloud Console, create a project and enable Google Drive API.
2. Configure OAuth consent screen and create an OAuth 2.0 Client ID of type **Web application**.
3. Add the final Pages origin to Authorized JavaScript origins (for a project site: `https://kimiyabaktash.github.io`).
4. In Google Auth Platform → Audience, if the app is in Testing mode, add the dedicated shared Gmail account as a test user.
5. Open the deployed app → Settings → paste the Web Client ID into **شناسه OAuth گوگل (Client ID)**. The field saves it locally on that device; enter the same ID on the other phone too.
6. Press **اتصال حساب گوگل مشترک** and choose the dedicated shared Gmail account. Repeat on the second device using that same account.
7. Never add a client secret to a browser app. The OAuth client ID is public configuration, not a secret. No GitHub Actions secret or variable is required for the in-app field.

The app requests the narrow `drive.file` scope. Google describes it as allowing access to files created by the app or explicitly opened/shared with the app; it does not grant access to the whole Drive. See [Google Drive scopes](https://developers.google.com/workspace/drive/api/guides/api-specific-auth) and [Google Identity Services token model](https://developers.google.com/identity/oauth2/web/guides/use-token-model).

## Development
```bash
npm install
cp .env.example .env
npm run dev
npm run typecheck
npm run build
```

## Privacy
- Never commit Gmail passwords, OAuth secrets, access tokens, photos, videos, journals, moods, expenses, or real user exports.
- Drive files are private to the shared account unless that account owner explicitly shares them.
- Google Drive's 15 GB free quota is shared with Gmail and Google Photos.
- A shared Gmail account means both partners have equal account-level access; use a strong unique password and two-factor recovery plan agreed by both partners.
- Offline data stays on the device until sync succeeds. Back up important data independently.


### 1.0.2.2
- Silent Google token requests now explicitly use `prompt: none` and the remembered connected email as `login_hint`, suppressing the account chooser when Google can silently authorize the existing session.
- If Google cannot silently authorize (for example, no active Google session or browser restrictions), the app reports the need for a one-time manual reconnect instead of opening the account chooser on every refresh.

### 1.0.2.1
- Fixed refresh-time reconnection by waiting for Google Identity Services to finish loading before attempting silent restoration of the existing Google session and consent.
- Kept access tokens in memory rather than persisting short-lived credentials in browser storage.

### 1.0.2.2
- Changed automatic Google Drive session restoration to use `prompt: none`, preventing the account picker from appearing during silent reconnect.
- Deduplicated overlapping OAuth token requests, including duplicate startup effects.

### 1.0.2.0
- Added a separate period/PMS tracker with manual period start/end dates, adjustable PMS duration per period, saved history, average cycle length, and faint estimated next-period/PMS windows.
- Added independent period/PMS calendar markers, Persian/Gregorian/Umm al-Qura Hijri date display, common solar/Gregorian/Hijri occasions, and a gentle message composer for Ramin.
- Period history is stored only on the current device and is excluded from shared Google Drive sync.

### 1.0.1.9
- Added themed memory albums and multiple photos per memory.
- Added automatic browser-side image resizing and JPEG compression before saving, plus a full-screen photo viewer with previous/next navigation and memory details.

### 1.0.1.8
- Replaced the music placeholder with a text-only shared song journal: title, artist/composer, mood, registration date, shared memory, and optional external URL. No audio upload or playback storage.
- Added song search, mood filtering, pastel lilac/pink/purple cards, and synced song deletion.

### 1.0.1.7
- Added a three-calendar shared calendar (Persian, Gregorian, and Hijri) with date selection, event creation, event lists, and event deletion.
- Calendar events now merge and deletion tombstones sync across both devices.
- Moved the version footer into Settings only and added the credit «قدرت گرفته از ایلیا».
