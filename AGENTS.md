# AGENTS.md — Us project rules

## Mandatory rules
1. **Never create a new Git branch unless Kimia explicitly asks for it.** Work on the existing `main` branch.
2. Preserve existing user data and files. Never delete or overwrite user content without explicit approval.
3. Keep the app private to the two intended users. Never make photos, videos, journals, moods, or financial entries public.
4. Never commit passwords, OAuth client secrets, access tokens, refresh tokens, private keys, or personal Google account credentials.
5. Do not claim Google Drive sync, push notifications, or cross-device sync works until it has been implemented and tested on both an Android phone and an iPhone.
6. Keep the app offline-first. Core reading and local entry creation must work without a network connection.
7. Every cloud operation must have retry handling, duplicate protection, and a clear sync status.
8. Do not silently overwrite conflicting edits. Preserve both versions or ask the user to resolve the conflict.
9. Keep Google Drive access least-privilege. Prefer the `drive.file` OAuth scope; never request full Drive access without explicit approval.
10. Keep an export/backup path independent of the cloud provider.

## Product requirements
- Product name: Us | ما دو نفر.
- Two individual app profiles: Kimia and Ramin.
- Persian-first, RTL interface with English text support.
- Palette: pink, lavender, blue, and white; include dark mode later.
- Target devices: Xiaomi/Android and iPhone/iOS.
- Modules: mood check-in/stickers, shared albums and media, memories/timeline, shared playlist links, dreams/goals, important dates, shared expense ledger, notifications, settings and backup.
- Google Drive is the planned shared media store using one dedicated shared Google account. The app must explain that its 15 GB quota is shared with Gmail and Google Photos.

## Engineering
- Use TypeScript and strict typing.
- Keep storage, sync, UI, and feature modules separate.
- Validate user input and handle storage quota errors.
- Use stable IDs and timestamps for every shared record.
- Store dates in ISO 8601 and display them in the user's locale.
- Do not put secrets or private personal data in demo fixtures.
- Run lint/typecheck/build before claiming the project is ready.
- Document unfinished integrations honestly.
