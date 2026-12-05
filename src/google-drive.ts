import type { LocalState } from './types'
import { mergeStates } from './sync-merge'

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

async function callScript<T>(config: DriveConfig, payload: Record<string, unknown>): Promise<ScriptResult<T>> {
  if (!config.url.trim() || !config.key.trim()) throw new Error('آدرس اسکریپت و کلید مخفی را در تنظیمات وارد کن.')
  // text/plain avoids a CORS preflight, which Apps Script does not answer.
  let response: Response
  try {
    response = await fetch(config.url.trim(), {
    method: 'POST',
    signal: AbortSignal.timeout(45000),
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({ ...payload, key: config.key.trim(), deviceId: getDeviceId(), profile: localStorage.getItem('us-profile') || '' }),
    })
  } catch (error) {
    if (error instanceof DOMException && (error.name === 'TimeoutError' || error.name === 'AbortError')) throw new Error('پاسخی از اسکریپت گوگل نیامد (بیش از ۴۵ ثانیه). اینترنت یا اسکریپت را بررسی کن.')
    throw new Error('ارسال درخواست به اسکریپت گوگل ممکن نشد. آدرس اسکریپت یا اینترنت را بررسی کن.')
  }
  if (!response.ok) throw new Error(`اسکریپت گوگل خطا داد (کد ${response.status}). مطمئن شو Web App با دسترسی Anyone منتشر شده است.`)
  let result: ScriptResult<T>
  try { result = await response.json() } catch { throw new Error('پاسخ اسکریپت قابل خواندن نبود؛ احتمالاً آدرس اسکریپت اشتباه است یا دسترسی Anyone نیست.') }
  if (!result.ok) {
    if (result.error === 'unauthorized') throw new Error('کلید مخفی اشتباه است.')
    if (result.error === 'conflict') throw new ConflictError()
    if (result.error === 'device_limit') throw new Error('ظرفیت این فضای مشترک پر است؛ فقط دو گوشی می‌توانند وصل شوند. اگر گوشی عوض شده، صاحب اسکریپت باید resetDevices را اجرا کند.')
    throw new Error(`خطای اسکریپت: ${result.error ?? 'نامشخص'}`)
  }
  return result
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
