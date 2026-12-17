import type { StickerDef, StickerOwner } from './sticker-manifest'

/* Private cartoon artwork resolution for love cards.
 *
 * The images themselves are never bundled in this public repository.
 * This module only understands the stable ids of artwork that a phone
 * has imported into its private vault (for example
 * kimia-p3-03-hello-faithful) and chooses the matching mood for a card.
 * Emoji remains the fallback until that private artwork is imported. */

export type StickerArtPerson = 'Kimia' | 'Ramin'
export type StickerArtStyle = 'faithful' | 'chibi'
export type StickerMood =
  | 'smile' | 'hello' | 'kiss' | 'hug' | 'heart'
  | 'laugh' | 'missing' | 'sleepy' | 'sulk'

export type KimiaArtPreference = { set: number; style: StickerArtStyle }
export type KimiaArtDescriptor = {
  id: string
  set: number
  mood: StickerMood
  style: StickerArtStyle
}

export const DEFAULT_KIMIA_ART_PREFERENCE: KimiaArtPreference = { set: 3, style: 'faithful' }

const MOODS = new Set<string>(['smile', 'hello', 'kiss', 'hug', 'heart', 'laugh', 'missing', 'sleepy', 'sulk'])

/* Set 1 was prepared before the faithful/chibi suffix became explicit:
 * 00 is the faithful smile, 01-05 are the chibi hello/smile/kiss/hug/heart,
 * 06-09 are the faithful laugh/missing/sulk/sleepy, and 10-16 complete
 * the remaining faithful/chibi pairs. Set 2 starts with a faithful smile
 * (00-cartoon) and a chibi smile (01-chibi); the rest carry their style. */
function inferredStyle(set: number, index: number, mood: StickerMood): StickerArtStyle {
  if (set === 1) {
    if (index === 0) return 'faithful'
    if (index >= 1 && index <= 5) return 'chibi'
    if (index >= 6 && index <= 9) return 'faithful'
  }
  if (set === 2 && index === 0) return 'faithful'
  if (set === 2 && index === 1) return 'chibi'
  return mood === 'sulk' ? 'faithful' : 'faithful'
}

export function parseKimiaArtId(id: string): KimiaArtDescriptor | null {
  const match = id.toLowerCase().match(/^kimia-p([1-9]\d*)-(\d{2})-(.+)$/)
  if (!match) return null
  const set = Number(match[1])
  const index = Number(match[2])
  let rest = match[3]
  let style: StickerArtStyle | null = null
  if (rest.endsWith('-faithful')) { style = 'faithful'; rest = rest.slice(0, -'-faithful'.length) }
  if (rest.endsWith('-chibi')) { style = 'chibi'; rest = rest.slice(0, -'-chibi'.length) }
  const moodName = rest === 'cartoon' || rest === 'chibi'
    ? 'smile'
    : rest === 'heart-hands' ? 'heart' : rest
  if (!MOODS.has(moodName)) return null
  const mood = moodName as StickerMood
  return { id, set, mood, style: style ?? inferredStyle(set, index, mood) }
}

export function isKimiaArtId(id: string): boolean {
  return parseKimiaArtId(id) !== null
}

/** Artwork records are not standalone cards; they decorate existing cards. */
export function isPrivateStickerArtId(id: string): boolean {
  return isKimiaArtId(id) || /^ramin-p[1-9]\d*-\d{2}-/.test(id.toLowerCase()) || /^both-p[1-9]\d*-\d{2}-/.test(id.toLowerCase())
}

export function kimiaArtDescriptors(ids: Iterable<string>): KimiaArtDescriptor[] {
  const byId = new Map<string, KimiaArtDescriptor>()
  for (const id of ids) {
    const descriptor = parseKimiaArtId(id)
    if (descriptor) byId.set(id, descriptor)
  }
  return [...byId.values()]
}

export function availableKimiaArtSets(ids: Iterable<string>): number[] {
  return [...new Set(kimiaArtDescriptors(ids).map((art) => art.set))].sort((a, b) => a - b)
}

