# Us | ما دو نفر

A private, offline-first couples PWA for Kimia and Ramin. Designed for Android (Xiaomi) and iPhone.

## Current stage
This repository contains the initial application scaffold and product/architecture rules. Local-first foundations come first; Google Drive sync is an integration milestone and is not active until OAuth is configured and tested on both devices.

## Stack
- React + TypeScript + Vite
- IndexedDB for offline-first data
- PWA manifest + service worker
- Google Drive API (planned) for shared photos/videos and backup, using OAuth
- No paid server required for the initial local-first version

## Run locally
```bash
npm install
npm run dev
```

## Build
```bash
npm run build
npm run preview
```

## Google Drive integration
1. Create a dedicated Google account for the app.
2. Create an OAuth 2.0 Web application client in Google Cloud Console.
3. Add the deployed origin and local development origin to authorized JavaScript origins.
4. Set `VITE_GOOGLE_CLIENT_ID` in the deployment environment. Never commit OAuth secrets or access tokens.
5. Both users sign in to the same dedicated Google account only after agreeing to share that account for this app.
6. Request the narrow `drive.file` scope; do not request full Drive access.

Google Drive is planned as file storage/sync transport, not a relational database. Offline edits must remain locally available and enter a retry queue. Concurrent edits need version checks and conflict handling.

## Privacy and limitations
- Do not publish the Drive folder or media files publicly.
- Do not store Google passwords or long-lived tokens in source code.
- Browser push notifications on iOS require an installed Home Screen web app and user permission; delivery is not guaranteed while offline.
- A shared Google account's 15 GB quota is shared with Gmail and Google Photos and is not dedicated app storage.
- Local data should remain usable if Google services are unavailable. Provide export/import and backup before enabling cloud sync.

See [AGENTS.md](./AGENTS.md) for mandatory project rules.
