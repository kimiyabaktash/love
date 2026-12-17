// 1.0.354.0 — «فال امروز ما» records, kept OUT of letters at Kimiya's
// request («داخل نامه نره»). Before this version the home fal card saved
// the day's poem as a letter titled «فال حافظ» / "Hafez fortune"; those
// legacy letters migrate here during normalization, deduped by
// date+poem, so nothing is lost and no fal stays inside the mailboxes.
// A record's id is deterministic (fal-<date>-<poemIndex>) so both phones
// recording the same day merge into one record instead of duplicating.
import { HAFEZ_FALS } from './hafez-fal.js'
import type { FalRecord, LoveLetter } from './types'

export const falRecordId = (date: string, poemIndex: number): string =>
  `fal-${date}-${poemIndex}`

export const makeFalRecord = (
  date: string, poemIndex: number, author: 'Kimia' | 'Ramin', createdAt: string,
): FalRecord => {
  const poem = HAFEZ_FALS[poemIndex]
  return {
    id: falRecordId(date, poemIndex), date, poemIndex,
    poemFa: poem.fa, poemEn: poem.en,
    reflectionFa: poem.reflectionFa, reflectionEn: poem.reflectionEn,
    author, createdAt,
  }
}

const falKey = (r: FalRecord): string =>
  r.date + '|' + (r.poemIndex !== undefined ? 'i' + r.poemIndex : r.poemFa.trim())

/** One record per date+poem (earliest kept), newest day first. */
export function dedupeFalRecords(records: FalRecord[]): FalRecord[] {
  const byKey = new Map<string, FalRecord>()
  for (const r of records) {
    if (!r.date || !r.poemFa.trim()) continue
    const key = falKey(r)
    const prev = byKey.get(key)
    if (!prev || (r.createdAt && (!prev.createdAt || r.createdAt < prev.createdAt))) byKey.set(key, r)
  }
  return [...byKey.values()].sort((a, b) =>
    b.date.localeCompare(a.date) || (b.createdAt ?? '').localeCompare(a.createdAt ?? ''))
}

/**
 * A legacy letter is a saved fal only when its title is exactly the old
 * save-button title AND its body starts with a known fal poem — a
 * personal letter that merely mentions Hafez stays a letter.
 */
export function falRecordFromLetter(letter: LoveLetter): FalRecord | null {
  const title = (letter.title ?? '').trim()
  if (title !== 'فال حافظ' && title !== 'Hafez fortune') return null
  const body = (letter.body ?? '').trim()
  const poemIndex = HAFEZ_FALS.findIndex((p) => body.startsWith(p.fa) || body.startsWith(p.en))
  if (poemIndex < 0) return null
  const date = (letter.date || letter.createdAt || '').slice(0, 10)
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return null
  return makeFalRecord(date, poemIndex, letter.author === 'Ramin' ? 'Ramin' : 'Kimia',
    letter.createdAt || date + 'T12:00:00.000Z')
}

/** Split letters into kept letters + migrated fal records (merged/deduped). */
export function migrateFalLetters(
  letters: LoveLetter[], existing: FalRecord[],
): { letters: LoveLetter[]; falRecords: FalRecord[] } {
  const kept: LoveLetter[] = []
  const migrated: FalRecord[] = []
  for (const letter of letters) {
    const fal = falRecordFromLetter(letter)
    if (fal) migrated.push(fal)
    else kept.push(letter)
  }
  return { letters: kept, falRecords: dedupeFalRecords([...existing, ...migrated]) }
}
