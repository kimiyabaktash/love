// Field validation shared by every collection. Returns {ok, value, error}.
export function cleanText(value, { required = false, max = 2000 } = {}) {
  const text = typeof value === 'string' ? value.trim() : ''
  if (required && !text) return { ok: false, error: 'required' }
  if (text.length > max) return { ok: false, error: 'too-long' }
  return { ok: true, value: text }
}

export function cleanNumber(value, { required = false, min = -1e12, max = 1e12 } = {}) {
  if (value === '' || value == null) return required ? { ok: false, error: 'required' } : { ok: true, value: null }
  const n = Number(String(value).replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/,/g, ''))
  if (!Number.isFinite(n) || n < min || n > max) return { ok: false, error: 'number' }
  return { ok: true, value: n }
}

export function cleanUrl(value) {
  const text = typeof value === 'string' ? value.trim() : ''
  if (!text) return { ok: true, value: '' }
  try {
    const url = new URL(text)
    return url.protocol === 'https:' || url.protocol === 'http:' ? { ok: true, value: url.href } : { ok: false, error: 'url' }
  } catch { return { ok: false, error: 'url' } }
}
