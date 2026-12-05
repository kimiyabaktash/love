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
const raminPersonalOverrides = "\n/* 1.0.51.0 — Ramin's personal profile: richer teal, ocean blue and mint identity. */\nhtml.theme-ramin {\n  color:#24464B !important;\n  background:#F4FBFA !important;\n  --pink:#69B58D;\n  --purple:#398F9D;\n  --blue:#65AFC2;\n  --ink:#24464B;\n  --muted:#64858A;\n}\nhtml.theme-ramin body {\n  color:#24464B !important;\n  background:\n    radial-gradient(circle at 8% 0%,#DDF3EC 0,transparent 30rem),\n    radial-gradient(circle at 100% 18%,#DCEFF7 0,transparent 28rem),\n    #F4FBFA !important;\n}\nhtml.theme-ramin .brand-mark:not([class*=kimia]) {\n  background:linear-gradient(135deg,#246D78 0%,#398F9D 52%,#69B58D 100%) !important;\n  box-shadow:0 8px 22px #398F9D40 !important;\n}\nhtml.theme-ramin .brand strong span:not([class*=kimia]),\nhtml.theme-ramin .section-heading .eyebrow:not([class*=kimia]) {color:#398F9D !important}\nhtml.theme-ramin .welcome-card:not(.home-fortune-card):not([class*=kimia]) {\n  background:linear-gradient(118deg,#246D78 0%,#398F9D 54%,#69B58D 100%) !important;\n  box-shadow:0 18px 42px #398F9D38 !important;\n}\nhtml.theme-ramin .feature-card:not([class*=kimia]),\nhtml.theme-ramin .content-card:not([class*=kimia]) {\n  background:linear-gradient(145deg,#FFFFFF 0%,#F0F9F7 100%) !important;\n  border-color:#CFE7E2 !important;\n  box-shadow:0 9px 25px #286E7812 !important;\n}\nhtml.theme-ramin .icon-bubble:not([class*=kimia]),\nhtml.theme-ramin .icon-bubble.blue:not([class*=kimia]),\nhtml.theme-ramin .icon-bubble.lilac:not([class*=kimia]) {\n  background:#DDF2ED !important;color:#287E83 !important;\n}\nhtml.theme-ramin .primary-button:not([class*=kimia]) {\n  background:linear-gradient(110deg,#287E88,#398F9D 55%,#69B58D) !important;\n  color:#fff !important;\n  box-shadow:0 6px 16px #398F9D30 !important;\n}\nhtml.theme-ramin .soft-button:not([class*=kimia]) {\n  background:#E2F3EF !important;color:#286E75 !important;border:1px solid #C3E4DB !important;\n}\nhtml.theme-ramin .text-button:not([class*=kimia]),\nhtml.theme-ramin .big-number:not([class*=kimia]) {color:#287E88 !important}\nhtml.theme-ramin .nav-item.active:not([class*=kimia]) {\n  background:linear-gradient(135deg,#DDF2ED,#E5F2FA) !important;\n  color:#247783 !important;\n}\nhtml.theme-ramin .bottom-nav:not([class*=kimia]) {\n  border-color:#CDE5E0 !important;\n  box-shadow:0 10px 32px #286E781C !important;\n}\nhtml.theme-ramin :is(input,textarea,select):not([class*=kimia]) {\n  border-color:#C9E2DE !important;color:#24464B !important;\n}\nhtml.theme-ramin :is(input,textarea,select):not([class*=kimia]):focus {\n  border-color:#398F9D !important;\n  box-shadow:0 0 0 3px #398F9D20 !important;\n}\nhtml.theme-ramin .calendar-month-nav:not([class*=kimia]),\nhtml.theme-ramin .calendar-selected-date:not([class*=kimia]) {\n  background:linear-gradient(110deg,#E5F4F0,#E8F3F9) !important;\n}\nhtml.theme-ramin .calendar-month-nav strong:not([class*=kimia]),\nhtml.theme-ramin .calendar-selected-date>strong:not([class*=kimia]) {color:#286F79 !important}\nhtml.theme-ramin .calendar-day.selected:not([class*=kimia]) {\n  background:#DDF1EC !important;border-color:#65B5A4 !important;\n  box-shadow:0 3px 12px #398F9D25 !important;\n}\nhtml.theme-ramin .calendar-day.selected strong:not([class*=kimia]) {color:#246D78 !important}\nhtml.theme-ramin .event-dot:not([class*=kimia]) {\n  background:#DDF2ED !important;color:#287E88 !important;\n}\nhtml.theme-ramin .profile-indicator.profile-ramin {\n  background:#DDF2ED !important;color:#246D78 !important;\n  border:1px solid #B8DFD4 !important;\n}\nhtml.theme-ramin .home-dashboard .home-ramin {\n  background:linear-gradient(135deg,#E0F4EE,#E7F4F9) !important;\n  border:1px solid #BFE2D8 !important;\n  border-radius:14px !important;\n  box-shadow:inset 4px 0 0 #398F9D !important;\n}\nhtml.theme-ramin .home-dashboard .home-ramin :is(b,span,small) {color:#286F79 !important}\nhtml.theme-ramin .personal-mood-card.ramin {\n  background:linear-gradient(145deg,#E5F6F0,#E7F3FA) !important;\n  border:1.5px solid #A9D9CC !important;\n  box-shadow:0 12px 28px #398F9D1C !important;\n}\nhtml.theme-ramin .personal-mood-card.ramin .person-dot {background:#398F9D !important}\nhtml.theme-ramin .personal-mood-card.ramin .primary-button {\n  background:linear-gradient(110deg,#287E88,#69B58D) !important;\n}\nhtml.theme-ramin .personal-mood-card.ramin .mood-emoji-picker button.selected {\n  background:#D5EFE7 !important;border-color:#398F9D !important;\n}\nhtml.theme-ramin .personal-mood-card.ramin textarea:focus {\n  border-color:#398F9D !important;box-shadow:0 0 0 3px #398F9D20 !important;\n}\nhtml.theme-ramin .mood-history-row.ramin {\n  background:#E7F5F1 !important;border-color:#C4E5DC !important;\n}\nhtml.theme-ramin .mood-history-row.ramin :is(b,small) {color:#286F79 !important}\n"


