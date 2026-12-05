// Generates src/theme-ramin.css from src/styles.css: every pink/purple colour is
// shifted to the light blue/green range, scoped under html.theme-ramin. Rules that belong
// to Kimia (kimia / cycle / period selectors) are left untouched so they stay pink.
// Run: node scripts/make-ramin-theme.mjs
import fs from 'node:fs'
import postcss from 'postcss'

const src = fs.readFileSync(new URL('../src/styles.css', import.meta.url), 'utf8')
const KEEP = /kimia|cycle|period|quote-card/i

function hexToRgb(hex) {
  let h = hex.slice(1)
  if (h.length === 3 || h.length === 4) h = [...h].map((c) => c + c).join('')
  const n = parseInt(h.slice(0, 6), 16)
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255, a: h.length === 8 ? h.slice(6) : '' }
}
function rgbToHsl(r, g, b) {
  r /= 255; g /= 255; b /= 255
  const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2
  if (max === min) return [0, 0, l]
  const d = max - min, s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
  let h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4
  return [h * 60, s, l]
}
function hslToRgb(h, s, l) {
  const k = (n) => (n + h / 30) % 12, a = s * Math.min(l, 1 - l)
  const f = (n) => Math.round(255 * (l - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1))))
  return [f(0), f(8), f(4)]
}
// pink/magenta/purple/lavender (hue 235..360 and 0..15) → blue/green 155..215
function shift(r, g, b) {
  const [h, s, l] = rgbToHsl(r, g, b)
  if (s < 0.06) return null
  const inRange = h >= 235 || h <= 15
  if (!inRange) return null
  const hh = h <= 15 ? h + 360 : h // 235..375
  const nh = 215 - ((hh - 235) / 140) * 60
  return hslToRgb(nh, Math.min(1, s * 1.05), l)
}
const toHex = (n) => n.toString(16).padStart(2, '0')
function transform(value) {
  let changed = false
  let out = value.replace(/#[0-9a-fA-F]{3,8}\b/g, (m) => {
    if (![4, 5, 7, 9].includes(m.length)) return m
    const { r, g, b, a } = hexToRgb(m)
    const c = shift(r, g, b); if (!c) return m
    changed = true
    return '#' + c.map(toHex).join('') + (m.length === 5 ? toHex(parseInt(m[4] + m[4], 16)) : a)
  })
  out = out.replace(/rgba?\(\s*(\d+)[ ,]+(\d+)[ ,]+(\d+)([^)]*)\)/g, (m, r, g, b, rest) => {
    const c = shift(+r, +g, +b); if (!c) return m
    changed = true
    return `rgba(${c.join(',')}${rest.includes('/') ? ',' + rest.split('/')[1].trim() : rest})`
  })
  out = out.replace(/hsla?\(\s*([\d.]+)(deg)?[ ,]+([\d.]+)%[ ,]+([\d.]+)%([^)]*)\)/g, (m, h, _d, s, l, rest) => {
    const [r, g, b] = hslToRgb(+h, +s / 100, +l / 100)
    const c = shift(r, g, b); if (!c) return m
    changed = true
    return `rgba(${c.join(',')}${rest.replace('/', ',')})`
  })
  return changed ? out : null
}
function scope(selector) {
  return selector.split(',').map((sel) => {
    const t = sel.trim()
    if (t === ':root' || t === 'html') return 'html.theme-ramin'
    if (t.startsWith('html')) return 'html.theme-ramin' + t.slice(4)
    if (/^body\b/.test(t)) return 'html.theme-ramin ' + t
    // Elements belonging to Kimia (any class containing "kimia") keep the pink look.
    const guard = ':not([class*=kimia]):not([class*=kimia] *)'
    const pseudo = t.search(/::|:(before|after|placeholder|-webkit)/)
    const scoped = pseudo >= 0 ? t.slice(0, pseudo) + guard + t.slice(pseudo) : t + guard
    return 'html.theme-ramin ' + scoped
  }).join(',')
}

