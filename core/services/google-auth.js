// Google authorization with Google Identity Services. The access token lives in memory only.
// After the first consent, later tokens are requested with no prompt: on page load if the browser allows it,
// otherwise on the next tap anywhere in the app. Nobody types a password, code or token again.
import { GOOGLE_CLIENT_ID } from '../config.js'

const SCOPE = 'https://www.googleapis.com/auth/drive.file'
const GIS = 'https://accounts.google.com/gsi/client'
const MARGIN = 120000

export function createGoogleAuth({ linked, onLinkedChange, onToken }) {
  let token = null, client = null, waiting = null, armed = false

  const configured = () => !!GOOGLE_CLIENT_ID

  function loadScript() {
    if (window.google?.accounts?.oauth2) return Promise.resolve()
    return new Promise((resolve, reject) => {
      const s = Object.assign(document.createElement('script'), { src: GIS, async: true, onload: resolve, onerror: () => reject(new Error('gis')) })
      document.head.append(s)
    })
  }

  async function ensureClient() {
    await loadScript()
    client ??= google.accounts.oauth2.initTokenClient({ client_id: GOOGLE_CLIENT_ID, scope: SCOPE, callback: () => {} })
    return client
  }

  function request(prompt) {
    if (waiting) return waiting
    waiting = ensureClient().then(c => new Promise(resolve => {
      c.callback = r => {
        if (r?.access_token && google.accounts.oauth2.hasGrantedAllScopes(r, SCOPE)) {
          token = { value: r.access_token, expiresAt: Date.now() + (r.expires_in || 3600) * 1000 }
          onLinkedChange(true); onToken()
          resolve(token.value)
        } else resolve(null)
      }
      c.error_callback = () => resolve(null)
      c.requestAccessToken({ prompt })
    })).catch(() => null).finally(() => { waiting = null })
    return waiting
  }

  // Popups need a user gesture: the first tap after a reload quietly renews the grant.
  function armSilentRenewal() {
    if (armed || !linked() || !configured()) return
    armed = true
    const renew = () => { armed = false; removeEventListener('pointerdown', renew, true); removeEventListener('keydown', renew, true); request('') }
    addEventListener('pointerdown', renew, true)
    addEventListener('keydown', renew, true)
  }

  return {
    configured,
    get linked() { return linked() },
    token() {
      if (token && Date.now() < token.expiresAt - MARGIN) return token.value
      token = null
      armSilentRenewal()
      return null
    },
    connect: () => request(linked() ? '' : 'consent'),
    // Load Google's script early so the sign-in popup opens inside the tap that asked for it.
    prepare() { if (configured()) ensureClient().catch(() => {}) },
    tryQuietStart() { if (linked() && configured()) { request(''); armSilentRenewal() } },
    disconnect() {
      if (token && window.google?.accounts?.oauth2) google.accounts.oauth2.revoke(token.value, () => {})
      token = null
      onLinkedChange(false)
    },
    invalidate() { token = null; armSilentRenewal() }
  }
}
