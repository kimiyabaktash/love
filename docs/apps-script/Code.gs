// Us | ما دو نفر — Google Drive sync script (no OAuth client / Cloud Console needed)
// 1) Change SECRET_KEY below to a long random value.
// 2) Deploy > New deployment > Web app: Execute as "Me", Who has access "Anyone".
// The data file stays private in your Drive; only requests with the key are accepted.

const SECRET_KEY = 'CHANGE-ME-to-a-long-random-key'
const DATA_FILE = 'us-shared-data.json'
// Private sticker sync: optimized images are separate files in this
// private Drive folder, named only by their SHA-256 hash. The manifest
// is a small private JSON file. Nothing here is shared publicly; every
// request still needs the secret key and a registered device.
const STICKER_FOLDER = 'us-private-stickers'
const STICKER_MANIFEST_FILE = 'us-private-stickers-manifest.json'
const STICKER_MAX_BLOB_BYTES = 2 * 1024 * 1024
const STICKER_MAX_MANIFEST_BYTES = 1024 * 1024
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
      const props = PropertiesService.getScriptProperties()
      const stored = JSON.parse(props.getProperty('lockedPairV1') || 'null')
      const pair = stored && devicePair(stored,req.deviceId)
      if (['pairStart','pairVerify','pairCommit'].includes(req.action)) return registerPair(req,props,pair)
      if (req.action !== 'pull' && (!pair || pair.id !== req.pairId || req.profile !== (pair.self==='woman'?'Kimia':'Ramin'))) return reply({ok:false,error:'pair_required'})
      const file = latestFile()
      const rev = props.getProperty('dataRev') || '0'
      if (req.action === 'pull') return reply({ ok: true, identity: pair, rev: rev, data: file ? JSON.parse(file.getBlob().getDataAsString()) : null })
      if (req.action === 'stickerManifestPull') {
        const manifestFile = stickerManifestFile(false)
        return reply({ ok: true, rev: props.getProperty('stickerRev') || '0',
          data: manifestFile ? JSON.parse(manifestFile.getBlob().getDataAsString()) : null })
      }
      if (req.action === 'stickerManifestPush') {
        const stickerRev = props.getProperty('stickerRev') || '0'
        if (req.baseRev !== undefined && req.baseRev !== null && String(req.baseRev) !== stickerRev) return reply({ ok: false, error: 'conflict' })
        const manifest = req.manifest
        if (!manifest || manifest.format !== 'infinite-love-private-sticker-sync' || !Array.isArray(manifest.entries) || manifest.entries.length > 500) return reply({ ok: false, error: 'invalid sticker manifest' })
        const body = JSON.stringify(manifest)
        if (body.length > STICKER_MAX_MANIFEST_BYTES) return reply({ ok: false, error: 'sticker manifest too large' })
        const manifestFile = stickerManifestFile(true)
        manifestFile.setContent(body)
        const next = String(Number(stickerRev) + 1)
        props.setProperty('stickerRev', next)
        return reply({ ok: true, rev: next })
      }
      if (req.action === 'stickerBlobHas') {
        if (!validStickerHash(req.hash)) return reply({ ok: false, error: 'invalid sticker hash' })
        return reply({ ok: true, data: { exists: Boolean(stickerBlobFile(req.hash)) } })
      }
      if (req.action === 'stickerBlobPut') {
        if (!validStickerHash(req.hash)) return reply({ ok: false, error: 'invalid sticker hash' })
        const mime = String(req.mime || '')
        if (['image/webp', 'image/png', 'image/jpeg', 'image/gif'].indexOf(mime) < 0) return reply({ ok: false, error: 'invalid sticker type' })
        if (typeof req.dataBase64 !== 'string' || req.dataBase64.length > Math.ceil(STICKER_MAX_BLOB_BYTES * 4 / 3) + 8) return reply({ ok: false, error: 'sticker too large' })
        if (!stickerBlobFile(req.hash)) {
          const bytes = Utilities.base64Decode(req.dataBase64)
          if (bytes.length > STICKER_MAX_BLOB_BYTES) return reply({ ok: false, error: 'sticker too large' })
          stickerFolder().createFile(Utilities.newBlob(bytes, mime, req.hash + stickerExtension(mime)))
        }
        return reply({ ok: true, data: { exists: true } })
      }
      if (req.action === 'stickerBlobGet') {
        if (!validStickerHash(req.hash)) return reply({ ok: false, error: 'invalid sticker hash' })
        const blobFile = stickerBlobFile(req.hash)
        if (!blobFile) return reply({ ok: false, error: 'sticker blob missing' })
        const blob = blobFile.getBlob()
        return reply({ ok: true, data: { mime: blob.getContentType(), dataBase64: Utilities.base64Encode(blob.getBytes()) } })
      }
      if (req.action === 'push') {
        // The app sends the revision it merged from. If the other phone
        // uploaded since then, refuse: the app merges again and retries, so
        // neither phone can overwrite the other's new data.
        if (typeof req.baseRev !== 'string' || req.baseRev !== rev || (!file && rev !== '0')) return reply({ ok: false, error: 'conflict' })
        if (!req.data || typeof req.data !== 'object' || !Array.isArray(req.data.moods)) return reply({ ok: false, error: 'invalid data' })
        const body = JSON.stringify(req.data)
        if (file) keepBackup(file)
        // Reserve the revision under the lock. A failed property write must
        // never expose changed content under the previous revision.
        const next = String(Number(rev) + 1)
        if (file) {
          props.setProperty('dataRev', next)
          file.setContent(body)
        } else {
          DriveApp.createFile(DATA_FILE, body, 'application/json')
          props.setProperty('dataRev', next)
        }
        return reply({ ok: true, rev: next })
      }
      return reply({ ok: false, error: 'unknown action' })
    } finally { lock.releaseLock() }
  } catch (err) {
    return reply({ ok: false, error: String(err) })
  }
}

