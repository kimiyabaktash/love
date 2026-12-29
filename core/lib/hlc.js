// Hybrid logical clock: "ms:counter:device", padded so plain string comparison gives a total order.
const pad = (n, w) => String(n).padStart(w, '0')
export const encode = (ms, counter, device) => `${pad(ms, 15)}:${pad(counter, 5)}:${device}`

export function decode(stamp) {
  if (!stamp) return { ms: 0, counter: 0 }
  const [ms, counter] = stamp.split(':')
  return { ms: Number(ms), counter: Number(counter) }
}

// Next stamp for a local change. A wrong device clock cannot move time backwards.
export function tick(last, now, device) {
  const l = decode(last)
  const ms = Math.max(now, l.ms)
  return encode(ms, ms === l.ms ? l.counter + 1 : 0, device)
}

// Advance after seeing a remote stamp, so later local changes sort after it.
export function receive(last, remote, now, device) {
  const l = decode(last), r = decode(remote)
  const ms = Math.max(now, l.ms, r.ms)
  const counter = ms === l.ms && ms === r.ms ? Math.max(l.counter, r.counter) + 1 : ms === l.ms ? l.counter + 1 : ms === r.ms ? r.counter + 1 : 0
  return encode(ms, counter, device)
}

