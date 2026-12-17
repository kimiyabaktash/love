// Generates src/styles/theme-ramin.css from src/styles/styles.css: every pink/purple colour is
// shifted to the light blue/green range, scoped under html.theme-ramin. Rules that belong
// to Kimia (kimia / cycle / period selectors) are left untouched so they stay pink.
// Run: node scripts/make-ramin-theme.mjs
import fs from 'node:fs'
import postcss from 'postcss'

const src = fs.readFileSync(new URL('../src/styles/styles.css', import.meta.url), 'utf8')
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
fs.writeFileSync(new URL('../src/styles/theme-ramin.css', import.meta.url), '/* Generated by scripts/make-ramin-theme.mjs — do not edit by hand. */\n' + out.toString() + '\n' + sharedFortuneOverrides + finalOverrides + raminPersonalOverrides + moodIdentityOverrides + disputePersonalIdentityOverrides + '\n')
console.log('rules:', out.nodes.length)


/* 1.0.55.0 final palette, appended deterministically on each build. */
fs.appendFileSync(new URL('../src/styles/theme-ramin.css', import.meta.url), "/* 1.0.55.0 full Ramin sky-blue/cyan coverage */\nhtml.theme-ramin{--pink:#78C7FF;--purple:#83D8E8;--blue:#78C7FF;--ink:#29445F;--muted:#6D8298;color:#29445F!important;background:#F4FAFF!important}\nhtml.theme-ramin body{color:#29445F!important;background:radial-gradient(circle at 8% 0%,#DFF2FF 0,transparent 30rem),radial-gradient(circle at 100% 18%,#DDF8FA 0,transparent 28rem),#F4FAFF!important}\nhtml.theme-ramin .app-shell{color:#29445F!important}\nhtml.theme-ramin .brand-mark{background:linear-gradient(135deg,#438FCB,#78C7FF 55%,#83D8E8)!important}\nhtml.theme-ramin .brand strong span,html.theme-ramin .section-heading .eyebrow,html.theme-ramin .setting-row strong{color:#398DBB!important}\nhtml.theme-ramin .welcome-card:not(.home-fortune-card){background:linear-gradient(118deg,#438FCB,#65B7EC 54%,#83D8E8)!important}\nhtml.theme-ramin .app-shell :is(.feature-card,.content-card,.calendar-card,.music-form,.memory-form,.drive-status-panel,.oauth-field,.account-manual-form,.account-ledger-summary,.relationship-card,.fun-panel,.letter-compose,.letters-panel,.memory-album-card,.music-track,.dream-entry,.entry,.calendar-event,.account-expense-card,.profile-settings-row){background-color:#FFF!important;border-color:#D0E6F5!important}\nhtml.theme-ramin .app-shell :is(.entry,.dream-entry,.calendar-event,.account-expense-card,.music-track,.memory-album-card,.fun-panel,.letter-compose,.letters-panel){background-color:#F3F9FE!important;border-color:#D7EAF6!important}\nhtml.theme-ramin .app-shell :is(h1,h2,h3,h4,h5,h6,strong,b){color:#29445F}\nhtml.theme-ramin .app-shell :is(p,.muted,small,time,label,.today,.empty-state span,.calendar-weekdays,.calendar-day span,.calendar-day small,.music-count,.music-artist,.music-memory,.memory-track-bottom time){color:#6D8298}\nhtml.theme-ramin .app-shell :is(input,textarea,select){color:#29445F!important;background:#FFF!important;border-color:#CDE3F1!important}\nhtml.theme-ramin .app-shell :is(input,textarea,select)::placeholder{color:#8199AD!important;opacity:1}\nhtml.theme-ramin .app-shell :is(input,textarea,select):focus{border-color:#65B7EC!important;box-shadow:0 0 0 3px #65B7EC22!important}\nhtml.theme-ramin .primary-button,html.theme-ramin .app-shell .primary-button{background:linear-gradient(110deg,#438FCB,#65B7EC 58%,#68C9D8)!important;color:#FFF!important}\nhtml.theme-ramin .soft-button,html.theme-ramin .app-shell .soft-button{background:#E6F4FC!important;color:#286E9B!important;border:1px solid #C9E4F5!important}\nhtml.theme-ramin .text-button,html.theme-ramin .big-number{color:#398FC5!important}\nhtml.theme-ramin .nav-item.active{background:linear-gradient(135deg,#E2F3FF,#E1F7F8)!important;color:#287FAE!important}\nhtml.theme-ramin .bottom-nav,html.theme-ramin .top-actions select{background:#FFF!important;border-color:#D0E6F5!important}\nhtml.theme-ramin .icon-bubble,html.theme-ramin .icon-bubble.blue,html.theme-ramin .icon-bubble.lilac{background:#E2F3FF!important;color:#398FC5!important}\nhtml.theme-ramin :is(.calendar-month-nav,.calendar-selected-date,.calendar-range,.calendar-tab.active,.album-tab.active,.music-tab.active,.memory-tab.active){background:linear-gradient(110deg,#E6F4FC,#E2F7F8)!important;border-color:#B9DDF2!important;color:#286F9B!important}\nhtml.theme-ramin .calendar-day.selected{background:#E2F3FF!important;border-color:#79BFE8!important}\nhtml.theme-ramin .calendar-day.selected strong,html.theme-ramin .calendar-month-nav strong,html.theme-ramin .calendar-selected-date>strong{color:#287FAE!important}\nhtml.theme-ramin .event-dot{background:#E2F3FF!important;color:#398FC5!important}\nhtml.theme-ramin .home-fortune-card{background:linear-gradient(118deg,#FF91C8,#D5AAF5 52%,#78C7FF)!important;color:#FFF!important}\nhtml.theme-ramin .home-fortune-card :is(h1,h2,h3,h4,p,span,small,strong,div){color:#FFF!important}\nhtml.theme-ramin .home-person-mood.home-ramin,html.theme-ramin .personal-mood-card.ramin{background:linear-gradient(145deg,#EAF6FF,#E3F7F8)!important;border:1px solid #B8DFF0!important}\nhtml.theme-ramin .home-person-mood.home-ramin :is(b,span),html.theme-ramin .personal-mood-card.ramin :is(strong,b,.mood-note-label){color:#286F9B!important}\nhtml.theme-ramin .personal-mood-card.ramin .person-dot{background:#4A9FDF!important}\nhtml.theme-ramin .personal-mood-card.ramin .primary-button{background:linear-gradient(110deg,#438FCB,#65B7EC 55%,#68C9D8)!important}\nhtml.theme-ramin .home-person-mood.home-kimia,html.theme-ramin .personal-mood-card.kimia{background:linear-gradient(145deg,#FFF1F7,#FBE4F0)!important;border-color:#EFC0D8!important}\nhtml.theme-ramin .home-person-mood.home-kimia :is(b,span),html.theme-ramin .personal-mood-card.kimia :is(strong,b,.mood-note-label){color:#A83270!important}\nhtml.theme-ramin .personal-mood-card.kimia .person-dot{background:#D83E91!important}\nhtml.theme-ramin .mood-history-row.ramin{background:#EAF6FC!important;border-color:#CBE6F2!important}\nhtml.theme-ramin .mood-history-row.ramin b{color:#286F9B!important}\nhtml.theme-ramin .mood-history-row.kimia{background:#FFF4F9!important;border-color:#F0D3E2!important}\nhtml.theme-ramin .mood-history-row.kimia b{color:#A83270!important}\nhtml.theme-ramin .dispute-section .kimia-opinion{background:#FCEAF4!important;border-color:#EFC0D8!important;color:#963D72!important}\nhtml.theme-ramin .dispute-section .ramin-opinion{background:#EAF6FB!important;border-color:#B8D9E5!important;color:#245F70!important}\nhtml.theme-ramin .relationship-card{background:linear-gradient(145deg,#F1F8FE,#EAF4FC)!important;border-color:#C9E2F1!important}\nhtml.theme-ramin .relationship-card :is(input,textarea,select){background:#FFF!important;color:#29445F!important;border-color:#CDE3F1!important}\nhtml.theme-ramin .relationship-card .relationship-range{background:#E2F3FF!important}\nhtml.theme-ramin .relationship-card .relationship-range button.active{background:#438FCB!important;color:#FFF!important}\nhtml.theme-ramin .app-shell :is(.quiz-pack.active,.quiz-options button.selected,.album-tab.active,.wheel-category-tabs button.active){background:#DFF0FC!important;border-color:#70B8E6!important;color:#286F9B!important}\nhtml.theme-ramin .app-shell :is(.progress-fill,.progress-bar>span,.meter-fill,.relationship-chart button i){background:linear-gradient(90deg,#438FCB,#78C7FF,#83D8E8)!important}\n")


