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
          }): { requestAccessToken(options?: { prompt?: string }): void }
        }
      }
    }
  }
}

export function requestDriveAccess(clientId: string): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!window.google?.accounts?.oauth2) {
      reject(new Error('کتابخانه ورود گوگل بارگذاری نشده است. اتصال اینترنت را بررسی کنید.'))
      return
    }
    if (!clientId) {
      reject(new Error('شناسه OAuth گوگل هنوز در تنظیمات پروژه وارد نشده است.'))
      return
    }
    const client = window.google.accounts.oauth2.initTokenClient({
      client_id: clientId,
      scope: DRIVE_SCOPE,
      callback: (response) => {
        if (response.error || !response.access_token) {
          reject(new Error(response.error || 'اجازه دسترسی به Google Drive دریافت نشد.'))
          return
        }
        resolve(response.access_token)
      },
      error_callback: (error) => reject(new Error(error.message || 'ورود گوگل ناموفق بود.')),
    })
    client.requestAccessToken({ prompt: 'select_account' })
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
