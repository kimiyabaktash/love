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
      if (req.action === 'pull') return reply({ ok: true, data: file ? JSON.parse(file.getBlob().getDataAsString()) : null })
      if (req.action === 'push') {
        const body = JSON.stringify(req.data)
        if (file) file.setContent(body)
        else DriveApp.createFile(DATA_FILE, body, 'application/json')
        return reply({ ok: true })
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