/* 1.0.57.0 — Ramin's exact shared pink-to-blue gradient palette, with consistent page headers and dividers. */
fs.appendFileSync(new URL('../src/styles/theme-ramin.css', import.meta.url), String.raw`
html.theme-ramin {
  --pink:#FF91C8; --purple:#D5AAF5; --blue:#78C7FF;
  --ink:#403957; --muted:#756D86;
}
html.theme-ramin body {
  color:#403957 !important;
  background:linear-gradient(135deg,#ffb6d9 0%,#f5b9e9 25%,#d9bafa 50%,#a9d9ff 75%,#83caff 100%) fixed !important;
}
html.theme-ramin .app-shell { color:#403957 !important; }
html.theme-ramin .app-shell :is(h1,h2,h3,h4,h5,h6) { color:#403957; }
html.theme-ramin .brand-mark,
html.theme-ramin .app-shell .primary-button,
html.theme-ramin .app-shell .welcome-card:not(.home-fortune-card),
html.theme-ramin .app-shell .fun-hero {
  background:linear-gradient(90deg,#ff91c8 0%,#f6a9df 25%,#d5aaf5 50%,#a8bafa 75%,#78c7ff 100%) !important;
}
html.theme-ramin .section-heading {
  position:relative;
  padding:12px 15px 13px;
  border:1px solid #DCC9F0 !important;
  border-radius:17px;
  background:linear-gradient(100deg,#FFF0F7 0%,#F7EDFC 48%,#EAF6FF 100%) !important;
  box-shadow:0 5px 16px #A78BC51A !important;
}
html.theme-ramin .section-heading h2,
html.theme-ramin .section-heading .eyebrow { color:#594B70 !important; }
html.theme-ramin .section-heading .today { color:#756D86 !important; }
html.theme-ramin .app-shell :is(.calendar-head,.cycle-section-heading,.fun-section-title,.shared-panel>h4,.music-form h4,.calendar-event-form h4,.calendar-events h4,.calendar-all-events h4) {
  background:linear-gradient(100deg,#FFF0F7 0%,#F7EDFC 48%,#EAF6FF 100%) !important;
  border-color:#DCC9F0 !important;
  color:#594B70 !important;
}
html.theme-ramin .app-shell :is(.calendar-head h3,.cycle-section-heading h3,.fun-section-title h4,.shared-panel>h4,.calendar-event-form h4,.calendar-events h4,.calendar-all-events h4) {
  color:#594B70 !important;
}
html.theme-ramin .app-shell :is(.eyebrow,.cycle-eyebrow,.letters-hero .eyebrow) { color:#9673B6 !important; }
html.theme-ramin .app-shell :is(hr,.setting-row,.calendar-all-events>button,.music-track-bottom,.mood-history-row,.relationship-chart,.cycle-history-item,.calendar-daily-events,.calendar-selected-date .calendar-occasions,.trip-task-row,.letter-card-footer,.fun-section-title,.dispute-tab-panel .fun-section-title) {
  border-color:#D9C7EC !important;
}
html.theme-ramin .app-shell :is(.calendar-selected-date,.calendar-tabs-top,.cycle-tracker,.cycle-entry-form,.shared-form,.backup-tools,.music-form,.letter-compose,.account-manual-form) {
  border-color:#D9C7EC !important;
}
html.theme-ramin .app-shell :is(.calendar-selected-date,.calendar-tabs-top,.cycle-tracker,.shared-form,.backup-tools) {
  background:linear-gradient(120deg,#FFF5FA 0%,#F7F0FC 52%,#EEF8FF 100%) !important;
}
html.theme-ramin .app-shell :is(.calendar-month-nav,.calendar-selected-date,.calendar-tabs-top,.calendar-tab.active,.shared-tabs button.active,.letters-tabs button.active) {
  border-color:#CDB7E7 !important;
}
html.theme-ramin .app-shell :is(.calendar-day.selected,.nav-item.active,.icon-bubble,.soft-button,.event-dot) {
  background:linear-gradient(120deg,#FCEAF4,#F0E9FC 55%,#E5F4FF) !important;
  border-color:#D5C0EA !important;
  color:#66517F !important;
}
html.theme-ramin .app-shell :is(input,textarea,select):focus {
  border-color:#B58BD8 !important;
  box-shadow:0 0 0 3px #D5AAF533 !important;
}
html.theme-ramin .home-fortune-card {
  background:linear-gradient(90deg,#ff91c8 0%,#f6a9df 25%,#d5aaf5 50%,#a8bafa 75%,#78c7ff 100%) !important;
}
`);


