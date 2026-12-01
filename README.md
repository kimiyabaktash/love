# Us | ما دو نفر

A Persian-first installable PWA for couples. Each couple uses **one dedicated shared Google account** on both partners' devices and one private Google Drive space.

## Important account model
- Each couple creates or chooses its own dedicated shared Gmail account.
- Both partners sign into that same Google account on their own devices and grant the app Drive access.
- Do not use one universal Gmail account for every couple. If multiple couples share one Google account, they can access the same Drive data.
- The app offers a local profile selector so each device can label entries as Partner 1 or Partner 2. This is not identity verification; anyone with access to the shared Google login can access the shared data.
- Never store the Google password in the app or repository.

## Repository and hosting
- This source repository is currently **private**.
- GitHub Pages on GitHub Free requires a public repository. The published website is public even when the source repository is private on eligible paid plans.
- Do not change this repository's visibility until its full commit history has been audited and scrubbed; earlier commits contained personal names and must not become public.
- A clean public release repository with no personal history is the safer Pages path. Keep all user data out of Git.
- The app's static code may be public; couple data must remain in the couple's Google Drive and never be bundled into the site.

## Current implementation status
- Local-first React + TypeScript + Vite PWA with IndexedDB.
- Google Identity Services token flow and Google Drive file sync have an initial implementation.
- Both devices must authorize the same dedicated shared Google account.
- Drive sync is currently user-triggered from Settings; automatic background sync, media uploads, conflict-safe concurrent edits, and a complete feature set are not finished.
- The local profile selector is not a secure login or proof of who entered a record.

## Google setup
1. In Google Cloud Console, create a project and enable Google Drive API.
2. Configure OAuth consent screen and create an OAuth 2.0 Client ID of type **Web application**.
3. Add the final Pages origin to Authorized JavaScript origins (for a project site: `https://kimiyabaktash.github.io`).
4. Put the Web Client ID in local `.env` as `VITE_GOOGLE_CLIENT_ID=...` for development.
5. In GitHub repository Settings → Secrets and variables → Actions → Variables, add `VITE_GOOGLE_CLIENT_ID` with the same public Web Client ID for deployment.
6. After publishing from a clean public release repository, add the Actions variable `ENABLE_PAGES` with value `true` and set Settings → Pages → Build and deployment → Source to `GitHub Actions`.
7. Never add a client secret to a browser app. The OAuth client ID is public configuration, not a secret.
8. Both devices authorize the same couple Gmail account when connecting Drive.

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
