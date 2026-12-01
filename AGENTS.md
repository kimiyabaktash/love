# AGENTS.md — Us project rules

## Mandatory rules
1. **Never create a new Git branch unless Kimia explicitly asks for it.** Work on the existing `main` branch.
2. Preserve existing user data and files. Never delete or overwrite user content without explicit approval.
3. This repository must remain private unless Kimia explicitly authorizes a visibility change.
4. Never commit personal information, photos, videos, memories, financial data, Google credentials, OAuth client secrets, access tokens, refresh tokens, private keys, or real user exports.
5. The app may be publicly installable, but every couple's content must remain private to exactly two explicitly paired Google accounts.
6. Each partner authenticates with their own Google account. Never ask users to share a Gmail password or use one shared login.
7. Enforce the two-member limit in app authorization and Drive permissions. Reject unpaired accounts and third members.
8. Never create public or anyone-with-link Drive permissions for user content.
9. Do not claim Google sign-in, invitations, Drive sync, notifications, or cross-device sync works until implemented and tested with two separate accounts on Android and iPhone.
10. Keep the app offline-first. Core reading and entry creation must work without a network connection.
11. Every cloud operation needs retry handling, duplicate protection, explicit sync status, and conflict handling.
12. Do not silently overwrite concurrent edits. Preserve both versions or ask users to resolve the conflict.
13. Request least-privilege Google OAuth scopes. Prefer `drive.file` with Google Picker; never request full Drive access without explicit approval.
14. Never store OAuth secrets or tokens in source code or plaintext local storage.
15. Keep an export/backup path independent of the cloud provider.
16. Do not use GitHub Pages as the production host for this private-data collaboration app. The repository is private; production hosting must be separately evaluated for privacy, terms, availability, and regional access.

## Product requirements
- Product name: Us | ما دو نفر.
- Publicly installable app; independent private space for each couple.
- Exactly two active members per couple space.
- Each partner uses their own Google account; one invites the other by exact Google email.
- Creator-owned private Google Drive folder shared only with the accepted partner.
- Persian-first, RTL interface with English text support.
- Palette: pink, lavender, blue, and white.
- Target devices: Xiaomi/Android and iPhone/iOS.
- Modules: mood check-in/stickers, shared photo/video albums, memories/timeline, shared playlist links, dreams/goals, important dates, shared expense ledger, notifications, settings and backup.

## Engineering
- Use TypeScript and strict typing.
- Keep authentication, membership, storage, sync, UI, and feature modules separate.
- Validate all user input and media uploads; handle storage quota errors.
- Use stable IDs and timestamps for every shared record.
- Store dates in ISO 8601 and display them in the user's locale.
- Do not put real personal data in demo fixtures.
- Run typecheck and build before claiming the project is ready.
- Document unfinished integrations honestly.