/* 1.0.58.0 profile palette correction: keep Ramin's profile and Hafez card blue. */
fs.appendFileSync(new URL('../src/styles/theme-ramin.css', import.meta.url), "\n/* 1.0.58.0 — Ramin is blue-only; Hafez fortune follows the active personal palette. */\nhtml.theme-ramin {\n  --pink:#78C7FF !important; --purple:#83D8E8 !important; --blue:#438FCB !important;\n  --ink:#29445F !important; --muted:#66839B !important;\n  color:#29445F !important; background:#F2F9FF !important;\n}\nhtml.theme-ramin body {\n  color:#29445F !important;\n  background:radial-gradient(circle at 8% 0%,#DFF2FF 0,transparent 30rem),radial-gradient(circle at 100% 18%,#DDF8FA 0,transparent 28rem),#F2F9FF !important;\n}\nhtml.theme-ramin .brand-mark,\nhtml.theme-ramin .app-shell .primary-button,\nhtml.theme-ramin .app-shell .welcome-card:not(.home-fortune-card),\nhtml.theme-ramin .app-shell .fun-hero {\n  background:linear-gradient(110deg,#438FCB 0%,#65B7EC 55%,#78C7FF 100%) !important;\n}\nhtml.theme-ramin .section-heading,\nhtml.theme-ramin .app-shell :is(.calendar-head,.cycle-section-heading,.fun-section-title,.shared-panel>h4,.music-form h4,.calendar-event-form h4,.calendar-events h4,.calendar-all-events h4) {\n  background:linear-gradient(100deg,#EAF6FF 0%,#E5F4FF 55%,#E1F7FA 100%) !important;\n  border-color:#B9DDF2 !important;\n}\nhtml.theme-ramin .section-heading :is(h2,.eyebrow,.today),\nhtml.theme-ramin .app-shell :is(.calendar-head h3,.cycle-section-heading h3,.fun-section-title h4,.shared-panel>h4,.calendar-event-form h4,.calendar-events h4,.calendar-all-events h4) {color:#286F9B !important}\nhtml.theme-ramin .app-shell :is(hr,.setting-row,.calendar-all-events>button,.music-track-bottom,.mood-history-row,.relationship-chart,.cycle-history-item,.calendar-daily-events,.calendar-selected-date .calendar-occasions,.trip-task-row,.letter-card-footer,.fun-section-title,.dispute-tab-panel .fun-section-title) {border-color:#C8E3F5 !important}\nhtml.theme-ramin .app-shell :is(.calendar-selected-date,.calendar-tabs-top,.cycle-tracker,.cycle-entry-form,.shared-form,.backup-tools,.music-form,.letter-compose,.account-manual-form) {border-color:#C8E3F5 !important}\nhtml.theme-ramin .app-shell :is(.calendar-selected-date,.calendar-tabs-top,.cycle-tracker,.shared-form,.backup-tools) {background:linear-gradient(120deg,#F0F8FF 0%,#EAF6FF 55%,#E8F8FB 100%) !important}\nhtml.theme-ramin .app-shell :is(.calendar-month-nav,.calendar-selected-date,.calendar-tabs-top,.calendar-tab.active,.shared-tabs button.active,.letters-tabs button.active,.calendar-day.selected,.nav-item.active,.icon-bubble,.soft-button,.event-dot) {\n  background:linear-gradient(120deg,#E6F4FF,#E4F6FB) !important; border-color:#B9DDF2 !important; color:#286F9B !important;\n}\nhtml.theme-ramin .app-shell :is(input,textarea,select):focus {border-color:#65B7EC !important;box-shadow:0 0 0 3px #78C7FF33 !important}\n\n/* The Hafez card belongs to the active profile: Ramin gets a true blue card. */\nhtml.theme-ramin .home-fortune-card,\nhtml.theme-ramin body .home-welcome-banner.home-hafiz-banner.home-fortune-card {\n  background:radial-gradient(circle at 92% 7%,rgba(255,255,255,.20),transparent 32%),linear-gradient(115deg,#438FCB 0%,#65B7EC 52%,#78C7FF 100%) !important;\n  border:1px solid #A9D7F3 !important;\n  box-shadow:0 12px 30px rgba(56,135,190,.20),inset 0 1px 0 rgba(255,255,255,.2) !important;\n  color:#FFFFFF !important;\n}\nhtml.theme-ramin .home-fortune-card :is(h1,h2,h3,h4,p,span,small,strong,div) {color:#FFFFFF !important}\nhtml.theme-ramin .home-fortune-card .home-fortune-divider {background:rgba(255,255,255,.48) !important;border-color:rgba(255,255,255,.48) !important}\nhtml.theme-ramin .home-fortune-card .home-fortune-refresh {color:#286F9B !important;background:#FFFFFF !important;border:1px solid rgba(255,255,255,.85) !important}\nhtml.theme-ramin .home-fortune-card .home-fortune-save {color:#FFFFFF !important;background:rgba(255,255,255,.16) !important;border:1px solid rgba(255,255,255,.62) !important}\n");

