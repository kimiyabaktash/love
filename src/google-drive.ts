import type { LocalState } from './types'

const DRIVE_SCOPE = 'https://www.googleapis.com/auth/drive.file'
const DATA_FILE = 'us-shared-data.json'
const DRIVE_API = 'https://www.googleapis.com/drive/v3'
const UPLOAD_API = 'https://www.googleapis.com/upload/drive/v3'

declare global {
  interface Window {
    google?: {
      accounts: {
        oauth2: {
          initTokenClient(options: {
            client_id: string
            scope: string
            callback: (response: { access_token?: string; error?: string; expires_in?: number }) => void
            error_callback?: (error: { type?: string; message?: string }) => void
          }): { requestAccessToken(options?: { prompt?: string; login_hint?: string }): void }
        }
      }
    }
  }
}

export type DriveSession = { token: string; email: string; expiresAt: number }

async function waitForGoogleIdentity(timeoutMs = 15000): Promise<void> {
  const startedAt = Date.now()
  while (!window.google?.accounts?.oauth2) {
    if (Date.now() - startedAt >= timeoutMs) {
      throw new Error('کتابخانه ورود گوگل بارگذاری نشد. صفحه را باز نگه دار و دوباره تلاش کن.')
    }
    await new Promise((resolve) => window.setTimeout(resolve, 100))
  }
}

let accessRequestInFlight: Promise<DriveSession> | null = null

export function requestDriveAccess(clientId: string, silent = false, loginHint = ''): Promise<DriveSession> {
  if (accessRequestInFlight) return accessRequestInFlight
  const request = requestDriveAccessOnce(clientId, silent, loginHint)
  accessRequestInFlight = request
  void request.finally(() => { if (accessRequestInFlight === request) accessRequestInFlight = null }).catch(() => undefined)
  return request
}

async function requestDriveAccessOnce(clientId: string, silent: boolean, loginHint: string): Promise<DriveSession> {
  if (!clientId) throw new Error('شناسه OAuth گوگل هنوز در تنظیمات پروژه وارد نشده است.')
  // The GIS script is loaded asynchronously. Wait for it before attempting
  // silent restoration so a fast app startup does not force a manual reconnect.
  await waitForGoogleIdentity()

  return new Promise((resolve, reject) => {
    const client = window.google!.accounts.oauth2.initTokenClient({
      client_id: clientId,
      scope: `openid email profile ${DRIVE_SCOPE}`,
      callback: async (response) => {
        if (response.error || !response.access_token) {
          reject(new Error(response.error || 'اجازه دسترسی به Google Drive دریافت نشد.'))
          return
        }
        try {
          const identityResponse = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', { headers: { Authorization: `Bearer ${response.access_token}` } })
          if (!identityResponse.ok) throw new Error('دریافت ایمیل حساب گوگل ناموفق بود.')
          const identity = await identityResponse.json() as { email?: string; email_verified?: boolean }
          if (!identity.email || !identity.email_verified) throw new Error('ایمیل حساب گوگل تأیید نشده است.')
          resolve({ token: response.access_token, email: identity.email, expiresAt: Date.now() + (response.expires_in ?? 3600) * 1000 })
        } catch (error) { reject(error instanceof Error ? error : new Error('خطا در بررسی حساب گوگل')) }
      },
      error_callback: (error) => reject(new Error(error.message || 'ورود گوگل ناموفق بود.')),
    })
    // `none` forbids account-picker UI during restoration. If Google cannot
    // restore silently, the request fails and the user can reconnect manually.
    client.requestAccessToken(silent
      ? { prompt: 'none', ...(loginHint ? { login_hint: loginHint } : {}) }
      : { prompt: 'select_account' })
  })
}

async function driveRequest<T>(token: string, url: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers)
  headers.set('Authorization', `Bearer ${token}`)
  const response = await fetch(url, { ...init, headers })
  if (!response.ok) {
    const detail = await response.text()
    throw new Error(`Google Drive (${response.status}): ${detail.slice(0, 240)}`)
  }
  if (response.status === 204) return undefined as T
  return response.json() as Promise<T>
}

