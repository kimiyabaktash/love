import type { MusicTrack } from '../../types'

// Lyrics are only ever what Kimia or Ramin typed themselves; nothing is
// fetched or guessed. Editing a track preserves its identity and every
// field the form does not touch (id, createdAt, author, favourite, ...).
export type MusicFields = {
  title: string
  artist: string
  mood: string
  memory: string
  link?: string
  lyrics?: string
  sentDate?: string
}

export const cleanLyrics = (value?: string): string | undefined => {
  const cleaned = (value ?? '').replace(/\r\n?/g, '\n').trim()
  return cleaned ? cleaned : undefined
}

export const editMusicTrack = (track: MusicTrack, fields: MusicFields): MusicTrack => ({
  ...track,
  title: fields.title.trim(),
  artist: fields.artist.trim(),
  mood: fields.mood,
  memory: fields.memory.trim(),
  link: fields.link?.trim() ? fields.link.trim() : undefined,
  lyrics: cleanLyrics(fields.lyrics),
  sentDate: fields.sentDate && /^\d{4}-\d{2}-\d{2}$/.test(fields.sentDate) ? fields.sentDate : track.sentDate,
})

export const musicSearchText = (track: MusicTrack): string =>
  `${track.title} ${track.artist} ${track.mood} ${track.memory} ${track.lyrics ?? ''} ${musicSentDateKey(track)}`.toLocaleLowerCase()

export const musicMatchesSearch = (track: MusicTrack, query: string): boolean =>
  musicSearchText(track).includes(query.trim().toLocaleLowerCase())

/** The date the song was sent / the memory belongs to. Records added
 * later for an older song keep their real sent date here, while
 * createdAt stays the internal record-creation time for sync. Legacy
 * records without sentDate fall back to their creation date. */
export const musicSentDateKey = (track: MusicTrack): string =>
  track.sentDate && /^\d{4}-\d{2}-\d{2}$/.test(track.sentDate)
    ? track.sentDate
    : String(track.createdAt ?? '').slice(0, 10)

export const sortMusicBySentDate = (tracks: MusicTrack[]): MusicTrack[] =>
  [...tracks].sort((a, b) =>
    musicSentDateKey(b).localeCompare(musicSentDateKey(a))
    || String(b.createdAt ?? '').localeCompare(String(a.createdAt ?? '')))
