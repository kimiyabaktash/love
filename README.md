# Us | ما دو نفر

A Persian-first, installable couples PWA. Anyone may install the app; each couple gets a separate private space accessible only to its two invited Google accounts.

## Repository and hosting
- This repository is intentionally **private**.
- Do not publish personal information, user data, sample memories, photos, videos, credentials, or tokens in Git.
- GitHub Pages is not the production host. The app is a private-data collaboration product; choose a separate static host and verify its terms, regional availability, and privacy controls before launch.
- The public app bundle contains only application code and public configuration (for example, an OAuth client ID). It must never contain user records or secrets.

## Current implementation status
The current UI is an early local-only prototype. IndexedDB saves data on the current device. Google sign-in, couple invitations, shared cloud storage, and cross-device sync are **not implemented yet**. The profile selector is only a prototype convenience, not authentication or access control.

## Product architecture
- React + TypeScript + Vite PWA
- IndexedDB for offline-first local data
- Google OAuth sign-in: each partner signs in with their own Google account
- Couple spaces: one creator invites exactly one partner by Google email; the invitation must be accepted by that account
- Google Drive API: the creator's Drive owns a private app folder; the invited partner receives editor access to that folder. Media and shared data remain in that folder and are not public.
- Local sync queue with retry, duplicate prevention, version checks, and conflict preservation
- No shared Gmail password. Never ask partners to give the app their Google password.

## Data access model
1. A user signs in with Google and creates a couple space.
2. They invite one partner email. The invite is bound to that exact Google account.
3. The partner signs in with their own Google account and accepts the invitation.
4. The space has exactly two active members. Reject a third member and all access from non-members.
5. The owner creates a private Drive folder and shares it only with the invited partner. No public or link-wide permissions.
6. The app checks membership before showing or changing shared data. Drive permissions are an additional enforcement layer, not a substitute for app membership checks.
7. If a partner leaves, revoke their folder permission and remove their membership. Explain that downloaded/exported copies cannot be remotely erased.

## Google Drive authorization
- Request the narrow `drive.file` scope and use Google Picker for files/folders the user chooses. Do not request full Drive access.
- Configure the OAuth consent screen and authorized origins in Google Cloud Console.
- Never embed OAuth client secrets in the browser app. A public OAuth client ID is not a secret.
- Do not store Google passwords or access/refresh tokens in Git or plaintext local storage.
- Google OAuth consent/app verification requirements must be completed before public distribution. See Google's [Drive scope guidance](https://developers.google.com/workspace/drive/api/guides/api-specific-auth).
- The Drive owner pays the storage quota for files they own; their 15 GB Google account quota is shared with Gmail and Google Photos. The invited partner's free quota is not automatically pooled with the owner's quota.

## Privacy and security requirements
- Private by default. No public links, public buckets, or unauthenticated database reads.
- Enforce exactly-two-member access in both app logic and cloud permissions.
- Keep personal content out of analytics, logs, error reports, and test fixtures.
- Encrypt sensitive local exports; provide user-controlled export and deletion.
- Validate media types and size; handle storage quota and upload failures.
- Offline edits remain local until sync succeeds. Show per-item sync state.
- Do not silently overwrite concurrent edits; preserve both versions or request resolution.
- Browser notifications are optional and must not reveal private message content on lock screens by default.
- Never claim sync or privacy controls are complete until tested with two separate Google accounts on Android and iPhone.

## Development

```bash
npm install
npm run dev
npm run typecheck
npm run build
```

See [AGENTS.md](./AGENTS.md) and [docs/PRIVACY-ARCHITECTURE.md](./docs/PRIVACY-ARCHITECTURE.md).