async function findDataFile(token: string): Promise<string | null> {
  const query = encodeURIComponent(`name='${DATA_FILE}' and mimeType='application/json' and trashed=false`)
  const result = await driveRequest<{ files: Array<{ id: string; modifiedTime: string }> }>(
    token,
    `${DRIVE_API}/files?q=${query}&spaces=drive&orderBy=modifiedTime desc&pageSize=10&fields=files(id,modifiedTime)`,
  )
  return result.files[0]?.id ?? null
}

export async function pullSharedData(token: string): Promise<LocalState | null> {
  const fileId = await findDataFile(token)
  if (!fileId) return null
  return driveRequest<LocalState>(token, `${DRIVE_API}/files/${fileId}?alt=media`)
}

export async function pushSharedData(token: string, data: LocalState): Promise<void> {
  const fileId = await findDataFile(token)
  const body = JSON.stringify({ ...data, lastSyncedAt: new Date().toISOString() })
  if (fileId) {
    const response = await fetch(`${UPLOAD_API}/files/${fileId}?uploadType=media`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body,
    })
    if (!response.ok) throw new Error(`ذخیره در Drive ناموفق بود (${response.status}).`)
    return
  }
  const boundary = 'us-drive-boundary-7MA4YWxk'
  const crlf = String.fromCharCode(13, 10)
  const metadata = { name: DATA_FILE, mimeType: 'application/json', appProperties: { app: 'us-couple' } }
  const multipart = [
    `--${boundary}${crlf}Content-Type: application/json; charset=UTF-8${crlf}${crlf}${JSON.stringify(metadata)}`,
    `--${boundary}${crlf}Content-Type: application/json; charset=UTF-8${crlf}${crlf}${body}`,
    `--${boundary}--`,
  ].join(crlf)
  await driveRequest(token, `${UPLOAD_API}/files?uploadType=multipart&fields=id,name`, {
    method: 'POST',
    headers: { 'Content-Type': `multipart/related; boundary=${boundary}` },
    body: multipart,
  })
}


export async function syncSharedData(token: string, local: LocalState): Promise<LocalState> {
  // Merge records by stable ID so entries created on either phone are retained.
  // Local versions win when the same record ID was edited on both devices.
  const remote = await pullSharedData(token)
  const merge = <T extends { id: string }>(a: T[], b: T[]) => {
    const map = new Map<string, T>()
    b.forEach((item) => map.set(item.id, item))
    a.forEach((item) => map.set(item.id, item))
    return [...map.values()]
  }
  const deletedDreamIds = [...new Set([...(local.deletedDreamIds ?? []), ...(remote?.deletedDreamIds ?? [])])]
  const deletedDreamSet = new Set(deletedDreamIds)
  const deletedMemoryIds = [...new Set([...(local.deletedMemoryIds ?? []), ...(remote?.deletedMemoryIds ?? [])])]
  const deletedMemorySet = new Set(deletedMemoryIds)
  const deletedEventIds = [...new Set([...(local.deletedEventIds ?? []), ...(remote?.deletedEventIds ?? [])])]
  const deletedEventSet = new Set(deletedEventIds)
  const deletedMusicIds = [...new Set([...(local.deletedMusicIds ?? []), ...(remote?.deletedMusicIds ?? [])])]
  const deletedMusicSet = new Set(deletedMusicIds)
  const combined: LocalState = remote ? {
    moods: merge(local.moods, remote.moods ?? []),
    dreams: merge(local.dreams, remote.dreams ?? []).filter((dream) => !deletedDreamSet.has(dream.id)),
    memories: merge(local.memories, remote.memories ?? []).filter((memory) => !deletedMemorySet.has(memory.id)),
    albums: merge(local.albums ?? [], remote.albums ?? []),
    events: merge(local.events ?? [], remote.events ?? []).filter((event) => !deletedEventSet.has(event.id)),
    music: merge(local.music ?? [], remote.music ?? []).filter((track) => !deletedMusicSet.has(track.id)),
    deletedMusicIds,
    deletedDreamIds,
    deletedMemoryIds,
    deletedEventIds,
  } : { ...local, deletedDreamIds, deletedMemoryIds, deletedEventIds, deletedMusicIds }
  await pushSharedData(token, combined)
  return combined
}
