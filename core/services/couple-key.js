// The couple key lives in the couple's own Drive (drive.file, private to that Gmail), so signing in with
// Google is all a second device needs. The first device creates it; if two devices create one at the
// same moment, both settle on the oldest file.
import { newRecoveryKey, isRecoveryKey, COUPLE_FOLDER } from './crypto.js'

const NAME = 'couple-key.json'
const enc = new TextEncoder(), dec = new TextDecoder()

async function keyFiles(drive, folders, signal) {
  const found = []
  for (const id of folders) for (const f of await drive.list(id, signal)) if (f.name === NAME) found.push(f)
  return found.sort((a, b) => (a.createdTime || '').localeCompare(b.createdTime || ''))
}

async function readKey(drive, file, signal) {
  const value = JSON.parse(dec.decode(await drive.get(file.id, signal)))?.key
  if (!isRecoveryKey(value)) throw new Error('damaged couple key')
  return value
}

export async function obtainCoupleKey(drive, signal) {
  const folders = await drive.folders(COUPLE_FOLDER, signal)
  let files = await keyFiles(drive, folders, signal)
  if (!files.length) {
    await drive.put(folders[0], NAME, enc.encode(JSON.stringify({ v: 1, key: newRecoveryKey() })), signal)
    files = await keyFiles(drive, folders, signal)
  }
  return readKey(drive, files[0], signal)
}