// Never guess which of two live files belongs to this workspace.
function latestFile() {
  const files = DriveApp.getFilesByName(DATA_FILE)
  let latest = null
  while (files.hasNext()) {
    const f = files.next()
    if (f.isTrashed()) continue
    if (latest) throw Error('Multiple shared files; verify the active file before syncing')
    latest = f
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
  if (typeof deviceId!=='string' || !/^[a-zA-Z0-9_-]{1,128}$/.test(deviceId) || deviceId in Object.prototype) return false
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


function validStickerHash(hash) {
  return typeof hash === 'string' && /^[a-f0-9]{64}$/.test(hash)
}

function stickerExtension(mime) {
  if (mime === 'image/webp') return '.webp'
  if (mime === 'image/jpeg') return '.jpg'
  if (mime === 'image/gif') return '.gif'
  return '.png'
}

function stickerFolder() {
  const folders = DriveApp.getFoldersByName(STICKER_FOLDER)
  while (folders.hasNext()) {
    const folder = folders.next()
    if (!folder.isTrashed()) return folder
  }
  return DriveApp.createFolder(STICKER_FOLDER)
}

function stickerManifestFile(create) {
  const files = DriveApp.getFilesByName(STICKER_MANIFEST_FILE)
  let latest = null
  while (files.hasNext()) {
    const f = files.next()
    if (f.isTrashed()) continue
    if (latest) throw Error('Multiple shared files; verify the active file before syncing')
    latest = f
  }
  if (!latest && create) latest = DriveApp.createFile(STICKER_MANIFEST_FILE, '{"format":"infinite-love-private-sticker-sync","version":1,"entries":[]}', 'application/json')
  return latest
}

function stickerBlobFile(hash) {
  const folder = stickerFolder()
  const extensions = ['.webp', '.png', '.jpg', '.gif']
  for (let i = 0; i < extensions.length; i++) {
    const files = folder.getFilesByName(hash + extensions[i])
    while (files.hasNext()) {
      const f = files.next()
      if (!f.isTrashed()) return f
    }
  }
  return null
}

// All calls are inside doPost's script lock. One dedicated script per couple.
// Stored separately from mutable content, backups and the device list.
function pairNames(input) {
  function clean(name) {
    if (typeof name !== 'string') throw Error('invalid name')
    const text = name.normalize('NFC').trim().replace(/ +/g,' ')
    if (!/^[\p{L}][\p{L}\p{M} \u200c.'’\-]{0,39}$/u.test(text)) throw Error('invalid name')
    return text
  }
  if (!input || Object.keys(input).sort().join(',') !== 'man,woman') throw Error('invalid pair')
  return {woman:clean(input.woman),man:clean(input.man)}
}

function devicePair(stored, deviceId) {
  const {id,woman,man,first,role} = stored
  const self = first === deviceId ? role : role === 'woman' ? 'man' : 'woman'
  return {id,woman,man,self}
}

function registerPair(req, props, pair) {
  if (pair) return reply({ok:false,error:'pair_locked'})
  const names = pairNames(req.names)
  if (!['woman','man'].includes(req.self)) return reply({ok:false,error:'pair_retry'})
  const key = 'pendingPair.' + req.deviceId
  const pending = JSON.parse(props.getProperty(key) || 'null')
  const now = Date.now()
  if (req.action === 'pairStart') {
    const nonce = Utilities.getUuid()
    props.setProperty(key, JSON.stringify({names,nonce,role:req.self,expires:now+600000,stage:1}))
    return reply({ok:true,nonce})
  }
  if (!pending || pending.role !== req.self || pending.expires <= now || pending.nonce !== req.nonce ||
      JSON.stringify(names) !== JSON.stringify(pending.names)) return reply({ok:false,error:'pair_retry'})
  if (req.action === 'pairVerify' && pending.stage === 1) {
    pending.stage = 2
    pending.nonce = Utilities.getUuid()
    props.setProperty(key, JSON.stringify(pending))
    return reply({ok:true,nonce:pending.nonce})
  }
  if (req.action !== 'pairCommit' || pending.stage !== 2 || req.confirmed !== true)
    return reply({ok:false,error:'pair_retry'})
  const identity = {id:Utilities.getUuid(),woman:names.woman,man:names.man,first:req.deviceId,role:req.self}
  props.setProperty('lockedPairV1', JSON.stringify(identity))
  props.deleteProperty(key)
  return reply({ok:true,identity:devicePair(identity,req.deviceId)})
}
