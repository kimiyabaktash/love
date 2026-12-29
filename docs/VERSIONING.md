# Versioning

The app version has four parts: `MAJOR.MINOR.PATCH.BUILD`. Update `appVersion` in `package.json`, `core/version.js` and `README.md` together.

## History

- **2.3.0.0**: Google-only sign-in. The couple key is created by the first device in the couple's own Drive (drive.file) and picked up by the second device on sign-in; no code to type. Backups use that key automatically. A local-only start is still possible offline.

- **2.2.1.0**: set the public Google OAuth client id. Real sign-in and sync on Android and iPhone are still untested.

- **2.2.0.0**: Google Drive sync (drive.file) with append-only per-device encrypted batch files, a hybrid logical clock, field-level merge, kept-both conflicts with a resolve screen, edit-wins-over-delete, idempotent retries, gap and damaged-file handling, encrypted media, and a one-time couple key with silent token renewal (token in memory only). Tested with a simulated Drive; not yet tested on real devices.

- **2.1.0.0**: encrypted local vault with a recovery key, encrypted backup with media and sha256 checks, local reminders, live weather, prayer and sun times, seasons, cycle phases with three share permissions, daily tasks, weekly and yearly recurrence with exceptions, shopping, trips, saving goals and FHSA, monthly history, per-partner sticker sets, album frames, endings and photo size, and a waveform audio player. Sync and conflict resolution are not built yet.

- **2.0.0.0**: a clean rebuild from the functional spec and screenshots. Shell, heart navigation, local data source with backup and restore, and all 13 sections.
