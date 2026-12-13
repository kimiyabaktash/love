# Us privacy and synchronization architecture

## Current implementation (1.0.305.0): private Apps Script space

The shipped sync does **not** use browser OAuth. Each couple publishes
their own Google Apps Script Web App from their Gmail
(`docs/apps-script/Code.gs`) and enters its URL plus a long secret key
once on each phone. Every request must carry the secret key and a device
id; only the first two devices are accepted. Shared state lives in the
private `us-shared-data.json` file in that Drive, merged by stable id
with explicit tombstones only, and guarded by a revision so concurrent
uploads merge instead of overwriting.

Private face stickers (since 1.0.305.0) travel through the same script
and secret key, never through the public repository or GitHub Pages.
Each optimized transparent image is a separate private Drive file named
by its SHA-256 hash inside `us-private-stickers`, with a small private
manifest (`us-private-stickers-manifest.json`). Sync is incremental by
hash, resumable after interruption, and deletions sync as tombstones.
No public or anyone-with-link permission is ever created. The script
owner must deploy the updated `Code.gs` once (new Web App version, same
URL and key) before sticker sync activates; until then the app shows a
clear waiting state and stickers remain safe on the phone. Real
two-phone sticker sync is not claimed until tested on both devices.

The historical OAuth design below is kept for reference only and is not
the current implementation.

---

# Us privacy and synchronization architecture

## Selected account model: one dedicated shared Gmail per couple
The two partners intentionally use the same dedicated Google account on both devices. This avoids two separate Drive integrations. Each device runs the same app and obtains its own short-lived Google OAuth access token for that same account.

**Do not use one universal Gmail account for all couples.** Each couple must have its own account and Drive data. Otherwise all couples using the same account could access one another's content.

The app's local Partner 1 / Partner 2 selector is only a label for authorship. It is not authentication. A person who can sign into the shared Gmail can access the shared Drive content and can select either local profile. If stronger individual accountability is needed later, add per-device PIN profiles or separate Google identities; neither is currently implemented.

## Google Drive authorization
- Use Google Identity Services browser token model; user initiates consent from a button.
- Request only `https://www.googleapis.com/auth/drive.file`.
- The app creates and updates one `us-shared-data.json` file in the shared account's Drive.
- Both devices must authorize the exact same dedicated Gmail account.
- Access tokens remain in memory and are not written to localStorage, IndexedDB, Git, or logs.
- Never embed a client secret in the PWA. The Web OAuth client ID is public configuration.
- Configure OAuth Authorized JavaScript origins for the deployed website.
- The Drive API scope `drive.file` is limited to files created by the app or explicitly opened/shared with it; it is not full Drive access.

## Local-first and sync
- IndexedDB is the local working copy.
- User-created records are stored locally immediately.
- The Settings screen currently provides a manual Drive sync action.
- The initial sync merges records by stable ID and uploads the merged JSON file.
- This first sync implementation is not a transactional database and does not yet provide robust simultaneous-edit conflict resolution, media file upload, automatic background sync, or guaranteed retries.
- Do not store important photos/videos in this JSON file; media upload needs its own chunked upload and quota handling module.
- Background sync on iOS/Android browsers is best-effort; the app should sync on open/foreground and when the user taps sync.

## Data and privacy
- The source repository may be public after a clean release, but it must never contain user data.
- Drive data remains private to the shared Google account unless explicitly shared by its owner.
- Do not use public or anyone-with-link Drive permissions.
- Shared-account access is shared by definition. Both partners should agree on password recovery and 2-step verification.
- Google Drive's 15 GB quota is shared with Gmail and Google Photos.
- Local profile selection is not a security boundary.

## GitHub Pages
GitHub Free Pages requires a public repository. GitHub Pages sites are publicly accessible, so only static application code and public configuration should be published. The current private repository history includes earlier commits with personal names; do not simply switch this repository to public. Create a separate clean-history public release repository after sanitizing the source, or use a paid GitHub plan that supports Pages from private repositories.

## Current implementation status
The React PWA, local IndexedDB persistence, initial Google OAuth token request, and manual JSON Drive sync are implemented. OAuth Client ID configuration and end-to-end testing with the same Gmail on two devices are still required. Automatic sync, media uploads, robust conflict resolution, per-profile PINs, and full feature modules are unfinished. Never claim the product is production-ready until tested.
