// One sync round against an append-only file store. Each device only adds its own numbered batch files,
// so two devices never write the same file. Pure of timers and UI; storage and media are injected.
import { sealJson, openJson, sealBytes, openBytes } from './crypto.js'
import { mediaRefs } from '../lib/media-refs.js'

export const PROTOCOL = 1
const enc = new TextEncoder(), dec = new TextDecoder()
export const batchName = (device, seq) => `ops~${device}~${String(seq).padStart(8, '0')}.bin`
export const mediaName = id => `media~${id}.bin`

export function parseName(name) {
  const m = /^ops~([\w-]+)~(\d{8})\.bin$/.exec(name)
  return m ? { device: m[1], seq: Number(m[2]) } : null
}

export async function syncRound({ data, drive, key, folder, media, signal }) {
  const report = { pushed: 0, pulled: 0, corrupt: 0, outdated: false, mediaUp: 0, mediaDown: 0 }
  const folders = await drive.folders(folder, signal)
  const files = new Map()
  for (const id of folders) for (const f of await drive.list(id, signal)) if (!files.has(f.name)) files.set(f.name, f.id)
  await push(data, drive, key, folders[0], files, report, signal)
  await pull(data, drive, key, files, report, signal)
  if (media) await syncMedia(data, drive, key, folders[0], files, media, report, signal)
  return report
}

async function push(data, drive, key, folderId, files, report, signal) {
  for (let batch = data.stageBatch(); batch; batch = data.stageBatch()) {
    const { deviceId } = data.syncMeta()
    const name = batchName(deviceId, batch.seq)
    if (!files.has(name)) files.set(name, await drive.put(folderId, name, await sealJson(key, { v: PROTOCOL, device: deviceId, seq: batch.seq, ops: batch.ops }), signal))
    data.ackBatch(batch.seq)
    report.pushed += batch.ops.length
  }
}

async function pull(data, drive, key, files, report, signal) {
  const me = data.syncMeta().deviceId
  const byDevice = {}
  for (const [name, id] of files) {
    const p = parseName(name)
    if (p && p.device !== me) (byDevice[p.device] ??= []).push({ ...p, id })
  }
  for (const [device, list] of Object.entries(byDevice)) {
    list.sort((a, b) => a.seq - b.seq)
    for (const f of list) {
      const seen = data.syncMeta().seen[device] || 0
      if (f.seq <= seen) continue
      if (f.seq !== seen + 1) break // a gap: wait for the missing batch instead of skipping it
      let payload
      try { payload = await openJson(key, await drive.get(f.id, signal)) } catch { report.corrupt++; break }
      if (payload.v > PROTOCOL) { report.outdated = true; break }
      if (payload.device !== device || payload.seq !== f.seq || !Array.isArray(payload.ops)) { report.corrupt++; break }
      data.applyRemote(device, f.seq, payload.ops)
      report.pulled += payload.ops.length
    }
  }
}

async function syncMedia(data, drive, key, folderId, files, media, report, signal) {
  const refs = mediaRefs(data.state)
  const uploaded = new Set(data.syncMeta().mediaUp)
  const done = []
  for (const id of refs) {
    if (uploaded.has(id)) continue
    const name = mediaName(id)
    if (!files.has(name)) {
      const blob = await media.get(id)
      if (!blob) continue
      const type = enc.encode(blob.type || 'application/octet-stream')
      const body = new Uint8Array(1 + type.length + blob.size)
      body[0] = type.length; body.set(type, 1); body.set(new Uint8Array(await blob.arrayBuffer()), 1 + type.length)
      files.set(name, await drive.put(folderId, name, await sealBytes(key, body), signal))
      report.mediaUp++
    }
    done.push(id)
  }
  if (done.length) data.markMediaUploaded(done)
  for (const id of refs) {
    const fileId = files.get(mediaName(id))
    if (!fileId || await media.get(id)) continue
    try {
      const body = await openBytes(key, await drive.get(fileId, signal))
      const type = dec.decode(body.subarray(1, 1 + body[0]))
      await media.put(id, new Blob([body.subarray(1 + body[0])], { type }))
      report.mediaDown++
    } catch { report.corrupt++ }
  }
}
