// Native local preferences are isolated from the original application.
const values = new Map()
export const skySession = {
  getItem(key) { return values.get(key) ?? (typeof window!=='undefined'?window.KimiaLocal?.pref('sky:'+key):null) ?? null },
  setItem(key, serialized) { values.set(key, serialized);if(typeof window!=='undefined')window.KimiaLocal?.setPref('sky:'+key,serialized) }
}
export const records = { letters: [], memories: [], stickerSends: [] }
export const favorites = new Set()