const disputePersonalIdentityOverrides = "\n\n/* 1.0.53.0 — Ramin's dispute opinion uses his blue-teal personal identity. */\n.couple-fun .dispute-tab-panel .dispute-editors .ramin-opinion {\n  background:linear-gradient(145deg,#EAF6FB 0%,#E3F3F4 58%,#E4F2EF 100%) !important;\n  border-color:#A9D4DA !important;\n  color:#245F70 !important;\n}\n.couple-fun .dispute-tab-panel .dispute-editors .ramin-opinion > span,\n.couple-fun .dispute-tab-panel .dispute-editors .ramin-opinion strong { color:#245F70 !important; }\n.couple-fun .dispute-tab-panel .dispute-editors .ramin-opinion textarea {\n  background:#FFFFFF !important;color:#24464B !important;border-color:#B8D9DE !important;\n}\n.couple-fun .dispute-tab-panel .dispute-editors .ramin-opinion textarea:focus {\n  border-color:#398F9D !important;box-shadow:0 0 0 3px #398F9D20 !important;\n}\n.couple-fun .dispute-tab-panel .dispute-card .ramin-opinion {\n  background:linear-gradient(145deg,#EAF6FB 0%,#E3F3F4 58%,#E4F2EF 100%) !important;\n  border:1px solid #A9D4DA !important;color:#245F70 !important;\n}\n.couple-fun .dispute-tab-panel .dispute-card .ramin-opinion b,\n.couple-fun .dispute-tab-panel .dispute-card .ramin-opinion :is(span,p,small) { color:#245F70 !important; }\n"

