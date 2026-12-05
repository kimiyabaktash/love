import { strFromU8, strToU8, unzipSync, zipSync } from 'fflate'

// Full offline backup as a ZIP: data.json + every embedded photo/media
// (data: URLs anywhere in the state) stored as separate files under media/.

const MEDIA_PREFIX = 'zip-media:'

function dataUrlToBytes(url: string): { bytes: Uint8Array; ext: string } | null {
  const match = /^data:([^;,]+)?(;base64)?,(.*)$/s.exec(url)
  if (!match) return null
  const mime = match[1] || 'application/octet-stream'
  const ext = (mime.split('/')[1] || 'bin').replace(/[^a-z0-9]/gi, '').slice(0, 5) || 'bin'
  if (match[2]) {
    const binary = atob(match[3])
    const bytes = new Uint8Array(binary.length)
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)
    return { bytes, ext }
  }
  return { bytes: strToU8(decodeURIComponent(match[3])), ext }
}

function bytesToDataUrl(bytes: Uint8Array, mime: string): string {
  let binary = ''
  for (let i = 0; i < bytes.length; i += 0x8000) binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000))
  return `data:${mime};base64,${btoa(binary)}`
}

const MIME: Record<string, string> = { jpeg: 'image/jpeg', jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp', gif: 'image/gif', mp4: 'video/mp4', mpeg: 'audio/mpeg' }

export function createBackupZip(payload: unknown): Blob {
  const files: Record<string, Uint8Array> = {}
  let counter = 0
  const json = JSON.stringify(payload, (_key, value) => {
    if (typeof value === 'string' && value.startsWith('data:')) {
      const media = dataUrlToBytes(value)
      if (media) {
        const name = `media/${String(++counter).padStart(4, '0')}.${media.ext}`
        files[name] = media.bytes
        return MEDIA_PREFIX + name
      }
    }
    return value
  }, 2)
  files['data.json'] = strToU8(json)
  // Media is already compressed; store it without recompressing.
  const zip = zipSync(Object.fromEntries(Object.entries(files).map(([name, bytes]) => [name, [bytes, { level: name === 'data.json' ? 6 : 0 }]])))
  return new Blob([zip], { type: 'application/zip' })
}

export async function readBackupFile(file: File): Promise<unknown> {
  const bytes = new Uint8Array(await file.arrayBuffer())
  // Older backups were plain JSON files.
  if (bytes[0] !== 0x50 || bytes[1] !== 0x4b) return JSON.parse(strFromU8(bytes))
  const files = unzipSync(bytes)
  if (!files['data.json']) throw new Error('data.json missing')
  return JSON.parse(strFromU8(files['data.json']), (_key, value) => {
    if (typeof value === 'string' && value.startsWith(MEDIA_PREFIX)) {
      const name = value.slice(MEDIA_PREFIX.length)
      const media = files[name]
      if (!media) return ''
      const ext = name.split('.').pop() || ''
      return bytesToDataUrl(media, MIME[ext] || `image/${ext}`)
    }
    return value
  })
}
