# Project Rules — Us

These rules apply to every change in this repository.

## 1. Branch and commit policy
- Work on the existing `main` branch only.
- Do not create a new branch unless the project owner explicitly asks for one.
- Keep commits focused and use clear commit messages.
- Do not force-push, rewrite history, or delete existing work without explicit approval.

## 2. Privacy and security
- Never commit passwords, OAuth client secrets, access tokens, private keys, personal documents, photos, videos, journals, or real user data.
- Never put private couple data in source code, build output, GitHub Pages assets, logs, or issue descriptions.
- The Google OAuth Web Client ID is public browser configuration; a Client Secret is not.
- Do not request broader Google permissions than the app needs. Prefer the narrow `drive.file` scope.
- Do not store Google passwords or long-lived credentials in the app.
- Treat the shared Gmail account as belonging to one couple only. Never configure one account for multiple couples.

## 3. Data handling
- Keep the app local-first: user data belongs on the user's device and in the couple's own Google Drive.
- Do not send user data to third-party analytics, telemetry, or unrelated services.
- Preserve existing user data and IndexedDB compatibility when changing data models.
- Add safe migrations when a schema change requires them.
- Do not silently overwrite remote data. Explain and test conflict behavior before changing sync logic.
- Never claim that sync, backup, or media upload works unless it has been tested end-to-end on two devices.

## 4. Product and interface
- Keep the experience Persian-first, right-to-left, responsive, and installable as a PWA.
- Preserve accessibility: readable contrast, clear labels, keyboard support, and useful empty/error states.
- Support both mobile and desktop layouts.
- Avoid breaking existing features when adding new ones.

## 5. Engineering quality
- Use the existing React, TypeScript, and Vite stack unless the owner approves a change.
- Keep TypeScript types explicit; avoid `any` unless there is a documented reason.
- Keep components and utilities small and focused.
- Handle network errors, expired OAuth tokens, offline states, and permission denial gracefully.
- Do not put environment-specific values directly in source code. Use documented environment variables.
- Update the README or setup documentation whenever setup, deployment, permissions, or behavior changes.

## 6. Required checks
Before considering a code change complete, run:
```bash
npm run typecheck
npm run build
```
If a check cannot be run, state that clearly. Never report a passing build based only on a successful commit or workflow starting.

## 7. Deployment
- Do not change repository visibility or publish source history without explicit approval.
- GitHub Pages output is public. Only deploy static application code and public configuration.
- Verify the final deployed URL and test the deployed app before saying it is published and working.
- Keep secrets in GitHub Actions Secrets when genuinely needed; use Actions Variables only for non-secret configuration such as a public OAuth Client ID.

## 8. Documentation
- Keep instructions accurate to the implementation that exists today.
- Clearly distinguish implemented, partially implemented, and planned features.
- Include the exact environment variable names and required OAuth origins.
- Do not document a feature as complete until it has been tested.

## 9. Four-part application versioning
- Always use exactly four numeric components for the product version: `MAJOR.MINOR.PATCH.BUILD`, e.g. `1.0.1.0`.
- The authoritative version lives in `src/version.ts` as `APP_VERSION`; keep `package.json`'s custom `appVersion`, README, and `VERSIONING.md` in sync.
- Keep the standard npm `version` field valid three-component SemVer (e.g. `1.0.1`) so npm tooling continues to work. Do not put the four-part version in that field.
- Every release must update the release history in `VERSIONING.md` and the visible app version.