fs.appendFileSync(new URL('../src/styles/theme-ramin.css', import.meta.url), "\n\n/* 1.0.59.0 — header identity stays tied to the profile, even on shared pages. */\nhtml.profile-ramin .topbar .brand .brand-mark {\n  background:linear-gradient(135deg,#438FCB 0%,#65B7EC 55%,#78C7FF 100%) !important;\n  box-shadow:0 7px 20px #438FCB40 !important;\n}\nhtml.profile-kimia .topbar .brand .brand-mark {\n  background:linear-gradient(135deg,#F05AA8 0%,#D56BC5 52%,#B99AEF 100%) !important;\n  box-shadow:0 7px 20px #D56BC540 !important;\n}\n/* Remove the yellow end of the letters hero gradient and keep the section cool-toned. */\nhtml.theme-ramin .app-shell .letters-hero,\nhtml.theme-shared .app-shell .letters-hero {\n  background:linear-gradient(115deg,#FCEAF4 0%,#F0E9FC 52%,#E5F4FF 100%) !important;\n  border:1px solid #E0D4EF !important;\n  box-shadow:0 8px 22px #9876BE16 !important;\n}\nhtml.theme-ramin .app-shell .letters-hero :is(h3,p,.eyebrow),\nhtml.theme-shared .app-shell .letters-hero :is(h3,p,.eyebrow) {color:#594B70 !important}\nhtml.theme-ramin .app-shell .letters-panel,\nhtml.theme-shared .app-shell .letters-panel {background:transparent !important}\nhtml.theme-ramin .app-shell .letters-tabs,\nhtml.theme-shared .app-shell .letters-tabs {\n  background:linear-gradient(110deg,#F4EFFB,#EAF4FF) !important;\n  border-color:#DCCFEA !important;\n}\nhtml.theme-ramin .app-shell .letters-tabs button.active,\nhtml.theme-shared .app-shell .letters-tabs button.active {\n  background:linear-gradient(110deg,#FCEAF4,#F0E9FC 55%,#E5F4FF) !important;\n  border-color:#CDB7E7 !important;color:#66517F !important;\n}\nhtml.theme-ramin .app-shell .letter-compose,\nhtml.theme-shared .app-shell .letter-compose {\n  background:linear-gradient(145deg,#FFFFFF,#F5F1FB 60%,#EFF7FF) !important;\n  border-color:#DCCFEA !important;\n}\nhtml.theme-ramin .app-shell .letter-compose :is(h5,label),\nhtml.theme-shared .app-shell .letter-compose :is(h5,label) {color:#594B70 !important}\nhtml.theme-ramin .app-shell .letter-photo-picker,\nhtml.theme-shared .app-shell .letter-photo-picker {\n  background:#F2F4FC !important;border-color:#D6CDE9 !important;color:#75618E !important;\n}\n/* Ramin's opinion remains blue, including the editor and saved dispute cards. */\n.couple-fun .dispute-tab-panel .dispute-editors .ramin-opinion,\n.couple-fun .dispute-tab-panel .dispute-card .ramin-opinion,\nhtml.theme-ramin .dispute-section .ramin-opinion,\nhtml.theme-shared .dispute-section .ramin-opinion {\n  background:linear-gradient(145deg,#EAF6FF 0%,#E2F1FF 58%,#E4F7FB 100%) !important;\n  border:1px solid #A9D4EF !important;color:#286F9B !important;\n}\n.couple-fun .dispute-tab-panel .dispute-editors .ramin-opinion :is(span,strong,b),\n.couple-fun .dispute-tab-panel .dispute-card .ramin-opinion :is(span,strong,b,p),\nhtml.theme-ramin .dispute-section .ramin-opinion :is(span,strong,b),\nhtml.theme-shared .dispute-section .ramin-opinion :is(span,strong,b) {color:#286F9B !important}\n.couple-fun .dispute-tab-panel .dispute-editors .ramin-opinion textarea,\nhtml.theme-ramin .dispute-section .ramin-opinion textarea,\nhtml.theme-shared .dispute-section .ramin-opinion textarea {\n  background:#FFFFFF !important;color:#29445F !important;border-color:#B9DDF2 !important;\n}\n.couple-fun .dispute-tab-panel .dispute-editors .ramin-opinion textarea:focus,\nhtml.theme-ramin .dispute-section .ramin-opinion textarea:focus,\nhtml.theme-shared .dispute-section .ramin-opinion textarea:focus {\n  border-color:#65B7EC !important;box-shadow:0 0 0 3px #78C7FF33 !important;\n}\n");


