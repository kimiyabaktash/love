import type { LocalState } from '../types'
import { mergeStates } from './sync-merge'
import {
  normalizeStickerManifest, StickerSyncConflictError,
  type StickerSyncEntry, type StickerSyncManifest, type StickerSyncTransport,
} from '../tabs/loveCards/sticker-sync'

// Sync goes through a small Google Apps Script web app deployed by the couple
// from their own Gmail (see docs/apps-script/Code.gs). No OAuth client ID or
// Google Cloud Console setup is needed; the script URL + secret key are entered
// once in Settings on each device.

// Stable random ID for this phone, used by the script to allow at most two devices.
export function getDeviceId(): string {
  let id = localStorage.getItem('us-device-id')
  if (!id) { id = crypto.randomUUID(); localStorage.setItem('us-device-id', id) }
  return id
}

export type DriveConfig = { url: string; key: string }

type ScriptResult<T> = { ok: boolean; error?: string; data?: T; rev?: string }

// Retry only transport failures / transient Google responses. A push is
// revision-guarded on the script side, so retrying it cannot overwrite the
// other phone; a pull is read-only.
const RETRY_DELAYS = [1500, 4000]
const sleep = (ms: number) => new Promise((resolve) => window.setTimeout(resolve, ms))

function scriptUrl(raw: string): string {
  let url: URL
  try { url = new URL(raw.trim()) } catch { throw new Error('آدرس اسکریپت گوگل درست نیست؛ آدرس کامل Web App را در تنظیمات وارد کن.') }
  if (url.protocol !== 'https:' || url.hostname !== 'script.google.com' || !url.pathname.endsWith('/exec')) {
    throw new Error('آدرس اسکریپت باید آدرس Web App گوگل و پایانش ‎/exec باشد؛ آدرس ‎/dev یا لینک ویرایش اسکریپت کار نمی‌کند.')
  }
  url.hash = ''
  return url.toString()
}

async function callScriptOnce<T>(config: DriveConfig, payload: Record<string, unknown>): Promise<ScriptResult<T>> {
  let response: Response
  try {
    // A "simple" CORS request: text/plain means no preflight (Apps Script
    // does not answer OPTIONS), redirect:'follow' walks the script.google.com
    // -> script.googleusercontent.com hop Apps Script always makes, and
    // credentials:'omit' keeps the request anonymous like the Anyone web app.
    response = await fetch(scriptUrl(config.url), {
      method: 'POST',
      mode: 'cors',
      credentials: 'omit',
      redirect: 'follow',
      cache: 'no-store',
      signal: AbortSignal.timeout(45000),
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ ...payload, key: config.key.trim(), deviceId: getDeviceId(), profile: localStorage.getItem('us-profile') || '' }),
    })
  } catch (error) {
    if (error instanceof DOMException && (error.name === 'TimeoutError' || error.name === 'AbortError')) throw new Error('پاسخی از اسکریپت گوگل نیامد (بیش از ۴۵ ثانیه). اینترنت یا VPN را بررسی کن؛ اطلاعات روی گوشی امن است.')
    throw new Error('درخواست به اسکریپت گوگل نرسید؛ اینترنت، VPN یا آدرس اسکریپت را بررسی کن. اطلاعات روی گوشی امن است و پاک نشده.')
  }
  // Read as text first: Apps Script replies can arrive with a JSON or plain
  // content type depending on the redirect hop, and an HTML sign-in/error
  // page must be classified as a deployment problem, not "no internet".
  const text = await response.text().catch(() => '')
  let result: ScriptResult<T> | null = null
  try { result = JSON.parse(text) as ScriptResult<T> } catch { /* classified below */ }
  if (!response.ok) {
    if (response.status === 429 || response.status >= 500) throw new Error(`گوگل موقتاً پاسخ نداد (کد ${response.status})؛ خودکار دوباره تلاش می‌شود. اطلاعات روی گوشی امن است.`)
    throw new Error(`اسکریپت گوگل خطا داد (کد ${response.status}). مطمئن شو Web App با دسترسی Anyone منتشر شده است.`)
  }
  if (!result || typeof result.ok !== 'boolean') {
    throw new Error('پاسخ اسکریپت قابل خواندن نبود؛ احتمالاً آدرس اسکریپت اشتباه است یا دسترسی Anyone نیست. اطلاعات روی گوشی امن است.')
  }
  if (!result.ok) {
    if (result.error === 'unauthorized') throw new Error('کلید مخفی اشتباه است.')
    if (result.error === 'conflict') throw new ConflictError()
    if (result.error === 'device_limit') throw new Error('ظرفیت این فضای مشترک پر است؛ فقط دو گوشی می‌توانند وصل شوند. اگر گوشی عوض شده، صاحب اسکریپت باید resetDevices را اجرا کند.')
    throw new Error(`خطای اسکریپت: ${result.error ?? 'نامشخص'}`)
  }
  return result
}

