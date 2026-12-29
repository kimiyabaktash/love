// Google Drive (drive.file scope) as a dumb file store: one folder per couple, files are only ever added.
// Nothing here creates sharing permissions; files stay private to the couple's Gmail.
const API = 'https://www.googleapis.com/drive/v3/files'
const UPLOAD = 'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name'
const FOLDER = 'application/vnd.google-apps.folder'

export class AuthError extends Error {}

export function createDrive(getToken, fetcher = fetch) {
  async function call(url, init = {}, signal) {
    const token = getToken()
    if (!token) throw new AuthError('no token')
    const res = await fetcher(url, { ...init, signal, headers: { ...(init.headers || {}), Authorization: `Bearer ${token}` } })
    if (res.status === 401 || res.status === 403) throw new AuthError('denied ' + res.status)
    if (!res.ok) throw new Error('drive ' + res.status)
    return res
  }
  const q = text => encodeURIComponent(text)

  async function listAll(query, fields, signal) {
    const out = []
    let page = ''
    do {
      const res = await call(`${API}?q=${q(query)}&fields=nextPageToken,files(${fields})&pageSize=1000&orderBy=createdTime${page ? '&pageToken=' + page : ''}`, {}, signal)
      const json = await res.json()
      out.push(...json.files)
      page = json.nextPageToken || ''
    } while (page)
    return out
  }

  return {
    // All folders with this name: two devices may create one at the same moment, so every one is read.
    async folders(name, signal) {
      const found = await listAll(`name='${name}' and mimeType='${FOLDER}' and trashed=false`, 'id,createdTime', signal)
      if (found.length) return found.map(f => f.id)
      const res = await call(API + '?fields=id', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name, mimeType: FOLDER }) }, signal)
      return [(await res.json()).id]
    },
    list: (folderId, signal) => listAll(`'${folderId}' in parents and trashed=false`, 'id,name,createdTime', signal),
    async put(folderId, name, bytes, signal) {
      const boundary = 'us' + crypto.randomUUID()
      const meta = JSON.stringify({ name, parents: [folderId] })
      const body = new Blob([`--${boundary}\r\nContent-Type: application/json\r\n\r\n${meta}\r\n--${boundary}\r\nContent-Type: application/octet-stream\r\n\r\n`, bytes, `\r\n--${boundary}--`])
      const res = await call(UPLOAD, { method: 'POST', headers: { 'Content-Type': `multipart/related; boundary=${boundary}` }, body }, signal)
      return (await res.json()).id
    },
    async get(fileId, signal) { return new Uint8Array(await (await call(`${API}/${fileId}?alt=media`, {}, signal)).arrayBuffer()) }
  }
}

// In-memory stand-in with the same contract, for tests and two-device simulation.
export function createFakeDrive(shared = { files: [], folders: {} }) {
  let n = 0
  return {
    shared,
    async folders(name) { return [(shared.folders[name] ??= 'fold' + (++n))] },
    async list(folderId) { return shared.files.filter(f => f.parent === folderId).map(({ id, name }, i) => ({ id, name, createdTime: String(i).padStart(6, '0') })) },
    async put(folderId, name, bytes) { const id = 'f' + shared.files.length; shared.files.push({ id, name, parent: folderId, bytes: new Uint8Array(bytes) }); return id },
    async get(fileId) { return shared.files.find(f => f.id === fileId).bytes }
  }
}
