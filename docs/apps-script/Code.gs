// Us | ما دو نفر — Google Drive sync script (no OAuth client / Cloud Console needed)
// 1) Change SECRET_KEY below to a long random value.
// 2) Deploy > New deployment > Web app: Execute as "Me", Who has access "Anyone".
// The data file stays private in your Drive; only requests with the key are accepted.

const SECRET_KEY = 'CHANGE-ME-to-a-long-random-key'
const DATA_FILE = 'us-shared-data.json'
// Only this many phones may connect. The first phones to connect are
// registered automatically; any further phone is rejected.
// To replace a phone: run resetDevices() once from the editor, then connect both phones again.
const MAX_DEVICES = 2

function doPost(e) {
  try {
    const req = JSON.parse(e.postData.contents)
    if (!SECRET_KEY || SECRET_KEY.indexOf('CHANGE-ME') === 0 || req.key !== SECRET_KEY) return reply({ ok: false, error: 'unauthorized' })
    const lock = LockService.getScriptLock()
    lock.waitLock(20000)
    try {
      if (!registerDevice(req.deviceId, req.profile)) return reply({ ok: false, error: 'device_limit' })
      const file = latestFile()
      const props = PropertiesService.getScriptProperties()
      const rev = props.getProperty('dataRev') || '0'
      if (req.action === 'pull') return reply({ ok: true, rev: rev, data: file ? JSON.parse(file.getBlob().getDataAsString()) : null })
      if (req.action === 'push') {
        // The app sends the revision it merged from. If the other phone
        // uploaded since then, refuse: the app merges again and retries, so
        // neither phone can overwrite the other's new data.
        if (req.baseRev !== undefined && req.baseRev !== null && String(req.baseRev) !== rev) return reply({ ok: false, error: 'conflict' })
        if (!req.data || typeof req.data !== 'object' || !Array.isArray(req.data.moods)) return reply({ ok: false, error: 'invalid data' })
        const body = JSON.stringify(req.data)
        if (file) { keepBackup(file); file.setContent(body) }
        else DriveApp.createFile(DATA_FILE, body, 'application/json')
        const next = String(Number(rev) + 1)
        props.setProperty('dataRev', next)
        return reply({ ok: true, rev: next })
      }
      return reply({ ok: false, error: 'unknown action' })
    } finally { lock.releaseLock() }
  } catch (err) {
    return reply({ ok: false, error: String(err) })
  }
}

// If several copies exist (e.g. from an older app version), always use the
// most recently updated one so pull and push hit the same file.
function latestFile() {
  const files = DriveApp.getFilesByName(DATA_FILE)
  let latest = null
  while (files.hasNext()) {
    const f = files.next()
    if (f.isTrashed()) continue
    if (!latest || f.getLastUpdated() > latest.getLastUpdated()) latest = f
  }
  return latest
}

// Safety net: before overwriting, keep a private copy at most once an hour
// (the newest BACKUP_COUNT copies are kept; older ones go to Drive's trash).
const BACKUP_PREFIX = 'us-shared-data.backup '
const BACKUP_COUNT = 30
function keepBackup(file) {
  const backups = []
  const it = DriveApp.searchFiles('title contains "' + BACKUP_PREFIX.trim() + '" and trashed = false')
  while (it.hasNext()) { const f = it.next(); if (f.getName().indexOf(BACKUP_PREFIX) === 0) backups.push(f) }
  backups.sort(function (a, b) { return b.getDateCreated() - a.getDateCreated() })
  if (backups.length && new Date() - backups[0].getDateCreated() < 60 * 60 * 1000) return
  file.makeCopy(BACKUP_PREFIX + Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd HH-mm') + '.json')
  for (let i = BACKUP_COUNT - 1; i < backups.length; i++) backups[i].setTrashed(true)
}

function registerDevice(deviceId, profile) {
  if (!deviceId) return false
  const props = PropertiesService.getScriptProperties()
  const devices = JSON.parse(props.getProperty('devices') || '{}')
  if (devices[deviceId]) {
    devices[deviceId].lastSeen = new Date().toISOString()
    devices[deviceId].profile = profile || devices[deviceId].profile
  } else {
    if (Object.keys(devices).length >= MAX_DEVICES) return false
    devices[deviceId] = { profile: profile || '', firstSeen: new Date().toISOString(), lastSeen: new Date().toISOString() }
  }
  props.setProperty('devices', JSON.stringify(devices))
  return true
}

// Run manually from the Apps Script editor to see or clear registered phones.
function listDevices() { Logger.log(PropertiesService.getScriptProperties().getProperty('devices') || '{}') }
function resetDevices() { PropertiesService.getScriptProperties().deleteProperty('devices') }

function doGet() { return reply({ ok: true, app: 'us-couple' }) }

function reply(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON)
}