export function normalizeKimiaArtPreference(
  value: Partial<KimiaArtPreference> | null | undefined,
  availableSets: number[] = [],
): KimiaArtPreference {
  const style: StickerArtStyle = value?.style === 'chibi' ? 'chibi' : 'faithful'
  const requestedSet = Number(value?.set)
  if (Number.isInteger(requestedSet) && requestedSet > 0
    && (!availableSets.length || availableSets.includes(requestedSet))) {
    return { set: requestedSet, style }
  }
  if (availableSets.includes(DEFAULT_KIMIA_ART_PREFERENCE.set)) {
    return { set: DEFAULT_KIMIA_ART_PREFERENCE.set, style }
  }
  return { set: availableSets[0] ?? DEFAULT_KIMIA_ART_PREFERENCE.set, style }
}

const CARD_MOODS: Record<string, StickerMood> = {
  'ramin-hello-hearts': 'hello',
  'kimia-salam': 'hello',
  'ramin-deltang': 'missing',
  'kimia-deltang': 'missing',
  'ramin-heart': 'heart',
  'kimia-heart': 'heart',
  'both-infinity': 'heart',
  'ramin-laughing': 'laugh',
  'kimia-khande': 'laugh',
  'ramin-thumbs-up': 'smile',
  'ramin-peace': 'hug',
  'kimia-support': 'hug',
  'both-proud': 'smile',
  'both-coffee': 'smile',
  'both-dinner': 'smile',
  'both-video-call': 'hello',
  'ramin-arms-crossed': 'sulk',
  'ramin-thinking': 'missing',
  'ramin-thinking-yellow': 'missing',
  'ramin-thinking-red': 'missing',
  'ramin-barbecue': 'smile',
  'ramin-video-call': 'hello',
  'ramin-coffee-lake': 'smile',
  'ramin-laughing-2': 'laugh',
  'both-video-date': 'hello',
  'both-film-together': 'smile',
  'both-sleep-call': 'sleepy',
  'both-online-game': 'laugh',
  'both-song-together': 'heart',
  'both-memories-share': 'smile',
  'both-virtual-kiss': 'kiss',
  'both-countdown-call': 'missing',
  'both-good-morning': 'hello',
  'both-good-night': 'sleepy',
  'both-voice-note': 'kiss',
  'both-poem-aloud': 'smile',
  'both-plan-trip': 'hello',
  'both-tea-sweets': 'smile',
  'ramin-santur': 'smile',
  'both-chaharmezrab-kimia': 'heart',
  'both-payvar-music': 'smile',
  'both-poetry-calligraphy': 'smile',
  'both-abgoosht': 'smile',
  'both-future-coop': 'heart',
  'both-kawasaki-dream': 'hello',
  'both-dance-video': 'laugh',
  'kimia-qanun': 'heart',
  'kimia-tombak': 'laugh',
  'both-qanun-santur': 'heart',
  'both-tombak-santur': 'laugh',
  'both-dance-traditional': 'laugh',
  'both-play-together': 'smile',
  'both-teach-rhythm': 'laugh',
}

export function stickerCardMood(card: Pick<StickerDef, 'id' | 'category'> & { mood?: string }): StickerMood {
  if (card.mood && MOODS.has(card.mood)) return card.mood as StickerMood
  const mapped = CARD_MOODS[card.id]
  if (mapped) return mapped
  if (card.category === 'greeting') return 'hello'
  if (card.category === 'fun') return 'laugh'
  if (card.category === 'support') return 'hug'
  if (card.category === 'music') return 'laugh'
  if (card.category === 'date') return 'smile'
  return 'heart'
}

/* Pink cards depict Kimia and blue cards depict Ramin. A shared (both)
 * card follows the sender, so Kimia's own artwork appears on shared cards
 * she sends and Ramin's artwork appears on shared cards he sends. */
export function stickerCardArtPerson(
  card: Pick<StickerDef, 'owner'>,
  sender: StickerArtPerson,
): StickerArtPerson {
  if (card.owner === 'Kimia') return 'Kimia'
  if (card.owner === 'Ramin') return 'Ramin'
  return sender
}

const MOOD_FALLBACKS: Record<StickerMood, StickerMood[]> = {
  smile: ['smile', 'hello', 'heart'],
  hello: ['hello', 'smile', 'heart'],
  kiss: ['kiss', 'heart', 'smile'],
  hug: ['hug', 'heart', 'smile'],
  heart: ['heart', 'kiss', 'smile'],
  laugh: ['laugh', 'smile', 'hello'],
  missing: ['missing', 'heart', 'hug', 'smile'],
  sleepy: ['sleepy', 'smile', 'heart'],
  sulk: ['sulk', 'missing', 'smile'],
}

