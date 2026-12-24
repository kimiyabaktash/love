Kimia.define("tabs/music/model", (exports, get, session) => {
"use strict";

exports.useModel = useModel;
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
  const [musicTitle, setMusicTitle] = ViewState.state('');
  const [musicArtist, setMusicArtist] = ViewState.state('');
  const [musicMood, setMusicMood] = ViewState.state('عاشقانه');
  const [musicMemory, setMusicMemory] = ViewState.state('');
  const [musicLink, setMusicLink] = ViewState.state('');
  const [musicLyrics, setMusicLyrics] = ViewState.state('');
  const [musicDate, setMusicDate] = ViewState.state(() => _helpers.localDateKey(new Date()));
  const [musicEditingId, setMusicEditingId] = ViewState.state(null);
  const [musicFormOpen, setMusicFormOpen] = ViewState.state(false);
  const [openLyricsId, setOpenLyricsId] = ViewState.state(null);
  const [musicSearch, setMusicSearch] = ViewState.state('');
  const [musicMoodFilter, setMusicMoodFilter] = ViewState.state('all');
  const [tasteTab, setTasteTab] = ViewState.state('music');
  const [mediaTitle, setMediaTitle] = ViewState.state('');
  const [mediaNote, setMediaNote] = ViewState.state('');
  const [mediaFilter, setMediaFilter] = ViewState.state('همه');
  const [mediaFormOpen, setMediaFormOpen] = ViewState.state(false);
  const [mediaEditingId, setMediaEditingId] = ViewState.state(null);
  const musicMoods = ['عاشقانه', 'دلتنگی', 'آرامش', 'خاطره‌انگیز', 'امید', 'شادی', 'سفر', 'سایر'];
  const visibleMusic = _musicLyrics.sortMusicBySentDate(((_data$music = data.music) !== null && _data$music !== void 0 ? _data$music : []).filter(track => (musicMoodFilter === 'all' || track.mood === musicMoodFilter) && _musicLyrics.musicMatchesSearch(track, musicSearch)));
  const resetMusicForm = () => {
    setMusicTitle('');
    setMusicArtist('');
    setMusicMood('عاشقانه');
    setMusicMemory('');
    setMusicLink('');
    setMusicLyrics('');
    setMusicDate(_helpers.localDateKey(new Date()));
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
    setMusicDate(_musicLyrics.musicSentDateKey(track) || _helpers.localDateKey(new Date()));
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
    // Only the song title is required; artist and memory are optional.
    if (!musicTitle.trim()) return;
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
          music: ((_current$music = current.music) !== null && _current$music !== void 0 ? _current$music : []).map(track => track.id === musicEditingId ? _musicLyrics.editMusicTrack(track, fields) : track)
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
            lyrics: _musicLyrics.cleanLyrics(musicLyrics),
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
  // Film/series/book form: closed by default behind its own add
  // button; editing from the card ⋮ menu opens it with the item.
  const resetMediaForm = () => {
    setMediaTitle('');
    setMediaNote('');
    setMediaEditingId(null);
    setMediaFormOpen(false);
  };
  const startAddMedia = () => {
    setMediaEditingId(null);
    setMediaTitle('');
    setMediaNote('');
    setMediaFormOpen(true);
  };
  const startEditMedia = item => {
    setMediaEditingId(item.id);
    setMediaTitle(item.title || '');
    setMediaNote(item.note || '');
    setMediaFormOpen(true);
    window.setTimeout(() => {
      var _document$getElementB3;
      (_document$getElementB3 = document.getElementById('taste-media-form')) === null || _document$getElementB3 === void 0 || _document$getElementB3.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });
    }, 60);
  };
  const saveMedia = () => {
    if (!mediaTitle.trim()) return;
    if (mediaEditingId) {
      // Edit touches title/note only; ticket data stays as it was.
      setData(old => ({
        ...old,
        sharedMedia: (old.sharedMedia || []).map(x => x.id === mediaEditingId ? {
          ...x,
          title: mediaTitle.trim(),
          note: mediaNote.trim()
        } : x)
      }));
    } else {
      setData(old => ({
        ...old,
        sharedMedia: [{
          id: crypto.randomUUID(),
          kind: tasteTab,
          title: mediaTitle.trim(),
          status: 'در نوبت',
          note: mediaNote.trim(),
          kimiaRating: 0,
          kimiaNote: '',
          raminRating: 0,
          raminNote: '',
          createdAt: new Date().toISOString()
        }, ...(old.sharedMedia || [])]
      }));
    }
    resetMediaForm();
  };
  const deleteMedia = id => {
    setData(old => ({
      ...old,
      sharedMedia: (old.sharedMedia || []).filter(x => x.id !== id)
    }));
    if (mediaEditingId === id) resetMediaForm();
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
    mediaFormOpen,
    mediaEditingId,
    startAddMedia,
    startEditMedia,
    resetMediaForm,
    saveMedia,
    deleteMedia,
    musicMoods,
    visibleMusic,
    resetMusicForm,
    startEditMusic,
    addMusicTrack,
    deleteMusicTrack
  };
}

})