async function callScript<T>(config: DriveConfig, payload: Record<string, unknown>): Promise<ScriptResult<T>> {
  if (!config.url.trim() || !config.key.trim()) throw new Error('آدرس اسکریپت و کلید مخفی را در تنظیمات وارد کن.')
  let lastError: unknown
  for (let attempt = 0; attempt <= RETRY_DELAYS.length; attempt++) {
    try { return await callScriptOnce<T>(config, payload) } catch (error) {
      lastError = error
      const message = error instanceof Error ? error.message : ''
      const transient = /نرسید|پاسخی از اسکریپت گوگل نیامد|موقتاً پاسخ نداد/.test(message)
      if (!transient || attempt === RETRY_DELAYS.length) throw error
      await sleep(RETRY_DELAYS[attempt] + Math.random() * 500)
    }
  }
  throw lastError
}

class ConflictError extends Error { constructor() { super('conflict') } }

export async function pullSharedData(config: DriveConfig): Promise<{ data: LocalState | null; rev?: string }> {
  const result = await callScript<LocalState | null>(config, { action: 'pull' })
  return { data: result.data ?? null, rev: result.rev }
}

async function pushSharedData(config: DriveConfig, data: LocalState, baseRev?: string): Promise<void> {
  await callScript(config, { action: 'push', baseRev, data: { ...data, lastSyncedAt: new Date().toISOString() } })
}

// Pull → merge → push. Nothing is dropped because it is missing on one side
// (see sync-merge.ts). The push names the revision it was merged from; if the
// other phone uploaded in between, the script refuses it and we merge again,
// so one phone can never overwrite the other's new records.
export async function syncSharedData(config: DriveConfig, local: LocalState, upload = true): Promise<LocalState> {
  for (let attempt = 0; attempt < 4; attempt++) {
    const remote = await pullSharedData(config)
    const merged = mergeStates(local, remote.data)
    if (!upload) return merged
    try {
      await pushSharedData(config, merged, remote.rev)
      return merged
    } catch (error) {
      if (!(error instanceof ConflictError)) throw error
    }
  }
  throw new Error('گوشی دیگر هم‌زمان در حال آپلود بود؛ چند لحظه بعد دوباره امتحان کن. هیچ اطلاعاتی از بین نرفته است.')
}

// --- Private sticker sync (same Apps Script, same secret key) ---
// Optimized sticker images are separate private Drive files named by
// hash; the manifest is a small private JSON file. Nothing is shared
// publicly and no image ever enters the public repository/Pages.

export class StickerScriptUpgradeError extends Error {
  constructor() {
    super('اسکریپت گوگل هنوز نسخه‌ی قدیمی است و همگام‌سازی استیکرها را نمی‌شناسد. صاحب اسکریپت باید کد تازه‌ی docs/apps-script/Code.gs را جایگزین کند و یک بار Deploy ← Manage deployments ← Edit ← Version: New version بزند؛ استیکرها روی گوشی امن و در انتظار همگام‌سازی می‌مانند.')
  }
}

async function blobToBase64(blob: Blob): Promise<string> {
  const bytes = new Uint8Array(await blob.arrayBuffer())
  let binary = ''
  const chunk = 0x8000
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk))
  }
  return btoa(binary)
}

function base64ToBlob(base64: string, mime: string): Blob {
  const binary = atob(base64)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)
  return new Blob([bytes], { type: mime })
}

async function callStickerScript<T>(config: DriveConfig, payload: Record<string, unknown>): Promise<ScriptResult<T>> {
  try {
    return await callScript<T>(config, payload)
  } catch (error) {
    const message = error instanceof Error ? error.message : ''
    if (message.includes('unknown action')) throw new StickerScriptUpgradeError()
    if (message === 'conflict' || error instanceof ConflictError) throw new StickerSyncConflictError()
    throw error
  }
}

export function stickerSyncTransport(config: DriveConfig): StickerSyncTransport {
  return {
    async pullManifest() {
      const result = await callStickerScript<StickerSyncManifest | null>(config, { action: 'stickerManifestPull' })
      return { manifest: result.data ? normalizeStickerManifest(result.data) : null, rev: result.rev }
    },
    async pushManifest(manifest, baseRev) {
      const result = await callStickerScript(config, { action: 'stickerManifestPush', baseRev, manifest })
      return { rev: result.rev }
    },
    async hasBlob(hash) {
      const result = await callStickerScript<{ exists: boolean }>(config, { action: 'stickerBlobHas', hash })
      return Boolean(result.data?.exists)
    },
    async putBlob(entry: StickerSyncEntry, blob: Blob) {
      await callStickerScript(config, {
        action: 'stickerBlobPut', hash: entry.hash, mime: entry.mime,
        dataBase64: await blobToBase64(blob),
      })
    },
    async getBlob(entry: StickerSyncEntry) {
      const result = await callStickerScript<{ mime: string; dataBase64: string }>(
        config, { action: 'stickerBlobGet', hash: entry.hash })
      if (!result.data?.dataBase64) throw new Error('تصویر خصوصی یک استیکر در فضای مشترک پیدا نشد؛ همگام‌سازی بعداً خودکار دوباره تلاش می‌کند و چیزی پاک نشده است.')
      return base64ToBlob(result.data.dataBase64, result.data.mime || entry.mime)
    },
  }
}