export function resolveKimiaArtId(
  mood: StickerMood,
  ids: Iterable<string>,
  preference: KimiaArtPreference = DEFAULT_KIMIA_ART_PREFERENCE,
): string | null {
  const art = kimiaArtDescriptors(ids)
  if (!art.length) return null
  const normalized = normalizeKimiaArtPreference(preference, availableKimiaArtSets(art.map((item) => item.id)))
  const otherStyle: StickerArtStyle = normalized.style === 'faithful' ? 'chibi' : 'faithful'
  const setOrder = [
    normalized.set,
    ...availableKimiaArtSets(art.map((item) => item.id)).filter((set) => set !== normalized.set),
  ]

  for (const wantedMood of MOOD_FALLBACKS[mood]) {
    for (const set of setOrder) {
      const exact = art.find((item) => item.set === set && item.mood === wantedMood && item.style === normalized.style)
      if (exact) return exact.id
      const other = art.find((item) => item.set === set && item.mood === wantedMood && item.style === otherStyle)
      if (other) return other.id
    }
  }
  return null
}

const RAMIN_MOOD_ART: Record<StickerMood, string[]> = {
  smile: ['ramin-hello-hearts', 'ramin-thumbs-up', 'ramin-heart'],
  hello: ['ramin-hello-hearts', 'ramin-video-call', 'ramin-thumbs-up'],
  kiss: ['ramin-heart', 'ramin-hello-hearts'],
  hug: ['ramin-peace', 'ramin-heart'],
  heart: ['ramin-heart', 'ramin-hello-hearts'],
  laugh: ['ramin-laughing', 'ramin-laughing-2', 'ramin-hello-hearts'],
  missing: ['ramin-heart', 'ramin-thinking', 'ramin-thinking-red', 'ramin-thinking-yellow'],
  sleepy: ['ramin-peace', 'ramin-heart'],
  sulk: ['ramin-arms-crossed', 'ramin-heart'],
}

export function resolveStickerCardArtId(
  card: Pick<StickerDef, 'id' | 'owner' | 'category'>,
  sender: StickerArtPerson,
  ids: Iterable<string>,
  preference: KimiaArtPreference = DEFAULT_KIMIA_ART_PREFERENCE,
  raminPreference: RaminArtPreference = DEFAULT_RAMIN_ART_PREFERENCE,
): string | null {
  const available = new Set(ids)
  const person = stickerCardArtPerson(card, sender)
  const mood = stickerCardMood(card)
  // Shared cards prefer future couple artwork when it exists; until
  // Kimia and Ramin create it, they fall through to the sender's art.
  if (card.owner === 'both') {
    const coupleArt = resolveBothArtId(mood, available)
    if (coupleArt) return coupleArt
  }

  if (person === 'Kimia') {
    return resolveKimiaArtId(mood, available, preference)
      ?? (available.has(card.id) ? card.id : null)
  }

  if (available.has(card.id)) return card.id
  return resolveRaminArtId(mood, available, raminPreference)
}

export function ownerToArtPerson(owner: StickerOwner, sender: StickerArtPerson): StickerArtPerson {
  return stickerCardArtPerson({ owner }, sender)
}

/* Ramin artwork sets: the prepared legacy pack is set 1 / faithful.
 * Future packs named ramin-p<set>-<nn>-<mood>-<style> get their own
 * set/style choice, mirroring Kimia's picker. */
export type RaminArtPreference = { set: number; style: StickerArtStyle }
export const DEFAULT_RAMIN_ART_PREFERENCE: RaminArtPreference = { set: 1, style: 'faithful' }

export type RaminArtDescriptor = { id: string; set: number; mood: StickerMood; style: StickerArtStyle }

export function parseRaminArtId(id: string): RaminArtDescriptor | null {
  const match = id.toLowerCase().match(/^ramin-p([1-9]\d*)-(\d{2})-(.+)$/)
  if (!match) return null
  let rest = match[3]
  let style: StickerArtStyle = 'faithful'
  if (rest.endsWith('-faithful')) rest = rest.slice(0, -'-faithful'.length)
  else if (rest.endsWith('-chibi')) { style = 'chibi'; rest = rest.slice(0, -'-chibi'.length) }
  const moodName = rest === 'heart-hands' ? 'heart' : rest
  if (!MOODS.has(moodName)) return null
  return { id, set: Number(match[1]), mood: moodName as StickerMood, style }
}