// 1.0.61.0 — Ramin's header mark uses blue-first blue/lavender/pink; Hafez stays shared.
fs.appendFileSync(new URL('../src/styles/theme-ramin.css', import.meta.url), "\n\n/* 1.0.61.0 — Ramin header mark: blue dominant with lavender and pink accents. */\nhtml.profile-ramin .topbar .brand .brand-mark {\n  background:linear-gradient(112deg,#438FCB 0%,#65B7EC 48%,#B99AEF 78%,#F05AA8 100%) !important;\n  box-shadow:0 7px 20px #438FCB40 !important;\n}\n/* Hafez is a shared feature: keep Ramin's card identical to Kimia's. */\nhtml.theme-ramin body .home-fortune-card {\n  background:radial-gradient(circle at 92% 7%,rgba(255,255,255,.22),transparent 32%),linear-gradient(118deg,#9b72cf 0%,#bd8bce 52%,#e9a8c8 100%) !important;\n  border:1px solid rgba(255,255,255,.28) !important;\n  box-shadow:0 12px 30px rgba(105,58,151,.18),inset 0 1px 0 rgba(255,255,255,.2) !important;\n  color:#fff !important;\n}\nhtml.theme-ramin body .home-fortune-card :is(h1,h2,h3,h4,p,span,small,strong,div) {color:#fff !important}\nhtml.theme-ramin body .home-fortune-card .home-fortune-refresh {color:#76519a !important;background:#fff !important;border:1px solid rgba(255,255,255,.8) !important}\nhtml.theme-ramin body .home-fortune-card .home-fortune-save {color:#fff !important;background:rgba(255,255,255,.18) !important;border:1px solid rgba(255,255,255,.65) !important}\n");