const root = postcss.parse(src)
const out = postcss.root()
root.walkRules((rule) => {
  if (rule.parent?.type === 'atrule' && /keyframes/i.test(rule.parent.name)) return
  if (KEEP.test(rule.selector)) return
  const decls = []
  rule.walkDecls((decl) => { const v = transform(decl.value); if (v) decls.push(postcss.decl({ prop: decl.prop, value: v, important: decl.important })) })
  if (!decls.length) return
  const scoped = postcss.rule({ selector: scope(rule.selector) })
  decls.forEach((d) => scoped.append(d))
  if (rule.parent?.type === 'atrule') {
    const at = postcss.atRule({ name: rule.parent.name, params: rule.parent.params })
    at.append(scoped); out.append(at)
  } else out.append(scoped)
})
const sharedFortuneOverrides = "\n/* Hafez is shared: force the exact same Lavender Love fortune card on Ramin's profile. */\nhtml.theme-ramin .home-fortune-card:not([class*=kimia]):not([class*=kimia] *){\n  background:radial-gradient(circle at 92% 7%,rgba(255,255,255,.22),transparent 32%),linear-gradient(118deg,#9b72cf 0%,#bd8bce 52%,#e9a8c8 100%)!important;\n  box-shadow:0 12px 30px rgba(105,58,151,.18),inset 0 1px 0 rgba(255,255,255,.2)!important;\n  color:#fff!important;\n}\nhtml.theme-ramin .home-fortune-card:not([class*=kimia]):not([class*=kimia] *) :is(h1,h2,h3,h4,p,span,small,strong){color:#fff!important}\nhtml.theme-ramin .home-fortune-refresh:not([class*=kimia]):not([class*=kimia] *){color:#76519a!important;background:#fff!important;border:1px solid rgba(255,255,255,.72)!important}\nhtml.theme-ramin .home-fortune-save:not([class*=kimia]):not([class*=kimia] *){color:#fff!important;background:rgba(255,255,255,.16)!important;border:1px solid rgba(255,255,255,.55)!important}\n"
const finalOverrides = "\n/* 1.0.49.0 — shared Hafez card and dispute contrast hardening. */\nhtml.theme-ramin body .home-welcome-banner.home-hafiz-banner.home-fortune-card,\nhtml.theme-ramin body .home-fortune-card {\n  background: radial-gradient(circle at 92% 7%,rgba(255,255,255,.22),transparent 32%),linear-gradient(118deg,#9b72cf 0%,#bd8bce 52%,#e9a8c8 100%) !important;\n  box-shadow: 0 12px 30px rgba(105,58,151,.18),inset 0 1px 0 rgba(255,255,255,.2) !important;\n  color: #fff !important;\n}\nhtml.theme-ramin body .home-fortune-card :is(h1,h2,h3,h4,p,span,small,strong,div) { color:#fff !important; }\nhtml.theme-ramin body .home-fortune-card .home-fortune-refresh { color:#76519a !important;background:#fff !important;border:1px solid rgba(255,255,255,.8) !important; }\nhtml.theme-ramin body .home-fortune-card .home-fortune-save { color:#fff !important;background:rgba(255,255,255,.18) !important;border:1px solid rgba(255,255,255,.65) !important; }\nhtml.theme-ramin body .home-fortune-card button { text-shadow:none !important; }\n\n.couple-fun .dispute-section,\n.couple-fun .dispute-form,\n.couple-fun .dispute-card { background-color:#fff !important; color:#40334D !important; border-color:#DCCBEA !important; }\n.couple-fun .dispute-form { background:linear-gradient(145deg,#F8F3FC,#F1EAF8) !important; }\n.couple-fun .dispute-section :is(h1,h2,h3,h4,p,strong,label,span,small) { color:#493957 !important; }\n.couple-fun .dispute-section .kimia-opinion,\n.couple-fun .dispute-section .kimia-opinion :is(b,span) { background-color:#FCEAF4 !important; color:#963D72 !important; }\n.couple-fun .dispute-section .ramin-opinion,\n.couple-fun .dispute-section .ramin-opinion :is(b,span) { background-color:#F0EAF8 !important; color:#674B88 !important; }\n.couple-fun .dispute-section textarea,\n.couple-fun .dispute-section input,\n.couple-fun .dispute-section select { background:#fff !important;color:#40334D !important;border:1px solid #CDB9E0 !important; }\n.couple-fun .dispute-section :is(textarea,input,select)::placeholder { color:#8B7B99 !important;opacity:1 !important; }\n.couple-fun .dispute-section button { color:#60427F !important; }\n.couple-fun .dispute-section button:is(.active,[aria-selected=\"true\"],[aria-pressed=\"true\"],.selected) { background:#704C98 !important;color:#fff !important;border-color:#704C98 !important; }\n"
fs.writeFileSync(new URL('../src/theme-ramin.css', import.meta.url), '/* Generated by scripts/make-ramin-theme.mjs — do not edit by hand. */\n' + out.toString() + '\n' + sharedFortuneOverrides + finalOverrides + '\n')
console.log('rules:', out.nodes.length)
