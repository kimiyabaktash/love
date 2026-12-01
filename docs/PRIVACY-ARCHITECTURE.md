# Us privacy and synchronization architecture

## Goal
The app is installable by anyone, while a couple's data is readable and writable only by the two Google accounts explicitly paired in that couple space.

## Identity and pairing
- Google OAuth identifies each individual account. The app stores the stable Google subject identifier (sub) as the identity key; email is display/invitation metadata and must be verified.
- A couple space has a random unguessable ID, creator ID, partner ID, invitation state, and membership version.
- Creation starts with one member. The creator may invite exactly one verified Google email.
- The invitee must sign in as that exact account and accept. Invitation links are bearer secrets: make them short-lived, single-use, and store only a hash if a backend is introduced.
- After acceptance, no third member can join. Re-pairing requires explicit leave/revoke flow.
- Never treat a client-side profile selector as authentication.

## Storage and permissions
- The creator's Google Drive owns a private folder for the couple space.
- Share that folder with only the invited partner's Google email as writer. Do not enable public or anyone-with-link access.
- Both users sign in separately and authorize the app. Use Google Picker with the narrow `drive.file` scope where needed.
- Keep structured records in versioned JSON or a small number of well-defined data files; media files live in dedicated subfolders.
- Suggested folder layout: `Us/<space-id>/state/`, `photos/`, `videos/`, `backups/`.
- Never store data in the public app bundle or in the Git repository.
- Google Drive is file storage, not a transactional database. Implement a sync manifest, monotonically increasing revisions, idempotency keys, and conflict copies. Never assume simultaneous writes are atomic.
- The creator's Google Drive quota pays for files they own. A free Google account's 15 GB is shared across Drive, Gmail, and Google Photos. The partner's quota is not pooled automatically.

## Offline-first sync
- IndexedDB is the local working copy.
- Each local mutation creates an operation with UUID, actor ID, createdAt, entity type, and base revision.
- When online and authorized, upload pending operations/media, then fetch newer remote revisions.
- Retry with backoff; avoid duplicate uploads by operation ID and content hash.
- Show pending, syncing, synced, and needs-attention states.
- If both partners edit the same record from the same base revision, preserve both versions and show a conflict-resolution UI.
- Background sync is best-effort on mobile browsers. Also sync when the app opens, returns to foreground, and on explicit user action.

## Security controls
- Validate OAuth issuer, audience, expiry, and verified email.
- Check couple membership for every operation; do not trust a space ID supplied by the client alone.
- Do not expose Drive file IDs, invitation tokens, OAuth tokens, or personal content in logs or analytics.
- No public Drive permissions.
- Keep access tokens in memory where possible; never commit secrets. Use Authorization Code + PKCE if using a backend-mediated OAuth flow; never embed a client secret in the PWA.
- Revoke the partner's Drive permission on unlink. Explain that already downloaded copies cannot be remotely recalled.
- User exports should be explicit and locally generated. Provide account unlink and data deletion instructions.

## Hosting
GitHub Pages is not the production host for this product. GitHub's documentation says Pages is available on GitHub Free only from public repositories and is not intended for SaaS or sensitive transactions. Keep this source repository private and select a separate host after checking its terms, data handling, and availability from the users' regions.

## Current state
The current application is a local-only prototype. Google OAuth, invitation/acceptance, Drive folder sharing, cloud sync, and cross-device access control remain to be implemented and tested. Do not represent the prototype as a secure shared app yet.