/* 1.0.63.0 — Ramin Home refined to match Kimia's clean layout, with a royal-blue/indigo identity. */
fs.appendFileSync(new URL('../src/styles/theme-ramin.css', import.meta.url), String.raw`
html.theme-ramin body {
  background:linear-gradient(180deg,#F0F9FF 0%,#F5F3FF 100%) fixed !important;
}
html.theme-ramin .app-shell:has(.home-dashboard) {
  padding-bottom:calc(164px + env(safe-area-inset-bottom)) !important;
}
html.theme-ramin .home-page-heading {
  display:flex !important;
  flex-direction:column !important;
  align-items:flex-start !important;
  justify-content:flex-start !important;
  gap:0 !important;
  padding:0 !important;
  margin:29px 2px 15px !important;
  border:0 !important;
  border-radius:0 !important;
  background:transparent !important;
  box-shadow:none !important;
}
html.theme-ramin .home-page-heading h2 {
  margin:0 !important;
  color:#1E293B !important;
}
html.theme-ramin .home-page-heading .today {
  display:block !important;
  margin-top:5px !important;
  color:#64748B !important;
}
html.theme-ramin .app-shell :is(.section-heading h2,.home-dashboard .card-title span:last-child) {
  color:#1E293B;
}
html.theme-ramin .app-shell :is(.today,.section-heading .today,.home-dashboard .muted) {
  color:#64748B !important;
}
html.theme-ramin .topbar .brand .brand-mark {
  background:#DBEAFE !important;
  color:#2563EB !important;
  border:1px solid #93C5FD !important;
  box-shadow:0 7px 20px rgba(37,99,235,.14) !important;
}
html.profile-ramin .topbar .profile-indicator.profile-ramin {
  background:#DBEAFE !important;
  color:#2563EB !important;
  border:1px solid #93C5FD !important;
}
html.theme-ramin .home-fortune-card {
  background:linear-gradient(112deg,#38BDF8 0%,#3B82F6 52%,#6366F1 100%) !important;
  border:1px solid rgba(255,255,255,.24) !important;
  border-radius:24px !important;
  box-shadow:0 12px 28px rgba(59,130,246,.25) !important;
  color:#FFFFFF !important;
}
html.theme-ramin .home-fortune-card .home-fortune-watermark {
  color:rgba(255,255,255,.12) !important;
  opacity:1 !important;
}
html.theme-ramin .home-fortune-card :is(h1,h2,h3,h4,p,span,small,strong,div) {
  color:#FFFFFF !important;
}
html.theme-ramin .home-fortune-card .home-fortune-refresh {
  background:#FFFFFF !important;
  color:#2563EB !important;
  border:1px solid #FFFFFF !important;
  box-shadow:0 4px 12px rgba(30,64,175,.12) !important;
}
html.theme-ramin .home-fortune-card .home-fortune-refresh svg {
  color:#2563EB !important;
}
html.theme-ramin .home-fortune-card .home-fortune-save {
  background:rgba(255,255,255,.22) !important;
  color:#FFFFFF !important;
  border:1px solid rgba(255,255,255,.45) !important;
  backdrop-filter:blur(10px) !important;
}
html.theme-ramin .home-fortune-card .home-fortune-save svg {
  color:#FFFFFF !important;
}
html.theme-ramin .home-dashboard .home-ramin {
  background:#EFF6FF !important;
  border:1px solid #BFDBFE !important;
  border-radius:14px !important;
  box-shadow:inset 4px 0 0 #2563EB !important;
}
html.theme-ramin .home-dashboard .home-ramin .home-person-line :is(b,span) {
  color:#2563EB !important;
}
html.theme-ramin .home-dashboard .home-ramin .home-person-line small {
  color:#64748B !important;
}
html.theme-ramin .nav-item.active {
  background:#DBEAFE !important;
  border:1px solid #93C5FD !important;
  color:#2563EB !important;
}
html.theme-ramin .nav-item.active svg {
  color:#2563EB !important;
}
html.theme-ramin .home-mood-card .soft-button {
  background:#2563EB !important;
  color:#FFFFFF !important;
  border:1px solid #2563EB !important;
  box-shadow:0 6px 16px rgba(37,99,235,.2) !important;
}
html.theme-ramin .home-mood-card .soft-button svg {
  color:#FFFFFF !important;
}
html.theme-ramin .home-dashboard .home-kimia {
  background:#FDF2F8 !important;
  border-color:#EC4899 !important;
  box-shadow:inset 4px 0 0 #EC4899,0 5px 14px rgba(236,72,153,.08) !important;
}
`);