export function isRaminArtId(id: string): boolean {
  return parseRaminArtId(id) !== null
}

export function availableRaminArtSets(ids: Iterable<string>): number[] {
  const sets = new Set<number>()
  for (const id of ids) {
    const parsed = parseRaminArtId(id)
    if (parsed) sets.add(parsed.set)
    else if (id.startsWith('ramin-')) sets.add(1)
  }
  return [...sets].sort((a, b) => a - b)
}

export function availableRaminArtStyles(ids: Iterable<string>): StickerArtStyle[] {
  const styles = new Set<StickerArtStyle>()
  for (const id of ids) {
    const parsed = parseRaminArtId(id)
    if (parsed) styles.add(parsed.style)
    else if (id.startsWith('ramin-')) styles.add('faithful')
  }
  return [...styles]
}

export function normalizeRaminArtPreference(
  value: Partial<RaminArtPreference> | null | undefined,
  availableSets: number[] = [],
): RaminArtPreference {
  const style: StickerArtStyle = value?.style === 'chibi' ? 'chibi' : 'faithful'
  const requestedSet = Number(value?.set)
  if (Number.isInteger(requestedSet) && requestedSet > 0
    && (!availableSets.length || availableSets.includes(requestedSet))) {
    return { set: requestedSet, style }
  }
  return { set: availableSets[0] ?? DEFAULT_RAMIN_ART_PREFERENCE.set, style }
}

export function resolveRaminArtId(
  mood: StickerMood,
  ids: Iterable<string>,
  preference: RaminArtPreference = DEFAULT_RAMIN_ART_PREFERENCE,
): string | null {
  const available = new Set(ids)
  const parsed = [...available].map(parseRaminArtId).filter((item): item is RaminArtDescriptor => Boolean(item))
  if (parsed.length) {
    const sets = availableRaminArtSets(available)
    const normalized = normalizeRaminArtPreference(preference, sets)
    const otherStyle: StickerArtStyle = normalized.style === 'faithful' ? 'chibi' : 'faithful'
    const setOrder = [normalized.set, ...sets.filter((set) => set !== normalized.set)]
    for (const wantedMood of MOOD_FALLBACKS[mood]) {
      for (const set of setOrder) {
        const exact = parsed.find((item) => item.set === set && item.mood === wantedMood && item.style === normalized.style)
        if (exact) return exact.id
        const other = parsed.find((item) => item.set === set && item.mood === wantedMood && item.style === otherStyle)
        if (other) return other.id
      }
    }
  }
  for (const candidate of RAMIN_MOOD_ART[mood]) {
    if (available.has(candidate)) return candidate
  }
  return null
}

/* Future couple artwork for shared cards (Kimia + Ramin together).
 * Kimia asked to create these later, so no such image exists yet and
 * none is generated now. The mapping is ready: a future private pack
 * named both-p<set>-<nn>-<mood>-<style> will automatically take over
 * shared cards; until then shared cards use the sender's artwork. */
export type BothArtDescriptor = { id: string; set: number; mood: StickerMood; style: StickerArtStyle }

export function parseBothArtId(id: string): BothArtDescriptor | null {
  const match = id.toLowerCase().match(/^both-p([1-9]\d*)-(\d{2})-(.+)$/)
  if (!match) return null
  let rest = match[3]
  let style: StickerArtStyle = 'faithful'
  if (rest.endsWith('-faithful')) rest = rest.slice(0, -'-faithful'.length)
  else if (rest.endsWith('-chibi')) { style = 'chibi'; rest = rest.slice(0, -'-chibi'.length) }
  const moodName = rest === 'heart-hands' ? 'heart' : rest
  if (!MOODS.has(moodName)) return null
  return { id, set: Number(match[1]), mood: moodName as StickerMood, style }
}

export function isBothArtId(id: string): boolean {
  return parseBothArtId(id) !== null
}

export function resolveBothArtId(mood: StickerMood, ids: Iterable<string>): string | null {
  const parsed = [...ids].map(parseBothArtId).filter((item): item is BothArtDescriptor => Boolean(item))
  for (const wantedMood of MOOD_FALLBACKS[mood]) {
    const exact = parsed.find((item) => item.mood === wantedMood)
    if (exact) return exact.id
  }
  return null
}
