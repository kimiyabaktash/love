// Letter boxes and time-capsule locking.
export const ENVELOPES = [['envelope-everyday.webp', 'پاکت روزمره'], ['envelope-future.webp', 'پاکت آینده'], ['envelope-kimia.webp', 'پاکت صورتی'], ['envelope-ramin.webp', 'پاکت آبی'],
  ...Array.from({ length: 39 }, (_, i) => [`envelope-model-${i + 25}.webp`, `مدل ${i + 1}`])]

export function isLocked(letter, now = new Date()) {
  return !!letter.openAt && Date.parse(letter.openAt + 'T00:00:00') > now.getTime()
}

export function boxOf(letter, me) {
  if (letter.openAt) return 'future'
  return letter.author === me ? 'mine' : 'theirs'
}

export function counts(letters, me) {
  const c = { all: letters.length, mine: 0, theirs: 0, future: 0 }
  for (const l of letters) c[boxOf(l, me)]++
  return c
}