fs.appendFileSync(new URL('../src/styles/theme-ramin.css', import.meta.url), "\n/* Keep the main Home and brand headings charcoal for clean contrast. */\nhtml.theme-ramin .topbar .brand strong,\nhtml.theme-ramin .topbar .brand strong span { color:#1E293B !important; }\n");


/* 1.0.64.0 — Ramin's mood page uses his own royal-blue theme. */
fs.appendFileSync(new URL('../src/styles/theme-ramin.css', import.meta.url), String.raw`
html.theme-ramin body{
  background:linear-gradient(180deg,#F0F9FF 0%,#F5F3FF 100%) fixed !important;
}
html.theme-ramin .mood-dashboard-heading>span{color:#2563EB!important}
html.theme-ramin .personal-mood-card.ramin{
  background:rgba(255,255,255,.92)!important;
  border:1.5px solid #BFDBFE!important;
  box-shadow:0 10px 26px rgba(37,99,235,.09)!important;
}
html.theme-ramin .personal-mood-card.ramin .person-dot{
  background:#2563EB!important;
  box-shadow:0 0 0 4px rgba(37,99,235,.12)!important;
}
html.theme-ramin .personal-mood-card.ramin .personal-mood-head strong,
html.theme-ramin .personal-mood-card.ramin .mood-current b,
html.theme-ramin .personal-mood-card.ramin .mood-note-label{color:#1E40AF!important}
html.theme-ramin .personal-mood-card.ramin .mood-emoji-picker button.selected{
  border:1.5px solid #2563EB!important;
  background:#EFF6FF!important;
  box-shadow:0 0 0 3px rgba(37,99,235,.12)!important;
}
html.theme-ramin .personal-mood-card.ramin .primary-button{
  background:linear-gradient(135deg,#38BDF8 0%,#2563EB 60%,#4F46E5 100%)!important;
  color:#FFFFFF!important;
  box-shadow:0 8px 20px rgba(37,99,235,.22)!important;
}
html.theme-ramin .personal-mood-card.ramin textarea:focus{
  border-color:#2563EB!important;
  box-shadow:0 0 0 3px rgba(37,99,235,.12)!important;
}
`);


