# AGENTS.md — Us project rules

## Mandatory rules
1. Never create a new Git branch unless Kimia explicitly asks for it; work on the existing `main` branch.
2. Preserve existing user data and files. Never delete or overwrite user content without explicit approval.
3. Keep this source repository private until a clean public release has been prepared. Earlier history contained personal names; do not expose that history.
4. Never commit personal information, photos, videos, memories, financial data, Gmail passwords, OAuth client secrets, access tokens, refresh tokens, private keys, or real user exports.
5. The app is publicly installable, but each couple must use its own dedicated shared Gmail account. Never use one universal Gmail for all couples.
6. Both partners intentionally sign in with the same dedicated couple Gmail on their own devices. Never store the Gmail password in the app or repository.
7. Never claim that a profile selector is authentication. Partner 1 / Partner 2 labels are local authorship labels only.
8. Never create public or anyone-with-link Drive permissions for couple content.
9. Use only the narrow Google Drive `drive.file` scope unless a broader scope is explicitly approved and justified.
10. Do not claim Google OAuth or Drive sync works until tested with the same dedicated Gmail on Android and iPhone.
11. Keep the app offline-first. Core reading and entry creation must work without a network connection.
12. Do not silently overwrite concurrent edits. Preserve both versions or ask users to resolve the conflict.
13. Never store OAuth tokens in Git or plaintext persistent browser storage. Keep access tokens in memory.
14. Keep an independent export/backup path.
15. GitHub Pages on GitHub Free requires a public repository. Do not switch this repo to public because its history contains personal names. Prepare a clean public release repository or use an eligible paid plan.
16. Do not claim the app is production-ready while media uploads, robust conflict resolution, security review, and cross-device testing are unfinished.

## Product requirements
- Product name: Us | ما دو نفر.
- Persian-first RTL interface with English text support.
- Pink, lavender, blue, and white palette.
- Android/iPhone installable PWA.
- One dedicated shared Gmail and one Google Drive per couple.
- Local profiles for two partners (labels, not secure identity).
- Modules: mood check-in/stickers, photo/video albums, memories/timeline, shared playlist links, dreams/goals, important dates, shared expense ledger, notifications, settings and backup.

## Engineering
- Use TypeScript and strict typing.
- Keep UI, local storage, Google authorization, and cloud sync modules separate.
- Validate all user input and media uploads; handle storage quota errors.
- Use stable IDs and timestamps for every shared record.
- Store dates in ISO 8601 and display them in the user's locale.
- Do not put real personal data in demo fixtures.
- Run typecheck and build before claiming the project is ready.
- Document unfinished integrations honestly.

## Versioning (mandatory)
- The application release version must always use exactly four numeric components: `MAJOR.MINOR.PATCH.BUILD` (for example, `1.0.1.0`). Never use a three-part or two-part app version.
- For every release, update the canonical `APP_VERSION` in `src/version.ts`, `appVersion` in `package.json`, the version in `README.md`, and `VERSIONING.md` release history together.
- Keep `package.json`'s standard npm `version` field valid SemVer with three components (for example, `1.0.1`); npm does not accept the four-part app version there. The four-part app version is authoritative for the product.
- Increment only the component appropriate to the change and reset all components to its right to zero. Keep all four components numeric.
