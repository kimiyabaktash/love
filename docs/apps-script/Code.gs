// Us | ما دو نفر — Google Drive sync script (no OAuth client / Cloud Console needed)
// 1) Change SECRET_KEY below to a long random value.
// 2) Deploy > New deployment > Web app: Execute as "Me", Who has access "Anyone".
// The data file stays private in your Drive; only requests with the key are accepted.

const SECRET_KEY = 'CHANGE-ME-to-a-long-random-key'
const DATA_FILE = 'us-shared-data.json'

function doPost(e) {
  try {
    const req = JSON.parse(e.postData.contents)
    if (!SECRET_KEY || SECRET_KEY.indexOf('CHANGE-ME') === 0 || req.key !== SECRET_KEY) return reply({ ok: false, error: 'unauthorized' })
    const lock = LockService.getScriptLock()
    lock.waitLock(20000)
    try {
      const files = DriveApp.getFilesByName(DATA_FILE)
      const file = files.hasNext() ? files.next() : null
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

function doGet() { return reply({ ok: true, app: 'us-couple' }) }

function reply(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON)
}
