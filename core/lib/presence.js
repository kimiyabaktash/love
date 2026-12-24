Kimia.define("lib/presence", (exports, get, session) => {
"use strict";
// 1.0.353.0 — last-seen presence («رامین و کیمیا کی توی اپ بودند»).
// Each phone stamps its own profile's last-seen time into synced state;
// merge keeps the newest per person. No server/push: it travels with
// Drive sync, so «آنلاین» means "seen in the app recently as of the
// last sync", never a live socket. The stamp is refreshed on entry,
// on return to the app and every two minutes while it is open, and
// rides the regular sync (upload at most every four minutes, download
// at most every three), so the online window covers that cadence.

const PRESENCE_ONLINE_MS = 10 * 60 * 1000;
const PRESENCE_STAMP_MS = 2 * 60 * 1000;
// Stamp only the device owner's own profile; the partner's stamp is
// never touched here, and an unknown profile changes nothing.
function stampPresence(data, profile, iso) {
  if (!data || typeof data !== 'object') return data;
  if (profile !== 'Kimia' && profile !== 'Ramin') return data;
  if (typeof iso !== 'string' || !Number.isFinite(new Date(iso).getTime())) return data;
  const current = data.presence && typeof data.presence === 'object' ? data.presence : {};
  if (current[profile] === iso) return data;
  return { ...data, presence: { ...current, [profile]: iso } };
}
function mergePresence(a, b) {
  const out = {};
  for (const person of ['Kimia', 'Ramin']) {
    const candidates = [a === null || a === void 0 ? void 0 : a[person], b === null || b === void 0 ? void 0 : b[person]].filter(v => typeof v === 'string' && Number.isFinite(new Date(v).getTime()));
    if (candidates.length) out[person] = candidates.sort((x, y) => new Date(y).getTime() - new Date(x).getTime())[0];
  }
  return out;
}
function isOnlinePresence(iso, nowMs) {
  if (!iso) return false;
  const t = new Date(iso).getTime();
  return Number.isFinite(t) && nowMs - t >= 0 && nowMs - t <= PRESENCE_ONLINE_MS;
}
const faDigits = v => String(v).replace(/[0-9]/g, d => '۰۱۲۳۴۵۶۷۸۹'[+d]);

// «آخرین بار …» friendly relative text in the viewer's timezone.
function lastSeenText(iso, nowMs, fa) {
  if (!iso || !Number.isFinite(new Date(iso).getTime())) return fa ? 'هنوز ثبت نشده' : 'not recorded yet';
  const then = new Date(iso);
  const minutes = Math.max(0, Math.floor((nowMs - then.getTime()) / 60000));
  const clock = new Intl.DateTimeFormat(fa ? 'fa-IR' : 'en-CA', {
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23'
  }).format(then);
  if (minutes < 1) return fa ? 'همین حالا' : 'just now';
  if (minutes < 60) return fa ? faDigits(minutes) + ' دقیقه پیش' : minutes + ' min ago';
  const dayKey = d => new Intl.DateTimeFormat('en-CA', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).format(d);
  const today = dayKey(new Date(nowMs));
  const yesterday = dayKey(new Date(nowMs - 86400000));
  if (dayKey(then) === today) return fa ? 'امروز ساعت ' + clock : 'today at ' + clock;
  if (dayKey(then) === yesterday) return fa ? 'دیروز ساعت ' + clock : 'yesterday at ' + clock;
  const date = new Intl.DateTimeFormat(fa ? 'fa-IR' : 'en-CA', {
    day: 'numeric',
    month: 'long',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23'
  }).format(then);
  return date;
}

// Explicit clock in a named city, so the partner's last-seen time can
// be read in both Tehran and Regina whatever phone shows it.
function presenceClockText(iso, fa, timeZone) {
  if (!iso || !Number.isFinite(new Date(iso).getTime())) return '';
  return new Intl.DateTimeFormat(fa ? 'fa-IR' : 'en-CA', {
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
    timeZone
  }).format(new Date(iso));
}

Object.assign(exports, { PRESENCE_ONLINE_MS, PRESENCE_STAMP_MS, stampPresence, mergePresence, isOnlinePresence, lastSeenText, presenceClockText })
})
