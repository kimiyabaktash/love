Kimia.define("tabs/music/model", (exports, get, session) => {
"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.useModel = useModel;
var _react = get("react");
var _helpers = get("app/helpers");
var _musicLyrics = get("tabs/music/music-lyrics");
function useModel(props) {
  var _data$music;
  const {
    profile,
    language,
    tr,
    data,
    setData
  } = props;
  const [musicTitle, setMusicTitle] = (0, _react.useState)('');
  const [musicArtist, setMusicArtist] = (0, _react.useState)('');
  const [musicMood, setMusicMood] = (0, _react.useState)('عاشقانه');
  const [musicMemory, setMusicMemory] = (0, _react.useState)('');
  const [musicLink, setMusicLink] = (0, _react.useState)('');
  const [musicLyrics, setMusicLyrics] = (0, _react.useState)('');
  const [musicDate, setMusicDate] = (0, _react.useState)(() => (0, _helpers.localDateKey)(new Date()));
  const [musicEditingId, setMusicEditingId] = (0, _react.useState)(null);
  const [musicFormOpen, setMusicFormOpen] = (0, _react.useState)(false);
  const [openLyricsId, setOpenLyricsId] = (0, _react.useState)(null);
  const [musicSearch, setMusicSearch] = (0, _react.useState)('');
  const [musicMoodFilter, setMusicMoodFilter] = (0, _react.useState)('all');
  const [tasteTab, setTasteTab] = (0, _react.useState)('music');
  const [mediaTitle, setMediaTitle] = (0, _react.useState)('');
  const [mediaNote, setMediaNote] = (0, _react.useState)('');
  const [mediaFilter, setMediaFilter] = (0, _react.useState)('همه');
  const musicMoods = ['عاشقانه', 'دلتنگی', 'آرامش', 'خاطره‌انگیز', 'امید', 'شادی', 'سفر', 'سایر'];
  const visibleMusic = (0, _musicLyrics.sortMusicBySentDate)(((_data$music = data.music) !== null && _data$music !== void 0 ? _data$music : []).filter(track => (musicMoodFilter === 'all' || track.mood === musicMoodFilter) && (0, _musicLyrics.musicMatchesSearch)(track, musicSearch)));
  const resetMusicForm = () => {
    setMusicTitle('');
    setMusicArtist('');
    setMusicMood('عاشقانه');
    setMusicMemory('');
    setMusicLink('');
    setMusicLyrics('');
    setMusicDate((0, _helpers.localDateKey)(new Date()));
    setMusicEditingId(null);
    setMusicFormOpen(false);
  };
  const startEditMusic = (track, focusLyrics = false) => {
    var _track$link, _track$lyrics;
    setMusicFormOpen(true);
    setMusicEditingId(track.id);
    setMusicTitle(track.title);
    setMusicArtist(track.artist);
    setMusicMood(track.mood || 'عاشقانه');
    setMusicMemory(track.memory);
    setMusicLink((_track$link = track.link) !== null && _track$link !== void 0 ? _track$link : '');
    setMusicLyrics((_track$lyrics = track.lyrics) !== null && _track$lyrics !== void 0 ? _track$lyrics : '');
    setMusicDate((0, _musicLyrics.musicSentDateKey)(track) || (0, _helpers.localDateKey)(new Date()));
    window.setTimeout(() => {
      var _document$getElementB, _document$getElementB2;
      (_document$getElementB = document.getElementById('music-form')) === null || _document$getElementB === void 0 || _document$getElementB.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });
      if (focusLyrics) (_document$getElementB2 = document.getElementById('music-lyrics-field')) === null || _document$getElementB2 === void 0 || _document$getElementB2.focus();
    }, 60);
  };
  const addMusicTrack = () => {
    if (!musicTitle.trim() || !musicArtist.trim() || !musicMemory.trim()) return;
    const rawLink = musicLink.trim();
    let safeLink;
    if (rawLink) {
      try {
        const parsed = new URL(rawLink);
        if (parsed.protocol === 'https:' || parsed.protocol === 'http:') safeLink = parsed.href;
      } catch {
        return;
      }
    }
    const fields = {
      title: musicTitle,
      artist: musicArtist,
      mood: musicMood,
      memory: musicMemory,
      link: safeLink,
      lyrics: musicLyrics,
      sentDate: musicDate
    };
    if (musicEditingId) {
      setData(current => {
        var _current$music;
        return {
          ...current,
          music: ((_current$music = current.music) !== null && _current$music !== void 0 ? _current$music : []).map(track => track.id === musicEditingId ? (0, _musicLyrics.editMusicTrack)(track, fields) : track)
        };
      });
    } else {
      setData(current => {
        var _current$music2;
        return {
          ...current,
          music: [{
            id: crypto.randomUUID(),
            title: musicTitle.trim(),
            artist: musicArtist.trim(),
            mood: musicMood,
            memory: musicMemory.trim(),
            link: safeLink,
            lyrics: (0, _musicLyrics.cleanLyrics)(musicLyrics),
            sentDate: musicDate,
            author: profile,
            createdAt: new Date().toISOString()
          }, ...((_current$music2 = current.music) !== null && _current$music2 !== void 0 ? _current$music2 : [])]
        };
      });
    }
    setMusicSearch('');
    setMusicMoodFilter('all');
    resetMusicForm();
  };
  const deleteMusicTrack = id => {
    setData(current => {
      var _current$music3, _current$deletedMusic;
      return {
        ...current,
        music: ((_current$music3 = current.music) !== null && _current$music3 !== void 0 ? _current$music3 : []).filter(track => track.id !== id),
        deletedMusicIds: [...new Set([...((_current$deletedMusic = current.deletedMusicIds) !== null && _current$deletedMusic !== void 0 ? _current$deletedMusic : []), id])]
      };
    });
    if (musicEditingId === id) resetMusicForm();
  };
  return {
    language,
    profile,
    tr,
    data,
    setData,
    musicTitle,
    setMusicTitle,
    musicArtist,
    setMusicArtist,
    musicMood,
    setMusicMood,
    musicMemory,
    setMusicMemory,
    musicLink,
    setMusicLink,
    musicLyrics,
    setMusicLyrics,
    musicDate,
    setMusicDate,
    musicEditingId,
    musicFormOpen,
    setMusicFormOpen,
    openLyricsId,
    setOpenLyricsId,
    musicSearch,
    setMusicSearch,
    musicMoodFilter,
    setMusicMoodFilter,
    tasteTab,
    setTasteTab,
    mediaTitle,
    setMediaTitle,
    mediaNote,
    setMediaNote,
    mediaFilter,
    setMediaFilter,
    musicMoods,
    visibleMusic,
    resetMusicForm,
    startEditMusic,
    addMusicTrack,
    deleteMusicTrack
  };
}

})
