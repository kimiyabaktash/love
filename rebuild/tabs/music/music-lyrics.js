Kimia.define("tabs/music/music-lyrics", (exports, get, session) => {
"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.sortMusicBySentDate = exports.musicSentDateKey = exports.musicSearchText = exports.musicMatchesSearch = exports.editMusicTrack = exports.cleanLyrics = void 0;
// Lyrics are only ever what Kimia or Ramin typed themselves; nothing is
// fetched or guessed. Editing a track preserves its identity and every
// field the form does not touch (id, createdAt, author, favourite, ...).

const cleanLyrics = value => {
  const cleaned = (value !== null && value !== void 0 ? value : '').replace(/\r\n?/g, '\n').trim();
  return cleaned ? cleaned : undefined;
};
exports.cleanLyrics = cleanLyrics;
const editMusicTrack = (track, fields) => {
  var _fields$link;
  return {
    ...track,
    title: fields.title.trim(),
    artist: fields.artist.trim(),
    mood: fields.mood,
    memory: fields.memory.trim(),
    link: (_fields$link = fields.link) !== null && _fields$link !== void 0 && _fields$link.trim() ? fields.link.trim() : undefined,
    lyrics: cleanLyrics(fields.lyrics),
    sentDate: fields.sentDate && /^\d{4}-\d{2}-\d{2}$/.test(fields.sentDate) ? fields.sentDate : track.sentDate
  };
};
exports.editMusicTrack = editMusicTrack;
const musicSearchText = track => {
  var _track$lyrics;
  return `${track.title} ${track.artist} ${track.mood} ${track.memory} ${(_track$lyrics = track.lyrics) !== null && _track$lyrics !== void 0 ? _track$lyrics : ''} ${musicSentDateKey(track)}`.toLocaleLowerCase();
};
exports.musicSearchText = musicSearchText;
const musicMatchesSearch = (track, query) => musicSearchText(track).includes(query.trim().toLocaleLowerCase());

/** The date the song was sent / the memory belongs to. Records added
 * later for an older song keep their real sent date here, while
 * createdAt stays the internal record-creation time for sync. Legacy
 * records without sentDate fall back to their creation date. */
exports.musicMatchesSearch = musicMatchesSearch;
const musicSentDateKey = track => {
  var _track$createdAt;
  return track.sentDate && /^\d{4}-\d{2}-\d{2}$/.test(track.sentDate) ? track.sentDate : String((_track$createdAt = track.createdAt) !== null && _track$createdAt !== void 0 ? _track$createdAt : '').slice(0, 10);
};
exports.musicSentDateKey = musicSentDateKey;
const sortMusicBySentDate = tracks => [...tracks].sort((a, b) => {
  var _b$createdAt, _a$createdAt;
  return musicSentDateKey(b).localeCompare(musicSentDateKey(a)) || String((_b$createdAt = b.createdAt) !== null && _b$createdAt !== void 0 ? _b$createdAt : '').localeCompare(String((_a$createdAt = a.createdAt) !== null && _a$createdAt !== void 0 ? _a$createdAt : ''));
});
exports.sortMusicBySentDate = sortMusicBySentDate;

})