const moodIdentityOverrides = "\n/* Per-person mood identity: each mood keeps its owner's colours on either profile. */\n.home-person-mood.home-kimia{background:linear-gradient(145deg,#FFF1F7,#FBE4F0)!important;border:1px solid #EFC0D8!important;box-shadow:inset 3px 0 0 #D83E91,0 5px 14px #D83E9110!important}\n.home-person-mood.home-kimia .home-person-line>b,.home-person-mood.home-kimia .home-person-line>span{color:#A83270!important}\n.home-person-mood.home-kimia .home-person-line>small{color:#95617D!important}\n.home-person-mood.home-ramin{background:linear-gradient(145deg,#E7F7F1,#E5F2FA)!important;border:1px solid #B9DFD5!important;box-shadow:inset 3px 0 0 #398F9D,0 5px 14px #398F9D12!important}\n.home-person-mood.home-ramin .home-person-line>b,.home-person-mood.home-ramin .home-person-line>span{color:#286F79!important}\n.home-person-mood.home-ramin .home-person-line>small{color:#5E8586!important}\n.personal-mood-card.kimia{background:linear-gradient(145deg,#FFF4F9,#FCE8F2)!important;border:1.5px solid #EABBD3!important;box-shadow:0 10px 26px #D83E9118!important}\n.personal-mood-card.kimia .person-dot{background:#D83E91!important;box-shadow:0 0 0 4px #D83E9118}\n.personal-mood-card.kimia .personal-mood-head strong,.personal-mood-card.kimia .mood-current b{color:#A83270!important}\n.personal-mood-card.kimia .mood-note-label{color:#A83270!important}\n.personal-mood-card.kimia .mood-emoji-picker button.selected{border-color:#D83E91!important;background:#FCE1EF!important;outline:2px solid #D83E9120!important}\n.personal-mood-card.kimia .primary-button{background:linear-gradient(110deg,#D83E91,#A94BC0)!important;color:#fff!important}\n.personal-mood-card.kimia textarea:focus{border-color:#D83E91!important;box-shadow:0 0 0 3px #D83E9118!important}\n.personal-mood-card.ramin{background:linear-gradient(145deg,#E8F7F2,#E8F3FA)!important;border:1.5px solid #B5DDD2!important;box-shadow:0 10px 26px #398F9D18!important}\n.personal-mood-card.ramin .person-dot{background:#398F9D!important;box-shadow:0 0 0 4px #398F9D18}\n.personal-mood-card.ramin .personal-mood-head strong,.personal-mood-card.ramin .mood-current b{color:#286F79!important}\n.personal-mood-card.ramin .mood-note-label{color:#286F79!important}\n.personal-mood-card.ramin .mood-emoji-picker button.selected{border-color:#398F9D!important;background:#DDF2ED!important;outline:2px solid #398F9D20!important}\n.personal-mood-card.ramin .primary-button{background:linear-gradient(110deg,#287E88,#398F9D 55%,#69B58D)!important;color:#fff!important}\n.personal-mood-card.ramin textarea:focus{border-color:#398F9D!important;box-shadow:0 0 0 3px #398F9D20!important}\n.mood-history-row.kimia{background:#FFF4F9;border-radius:11px;border-bottom-color:#F0D3E2}\n.mood-history-row.kimia b{color:#A83270!important}\n.mood-history-row.ramin{background:#EFF8F5;border-radius:11px;border-bottom-color:#CFE8DF}\n.mood-history-row.ramin b{color:#286F79!important}\n.relationship-card{background:linear-gradient(145deg,#FBF7FF 0%,#F1E9FA 58%,#F8ECF5 100%)!important;border:1.5px solid #DCCBEA!important;box-shadow:0 10px 28px #8F70B31A!important}\n.relationship-card .relationship-heading{color:#8B68B1!important}\n.relationship-card .relationship-heading h3,.relationship-card .relationship-chart-head h4{color:#59416F!important}\n.relationship-card .relationship-heading p,.relationship-card .relationship-form label{color:#78668A!important}\n.relationship-card :is(input,textarea,select){background:#fff!important;color:#493957!important;border-color:#D5C3E6!important}\n.relationship-card :is(input,textarea,select):focus{border-color:#9875C4!important;box-shadow:0 0 0 3px #9875C420!important}\n.relationship-card .relationship-range{background:#E8DDF2!important}\n.relationship-card .relationship-range button{color:#73598B!important}\n.relationship-card .relationship-range button.active{background:#9875C4!important;color:#fff!important;box-shadow:0 2px 7px #704C9828!important}\n.relationship-card .relationship-chart{border-bottom-color:#DCCBEA!important}\n.relationship-card .relationship-chart button i{background:linear-gradient(#D69BCB,#9875C4)!important}\n.relationship-card .relationship-chart button.active i{background:linear-gradient(#C93659,#8154AD)!important;box-shadow:0 0 0 3px #EEDFF2!important}\n.relationship-card .relationship-detail{background:#fff!important;color:#59416F!important;border:1px solid #E5D9EF!important}\n.relationship-card .relationship-detail :is(small,p){color:#78668A!important}\n"
fs.writeFileSync(new URL('../src/theme-ramin.css', import.meta.url), '/* Generated by scripts/make-ramin-theme.mjs — do not edit by hand. */\n' + out.toString() + '\n' + sharedFortuneOverrides + finalOverrides + raminPersonalOverrides + moodIdentityOverrides + disputePersonalIdentityOverrides + '\n')
console.log('rules:', out.nodes.length)
