// Letter author filters, relative to the current user: «نامه‌های من» is
// always the current profile and the other chip names the partner (Kimia
// sees «نامه‌های رامین», Ramin sees «نامه‌های کیمیا»). Legacy letters with
// an unknown author are shown as Kimia's in the list, so counting uses
// the same normalisation and no letter disappears from the counters.
export type LetterAuthor = 'Kimia' | 'Ramin'
export type LetterAuthorFilter = 'all' | 'mine' | 'other'

export const letterAuthorOf = (author: string | undefined): LetterAuthor =>
  author === 'Ramin' ? 'Ramin' : 'Kimia'
export const otherProfile = (profile: LetterAuthor): LetterAuthor =>
  profile === 'Kimia' ? 'Ramin' : 'Kimia'

export function letterAuthorMatches(
  author: string | undefined, filter: LetterAuthorFilter, profile: LetterAuthor,
): boolean {
  if (filter === 'all') return true
  const who = letterAuthorOf(author)
  return filter === 'mine' ? who === profile : who === otherProfile(profile)
}

export function letterCounts<T extends { author?: string }>(
  items: T[], profile: LetterAuthor, filter: LetterAuthorFilter,
  isLocked: (item: T) => boolean,
) {
  const mine = items.filter(item => letterAuthorOf(item.author) === profile).length
  const other = items.filter(item => letterAuthorOf(item.author) === otherProfile(profile)).length
  const inFilter = items.filter(item => letterAuthorMatches(item.author, filter, profile))
  return {
    all: items.length, mine, other,
    timeAll: inFilter.length,
    past: inFilter.filter(item => !isLocked(item)).length,
    future: inFilter.filter(item => isLocked(item)).length,
  }
}

// 1.0.354.0 — Model 3 mailboxes (Kimiya's choice): صندوق کیمیا، صندوق
// رامین، صندوق آینده، صندوق دلتنگی. A future-locked letter lives ONLY
// in صندوق آینده (never duplicated in its author's box); once its day
// comes it moves to its author's mailbox. Legacy unknown authors count
// as Kimia, matching how the list renders them.
export type LetterMailbox = 'kimia' | 'ramin' | 'future' | 'longing'

export function letterMailboxOf<T extends { author?: string }>(
  item: T, isLocked: (item: T) => boolean,
): Exclude<LetterMailbox, 'longing'> {
  if (isLocked(item)) return 'future'
  return letterAuthorOf(item.author) === 'Ramin' ? 'ramin' : 'kimia'
}

export function mailboxCounts<T extends { author?: string }>(
  items: T[], isLocked: (item: T) => boolean, longingCount: number,
): Record<LetterMailbox, number> {
  const counts: Record<LetterMailbox, number> = { kimia: 0, ramin: 0, future: 0, longing: longingCount }
  for (const item of items) counts[letterMailboxOf(item, isLocked)]++
  return counts
}
