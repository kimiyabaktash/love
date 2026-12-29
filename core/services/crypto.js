// WebCrypto helpers: recovery keys, AES-GCM sealing and key derivation. No secrets leave memory except as ciphertext.
const enc = new TextEncoder(), dec = new TextDecoder()

export const toHex = bytes => [...new Uint8Array(bytes)].map(b => b.toString(16).padStart(2, '0')).join('')
export const fromHex = hex => new Uint8Array(hex.match(/../g).map(h => parseInt(h, 16)))
export const toB64 = bytes => btoa(String.fromCharCode(...new Uint8Array(bytes)))
export const fromB64 = text => Uint8Array.from(atob(text), c => c.charCodeAt(0))

export function newRecoveryKey() { return toHex(crypto.getRandomValues(new Uint8Array(32))) }
export const isRecoveryKey = text => /^[0-9a-f]{64}$/.test(String(text).trim().toLowerCase())

export async function sha256Hex(data) {
  return toHex(await crypto.subtle.digest('SHA-256', typeof data === 'string' ? enc.encode(data) : data))
}

export function newDeviceKey() {
  return crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt'])
}

export async function keyFromRecovery(recoveryHex, salt) {
  const base = await crypto.subtle.importKey('raw', fromHex(recoveryHex.trim().toLowerCase()), 'PBKDF2', false, ['deriveKey'])
  return crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: 210000, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt'])
}

export async function seal(key, value) {
  const iv = crypto.getRandomValues(new Uint8Array(12))
  const data = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc.encode(JSON.stringify(value)))
  return { iv: toB64(iv), data: toB64(data) }
}

export async function open(key, box) {
  const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: fromB64(box.iv) }, key, fromB64(box.data))
  return JSON.parse(dec.decode(plain))
}

export const COUPLE_FOLDER = 'Us - ma do nafar'

// Couple key: the same AES key on both devices, derived once from the recovery key and then kept non-extractable.
export const coupleKeyFrom = recoveryHex => keyFromRecovery(recoveryHex, enc.encode('us-couple-key-v1'))
export async function coupleIdentity(recoveryHex) {
  const k = recoveryHex.trim().toLowerCase()
  return { coupleId: 'couple_' + (await sha256Hex('id:' + k)).slice(0, 20), folder: COUPLE_FOLDER }
}

export async function sealBytes(key, bytes) {
  const iv = crypto.getRandomValues(new Uint8Array(12))
  const data = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, bytes))
  const out = new Uint8Array(12 + data.length)
  out.set(iv); out.set(data, 12)
  return out
}

export async function openBytes(key, bytes) {
  const b = new Uint8Array(bytes)
  return new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.subarray(0, 12) }, key, b.subarray(12)))
}

export const sealJson = (key, value) => sealBytes(key, enc.encode(JSON.stringify(value)))
export const openJson = async (key, bytes) => JSON.parse(dec.decode(await openBytes(key, bytes)))