fs.appendFileSync(new URL('../src/styles/theme-ramin.css', import.meta.url), String.raw`

/* 1.0.65.0 — final Ramin theme layer. This is also checked into the active CSS
   entry point so dev, preview and production builds render the same palette. */
html.theme-ramin{
  --pink:#2563EB!important;--purple:#4F46E5!important;--blue:#38BDF8!important;
  --ink:#1E293B!important;--muted:#64748B!important;color:#1E293B!important;
  background:#F0F9FF!important;
}
html.theme-ramin body{
  color:#1E293B!important;
  background:linear-gradient(180deg,#F0F9FF 0%,#F5F3FF 100%) fixed!important;
}
html.theme-ramin .app-shell.home-view{
  padding-bottom:calc(180px + env(safe-area-inset-bottom))!important;
}
@media(max-width:650px){
  html.theme-ramin .app-shell.home-view{padding-bottom:calc(220px + env(safe-area-inset-bottom))!important}
}
html.theme-ramin .app-shell.home-view .home-page-heading{
  display:flex!important;flex-direction:column!important;align-items:flex-start!important;justify-content:flex-start!important;
  gap:0!important;padding:0!important;margin:29px 2px 15px!important;
  border:0!important;outline:0!important;border-radius:0!important;background:transparent!important;box-shadow:none!important;
}
html.theme-ramin .app-shell.home-view .home-page-heading h2{margin:0!important;color:#1E293B!important}
html.theme-ramin .app-shell.home-view .home-page-heading .today{display:block!important;margin-top:5px!important;color:#64748B!important}
html.theme-ramin .app-shell.home-view :is(.section-heading h2,.home-dashboard .card-title span:last-child){color:#1E293B!important}
html.theme-ramin .topbar .brand .brand-mark,
html.profile-ramin .topbar .profile-indicator.profile-ramin{
  background:#DBEAFE!important;color:#2563EB!important;border:1px solid #93C5FD!important;
  box-shadow:0 7px 20px rgba(37,99,235,.14)!important;
}
html.theme-ramin .home-fortune-card{
  background:linear-gradient(112deg,#38BDF8 0%,#3B82F6 52%,#6366F1 100%)!important;
  border:1px solid rgba(255,255,255,.3)!important;border-radius:24px!important;
  box-shadow:0 12px 30px rgba(37,99,235,.24)!important;color:#FFFFFF!important;
}
html.theme-ramin body .home-fortune-card :is(h1,h2,h3,h4,p,span,small,strong,div){color:#FFFFFF!important}
html.theme-ramin .home-fortune-card .home-fortune-watermark{color:rgba(255,255,255,.14)!important}
html.theme-ramin .home-fortune-card .home-fortune-divider{background:rgba(255,255,255,.48)!important;border-color:rgba(255,255,255,.48)!important}
html.theme-ramin .home-fortune-card .home-fortune-refresh{
  background:#FFFFFF!important;color:#2563EB!important;border:1px solid #FFFFFF!important;
  box-shadow:0 4px 12px rgba(30,64,175,.12)!important;
}
html.theme-ramin .home-fortune-card .home-fortune-refresh svg{color:#2563EB!important}
html.theme-ramin .home-fortune-card .home-fortune-save{
  background:rgba(255,255,255,.20)!important;color:#FFFFFF!important;border:1px solid rgba(255,255,255,.58)!important;
  backdrop-filter:blur(10px)!important;
}
html.theme-ramin .home-fortune-card .home-fortune-save svg{color:#FFFFFF!important}
html.theme-ramin .app-shell :is(.nav-item.active,.calendar-tab.active,.shared-tabs button.active,.letters-tabs button.active){
  background:#DBEAFE!important;border:1px solid #93C5FD!important;color:#2563EB!important;
}
html.theme-ramin .app-shell :is(.nav-item.active,.calendar-tab.active,.shared-tabs button.active,.letters-tabs button.active) svg{color:#2563EB!important}
html.theme-ramin .app-shell .home-dashboard .home-ramin{
  background:#EFF6FF!important;border:1px solid #BFDBFE!important;border-radius:14px!important;
  box-shadow:inset 4px 0 0 #2563EB!important;
}
html.theme-ramin .app-shell .home-dashboard .home-ramin .home-person-line :is(b,span){color:#2563EB!important}
html.theme-ramin .app-shell .home-dashboard .home-ramin .home-person-line small{color:#64748B!important}
html.theme-ramin body .mood-dashboard-heading>span{color:#2563EB!important}
html.theme-ramin body .personal-mood-card.ramin{
  background:linear-gradient(145deg,#FFFFFF 0%,#EFF6FF 100%)!important;
  border:1.5px solid #BFDBFE!important;border-radius:20px!important;
  box-shadow:0 10px 26px rgba(37,99,235,.10)!important;
}
html.theme-ramin body .personal-mood-card.ramin .person-dot{
  background:#2563EB!important;box-shadow:0 0 0 4px rgba(37,99,235,.12)!important;
}
html.theme-ramin body .personal-mood-card.ramin .personal-mood-head strong,
html.theme-ramin body .personal-mood-card.ramin .mood-current b,
html.theme-ramin body .personal-mood-card.ramin .mood-note-label{color:#1E40AF!important}
html.theme-ramin body .personal-mood-card.ramin .mood-emoji-picker button.selected{
  border:1.5px solid #2563EB!important;background:#DBEAFE!important;color:#1D4ED8!important;
  box-shadow:0 0 0 3px rgba(37,99,235,.13)!important;outline:0!important;
}
html.theme-ramin body .personal-mood-card.ramin .primary-button{
  background:linear-gradient(135deg,#38BDF8 0%,#2563EB 60%,#4F46E5 100%)!important;
  color:#FFFFFF!important;border:0!important;box-shadow:0 8px 20px rgba(37,99,235,.23)!important;
}
html.theme-ramin body .personal-mood-card.ramin textarea:focus{
  border-color:#2563EB!important;box-shadow:0 0 0 3px rgba(37,99,235,.13)!important;
}
html.theme-ramin body .mood-history-row.ramin{
  background:#EFF6FF!important;border-color:#BFDBFE!important;
}
html.theme-ramin body .mood-history-row.ramin :is(b,small){color:#1E40AF!important}
`);
