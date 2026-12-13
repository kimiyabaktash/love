import type { MusicTrack } from './types'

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
})

export const musicSearchText = (track: MusicTrack): string =>
  `${track.title} ${track.artist} ${track.mood} ${track.memory} ${track.lyrics ?? ''}`.toLocaleLowerCase()

export const musicMatchesSearch = (track: MusicTrack, query: string): boolean =>
  musicSearchText(track).includes(query.trim().toLocaleLowerCase())
