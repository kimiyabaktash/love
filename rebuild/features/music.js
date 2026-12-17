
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

Kimia.define("tabs/music/screen", (exports, get, session) => {
"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.default = MusicTab;
var _lucideReact = get("icons");
var _DualDatePicker = _interopRequireDefault(get("components/DualDatePicker"));
var _MusicPlayer = _interopRequireDefault(get("components/MusicPlayer"));
var _OverflowMenu = _interopRequireDefault(get("components/OverflowMenu"));
var _SectionArt = _interopRequireDefault(get("components/SectionArt"));
var _model = get("tabs/music/model");
var _dateCalendar = get("lib/date-calendar");
var _musicLink = get("tabs/music/music-link");
var _musicLyrics = get("tabs/music/music-lyrics");
var _jsxRuntime = get("jsx");
function _interopRequireDefault(e) { return e && e.__esModule ? e : { default: e }; }
function MusicTab(props) {
  var _data$music, _data$music2, _data$sharedMedia, _data$sharedMedia2;
  const {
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
  } = (0, _model.useModel)(props);
  return (0, _jsxRuntime.jsxs)("section", {
    className: "content-card music-library taste-library",
    children: [(0, _jsxRuntime.jsx)(_SectionArt.default, {
      kind: "library"
    }), (0, _jsxRuntime.jsxs)("div", {
      className: "taste-page-head",
      children: [(0, _jsxRuntime.jsxs)("div", {
        className: "music-intro",
        children: [(0, _jsxRuntime.jsx)("span", {
          className: "music-icon",
          children: (0, _jsxRuntime.jsx)(_lucideReact.Sparkles, {
            size: 22
          })
        }), (0, _jsxRuntime.jsxs)("div", {
          children: [(0, _jsxRuntime.jsx)("h3", {
            children: tr('کتابخانه‌ی عشق', 'Love Library')
          }), (0, _jsxRuntime.jsx)("p", {
            className: "muted",
            children: tr('آهنگ‌ها، فیلم‌ها، سریال‌ها و کتاب‌هایی که بخشی از دنیای دونفره‌مان هستند.', 'Music, films, series and books that make up our shared world.')
          })]
        })]
      }), (0, _jsxRuntime.jsxs)("div", {
        className: "taste-tabs",
        role: "tablist",
        "aria-label": tr('دسته‌بندی سلیقه مشترک', 'Shared taste categories'),
        children: [(0, _jsxRuntime.jsxs)("button", {
          role: "tab",
          "aria-selected": tasteTab === 'music',
          className: tasteTab === 'music' ? 'active' : '',
          onClick: () => setTasteTab('music'),
          children: ["\u266B ", tr('موسیقی', 'Music')]
        }), (0, _jsxRuntime.jsxs)("button", {
          role: "tab",
          "aria-selected": tasteTab === 'فیلم',
          className: tasteTab === 'فیلم' ? 'active' : '',
          onClick: () => setTasteTab('فیلم'),
          children: ["\uD83C\uDFAC ", tr('فیلم', 'Films')]
        }), (0, _jsxRuntime.jsxs)("button", {
          role: "tab",
          "aria-selected": tasteTab === 'سریال',
          className: tasteTab === 'سریال' ? 'active' : '',
          onClick: () => setTasteTab('سریال'),
          children: ["\uD83D\uDCFA ", tr('سریال', 'Series')]
        }), (0, _jsxRuntime.jsxs)("button", {
          role: "tab",
          "aria-selected": tasteTab === 'کتاب',
          className: tasteTab === 'کتاب' ? 'active' : '',
          onClick: () => setTasteTab('کتاب'),
          children: ["\uD83D\uDCDA ", tr('کتاب', 'Books')]
        })]
      })]
    }), tasteTab === 'music' && (0, _jsxRuntime.jsxs)(_jsxRuntime.Fragment, {
      children: [(0, _jsxRuntime.jsxs)("div", {
        className: "music-intro",
        children: [(0, _jsxRuntime.jsx)("span", {
          className: "music-icon",
          children: (0, _jsxRuntime.jsx)(_lucideReact.Music2, {
            size: 22
          })
        }), (0, _jsxRuntime.jsxs)("div", {
          children: [(0, _jsxRuntime.jsx)("h3", {
            children: tr('موسیقی مشترک ما', 'Our shared music')
          }), (0, _jsxRuntime.jsx)("p", {
            className: "muted",
            children: tr('آهنگ‌هایی که با شنیدنشان یاد هم می‌افتیم؛ هر ترانه، خاطره‌ی کوچکی از دنیای دونفره‌مان است.', 'Songs that remind us of each other; every melody is a small memory from our shared world.')
          })]
        })]
      }), (0, _jsxRuntime.jsxs)("div", {
        className: "music-tools",
        children: [(0, _jsxRuntime.jsxs)("label", {
          className: "music-search",
          children: [(0, _jsxRuntime.jsx)("span", {
            children: tr('جستجو', 'Search')
          }), (0, _jsxRuntime.jsxs)("span", {
            className: "music-search-box",
            children: [(0, _jsxRuntime.jsx)("input", {
              value: musicSearch,
              onChange: e => setMusicSearch(e.target.value),
              placeholder: tr('نام آهنگ، هنرمند، خاطره یا متن آهنگ…', 'Song, artist, memory or lyrics…')
            }), musicSearch && (0, _jsxRuntime.jsx)("button", {
              type: "button",
              className: "music-search-clear",
              "aria-label": tr('پاک کردن جستجو', 'Clear search'),
              onClick: () => setMusicSearch(''),
              children: "\xD7"
            })]
          })]
        }), (0, _jsxRuntime.jsxs)("label", {
          className: "music-filter",
          children: [(0, _jsxRuntime.jsx)("span", {
            children: tr('فیلتر حس‌وحال', 'Filter by mood')
          }), (0, _jsxRuntime.jsxs)("select", {
            value: musicMoodFilter,
            onChange: e => setMusicMoodFilter(e.target.value),
            children: [(0, _jsxRuntime.jsx)("option", {
              value: "all",
              children: tr('همهٔ حس‌وحال‌ها', 'All moods')
            }), musicMoods.map(mood => (0, _jsxRuntime.jsx)("option", {
              value: mood,
              children: language === 'fa' ? mood : {
                'عاشقانه': 'Romantic',
                'دلتنگی': 'Longing',
                'آرامش': 'Calm',
                'خاطره‌انگیز': 'Nostalgic',
                'امید': 'Hopeful',
                'شادی': 'Joyful',
                'سفر': 'Travel',
                'سایر': 'Other'
              }[mood]
            }, mood))]
          })]
        })]
      }), !musicFormOpen && (0, _jsxRuntime.jsx)("button", {
        type: "button",
        className: "music-add-toggle",
        "aria-expanded": musicFormOpen,
        "aria-controls": "music-form",
        onClick: () => setMusicFormOpen(true),
        children: tr('ثبت آهنگ تازه 🎵', 'Add a new song 🎵')
      }), musicFormOpen && (0, _jsxRuntime.jsxs)("div", {
        className: "music-form",
        id: "music-form",
        children: [(0, _jsxRuntime.jsx)("h4", {
          children: musicEditingId ? tr('ویرایش آهنگ', 'Edit song') : tr('ثبت یک آهنگ تازه', 'Add a song')
        }), (0, _jsxRuntime.jsxs)("div", {
          className: "music-privacy",
          children: ["\u2661 ", tr('فقط نام و لینک آهنگ ذخیره می‌شود؛ فایلی آپلود نمی‌شود و پخش داخل همین کارت انجام می‌شود.', 'Only the song name and link are stored; nothing is uploaded and playback happens inside the card.')]
        }), (0, _jsxRuntime.jsxs)("label", {
          children: [tr('نام آهنگ', 'Song title'), (0, _jsxRuntime.jsx)("input", {
            value: musicTitle,
            onChange: e => setMusicTitle(e.target.value),
            placeholder: tr('نام آهنگ', 'Song title')
          })]
        }), (0, _jsxRuntime.jsxs)("label", {
          children: [tr('هنرمند / آهنگساز', 'Artist / Composer'), (0, _jsxRuntime.jsx)("input", {
            value: musicArtist,
            onChange: e => setMusicArtist(e.target.value),
            placeholder: tr('نام هنرمند یا آهنگساز', 'Artist or composer')
          })]
        }), (0, _jsxRuntime.jsxs)("label", {
          children: [tr('حس‌وحال', 'Mood'), (0, _jsxRuntime.jsx)("select", {
            value: musicMood,
            onChange: e => setMusicMood(e.target.value),
            children: musicMoods.map(mood => (0, _jsxRuntime.jsx)("option", {
              value: mood,
              children: language === 'fa' ? mood : {
                'عاشقانه': 'Romantic',
                'دلتنگی': 'Longing',
                'آرامش': 'Calm',
                'خاطره‌انگیز': 'Nostalgic',
                'امید': 'Hopeful',
                'شادی': 'Joyful',
                'سفر': 'Travel',
                'سایر': 'Other'
              }[mood]
            }, mood))
          })]
        }), (0, _jsxRuntime.jsxs)("label", {
          children: [tr('خاطرهٔ مشترک ما از این آهنگ', 'Our shared memory of this song'), (0, _jsxRuntime.jsx)("textarea", {
            value: musicMemory,
            onChange: e => setMusicMemory(e.target.value),
            placeholder: tr('این آهنگ ما را یاد کدام لحظه می‌اندازد؟', 'Which moment does this song remind us of?')
          })]
        }), (0, _jsxRuntime.jsxs)("label", {
          children: [tr('متن آهنگ (اختیاری)', 'Song lyrics (optional)'), (0, _jsxRuntime.jsx)("textarea", {
            id: "music-lyrics-field",
            className: "music-lyrics-input",
            value: musicLyrics,
            onChange: e => setMusicLyrics(e.target.value),
            placeholder: tr('متن آهنگ را اینجا بنویس یا بچسبان؛ خط‌بندی‌اش حفظ می‌شود.', 'Write or paste the lyrics here; line breaks are kept.')
          })]
        }), (0, _jsxRuntime.jsx)(_DualDatePicker.default, {
          label: tr('تاریخ ارسال/خاطره‌ی آهنگ', 'Song sent / memory date'),
          value: musicDate,
          onChange: setMusicDate,
          profile: profile,
          language: language,
          accent: "pink"
        }), (0, _jsxRuntime.jsxs)("label", {
          children: [tr('لینک آهنگ برای پخش (اختیاری)', 'Song link for playback (optional)'), (0, _jsxRuntime.jsx)("input", {
            type: "url",
            inputMode: "url",
            value: musicLink,
            onChange: e => setMusicLink(e.target.value),
            placeholder: "https://youtu.be/... \u06CC\u0627 https://open.spotify.com/...",
            dir: "ltr"
          }), (0, _jsxRuntime.jsx)("small", {
            className: "music-link-help",
            children: tr('برای پخش مستقیم داخل اپ، لینک یوتیوب، اسپاتیفای، ساندکلاود، آپارات یا لینک مستقیم فایل صوتی (mp3 و مانند آن) بگذار.', 'For direct in-app playback, use a YouTube, Spotify, SoundCloud, Aparat or direct audio-file link.')
          }), musicLink.trim() && (() => {
            const kind = (0, _musicLink.parseMusicLink)(musicLink).kind;
            return kind === 'external' || kind === 'none' ? (0, _jsxRuntime.jsx)("small", {
              className: "music-link-kind warn",
              children: tr('⚠ این لینک داخل اپ پخش نمی‌شود و فقط گزینه‌ی باز کردن در سایت دارد.', '⚠ This link will not play inside the app; it only gets an open-on-site option.')
            }) : (0, _jsxRuntime.jsx)("small", {
              className: "music-link-kind ok",
              children: tr('✅ این لینک مستقیم داخل اپ پخش می‌شود.', '✅ This link plays directly inside the app.')
            });
          })()]
        }), (0, _jsxRuntime.jsxs)("button", {
          type: "button",
          className: "primary-button",
          disabled: !musicTitle.trim() || !musicArtist.trim() || !musicMemory.trim() || !!musicLink.trim() && !/^https?:\/\//i.test(musicLink.trim()),
          onClick: addMusicTrack,
          children: [(0, _jsxRuntime.jsx)(_lucideReact.Plus, {
            size: 16
          }), musicEditingId ? tr('ذخیره‌ی ویرایش آهنگ', 'Save song changes') : tr('ذخیره در موسیقی ما', 'Save to our music')]
        }), (0, _jsxRuntime.jsx)("button", {
          type: "button",
          className: "music-cancel-edit",
          onClick: resetMusicForm,
          children: musicEditingId ? tr('لغو ویرایش', 'Cancel edit') : tr('لغو', 'Cancel')
        })]
      }), (0, _jsxRuntime.jsxs)("div", {
        className: "music-count",
        children: [tr('آهنگ‌های ثبت‌شده', 'Saved songs'), ": ", ((_data$music = data.music) !== null && _data$music !== void 0 ? _data$music : []).length]
      }), visibleMusic.length ? (0, _jsxRuntime.jsx)("div", {
        className: "music-grid",
        children: visibleMusic.map((track, index) => (0, _jsxRuntime.jsxs)("article", {
          className: 'music-track music-tone-' + index % 4,
          dir: "rtl",
          children: [(0, _jsxRuntime.jsxs)("div", {
            className: "music-card-heading",
            children: [(0, _jsxRuntime.jsx)("div", {
              className: "music-vinyl",
              "aria-hidden": "true",
              children: (0, _jsxRuntime.jsx)("span", {
                className: "vinyl-label",
                children: (0, _jsxRuntime.jsx)(_lucideReact.Music2, {
                  size: 19
                })
              })
            }), (0, _jsxRuntime.jsxs)("div", {
              className: "music-card-title",
              children: [(0, _jsxRuntime.jsx)("h4", {
                children: track.title
              }), (0, _jsxRuntime.jsx)("p", {
                className: "music-artist",
                children: track.artist
              }), (0, _jsxRuntime.jsx)("small", {
                className: "music-mood-pill",
                children: track.mood
              })]
            }), (0, _jsxRuntime.jsx)(_lucideReact.Heart, {
              className: "music-card-heart",
              size: 21,
              fill: "currentColor",
              "aria-label": tr('با عشق ذخیره شده', 'Saved with love')
            }), (0, _jsxRuntime.jsx)(_OverflowMenu.default, {
              id: 'music-' + track.id,
              label: tr('گزینه‌های این آهنگ', 'Options for this song'),
              wrapClassName: "music-menu-wrap",
              buttonClassName: "music-menu-button",
              children: close => (0, _jsxRuntime.jsxs)(_jsxRuntime.Fragment, {
                children: [(0, _jsxRuntime.jsxs)("button", {
                  type: "button",
                  role: "menuitem",
                  onClick: () => {
                    close();
                    startEditMusic(track);
                  },
                  children: [(0, _jsxRuntime.jsx)(_lucideReact.Pencil, {
                    size: 15
                  }), tr('ویرایش آهنگ', 'Edit song')]
                }), (0, _jsxRuntime.jsxs)("button", {
                  type: "button",
                  role: "menuitem",
                  className: "danger",
                  onClick: () => {
                    close();
                    if (window.confirm(tr('این آهنگ از آرشیو حذف شود؟', 'Delete this song from the collection?'))) deleteMusicTrack(track.id);
                  },
                  children: [(0, _jsxRuntime.jsx)(_lucideReact.Trash2, {
                    size: 15
                  }), tr('حذف آهنگ', 'Delete song')]
                })]
              })
            })]
          }), (0, _jsxRuntime.jsx)(_MusicPlayer.default, {
            link: track.link,
            title: track.title,
            trackId: track.id,
            language: language,
            tr: tr
          }), (0, _jsxRuntime.jsx)("div", {
            className: "music-memory-label",
            children: tr('خاطرهٔ مشترک ما', 'Our shared memory')
          }), (0, _jsxRuntime.jsxs)("p", {
            className: "music-memory",
            children: ["\u201C", track.memory, "\u201D"]
          }), track.lyrics ? (0, _jsxRuntime.jsxs)("div", {
            className: "music-lyrics-box",
            children: [(0, _jsxRuntime.jsxs)("button", {
              type: "button",
              className: "music-lyrics-toggle",
              "aria-expanded": openLyricsId === track.id,
              onClick: () => setOpenLyricsId(openLyricsId === track.id ? null : track.id),
              children: ["\uD83C\uDFB5 ", openLyricsId === track.id ? tr('بستن متن آهنگ', 'Hide lyrics') : tr('متن آهنگ', 'Lyrics'), " ", (0, _jsxRuntime.jsx)("span", {
                "aria-hidden": "true",
                children: openLyricsId === track.id ? '▴' : '▾'
              })]
            }), openLyricsId === track.id && (0, _jsxRuntime.jsx)("div", {
              className: "music-lyrics-text",
              children: track.lyrics
            })]
          }) : (0, _jsxRuntime.jsxs)("button", {
            type: "button",
            className: "music-lyrics-add",
            onClick: () => startEditMusic(track, true),
            children: ["\uFF0B ", tr('افزودن متن آهنگ', 'Add lyrics')]
          }), (0, _jsxRuntime.jsx)("div", {
            className: "music-track-bottom",
            children: (0, _jsxRuntime.jsxs)("time", {
              children: [tr('تاریخ ارسال/خاطره‌ی آهنگ', 'Sent / memory date'), ": ", (() => {
                const d = (0, _dateCalendar.formatDualDate)((0, _musicLyrics.musicSentDateKey)(track), profile === 'Kimia' ? 'jalaali' : 'gregorian', language);
                return d.primary + ' · ' + d.secondary;
              })()]
            })
          })]
        }, track.id))
      }) : (0, _jsxRuntime.jsxs)("div", {
        className: "music-empty",
        children: [(0, _jsxRuntime.jsx)(_lucideReact.Music2, {
          size: 28
        }), (0, _jsxRuntime.jsx)("strong", {
          children: ((_data$music2 = data.music) !== null && _data$music2 !== void 0 ? _data$music2 : []).length ? tr('آهنگی با این جستجو پیدا نشد.', 'No songs match this search.') : tr('هنوز آهنگی ثبت نکرده‌ایم.', 'No songs saved yet.')
        }), (0, _jsxRuntime.jsx)("span", {
          children: tr('اولین آهنگ خاطره‌انگیزتان را ثبت کنید.', 'Add the first song that means something to you.')
        })]
      })]
    }), tasteTab !== 'music' && (0, _jsxRuntime.jsxs)("div", {
      className: "shared-panel taste-media-panel",
      children: [(0, _jsxRuntime.jsxs)("div", {
        className: "music-intro",
        children: [(0, _jsxRuntime.jsx)("span", {
          className: "music-icon",
          children: "\u2726"
        }), (0, _jsxRuntime.jsxs)("div", {
          children: [(0, _jsxRuntime.jsx)("h3", {
            children: tasteTab === 'فیلم' ? tr('فیلم‌های ما', 'Our films') : tasteTab === 'سریال' ? tr('سریال‌های ما', 'Our series') : tr('کتاب‌های ما', 'Our books')
          }), (0, _jsxRuntime.jsx)("p", {
            className: "muted",
            children: tr('چیزهایی که با هم می‌بینیم، می‌خوانیم و درباره‌شان حرف می‌زنیم.', 'Things we watch, read and talk about together.')
          })]
        })]
      }), (0, _jsxRuntime.jsxs)("div", {
        className: "shared-form taste-media-form",
        children: [(0, _jsxRuntime.jsxs)("label", {
          children: [tr('عنوان', 'Title'), (0, _jsxRuntime.jsx)("input", {
            value: mediaTitle,
            onChange: e => setMediaTitle(e.target.value),
            placeholder: tr('عنوان فیلم، سریال یا کتاب', 'Title')
          })]
        }), (0, _jsxRuntime.jsxs)("label", {
          children: [tr('یادداشت کوتاه مشترک', 'A short shared note'), (0, _jsxRuntime.jsx)("textarea", {
            value: mediaNote,
            onChange: e => setMediaNote(e.target.value),
            placeholder: tr('چرا می‌خواهیم تجربه‌اش کنیم؟ یا چه چیزی از آن یادمان بماند؟', 'Why is it on our list? What should we remember?')
          })]
        }), (0, _jsxRuntime.jsxs)("button", {
          className: "primary-button",
          disabled: !mediaTitle.trim(),
          onClick: () => {
            setData(old => {
              var _old$sharedMedia;
              return {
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
                }, ...((_old$sharedMedia = old.sharedMedia) !== null && _old$sharedMedia !== void 0 ? _old$sharedMedia : [])]
              };
            });
            setMediaTitle('');
            setMediaNote('');
          },
          children: [(0, _jsxRuntime.jsx)(_lucideReact.Plus, {
            size: 16
          }), " ", tr('افزودن به دنیای مشترک', 'Add to our world')]
        })]
      }), (0, _jsxRuntime.jsx)("div", {
        className: "shared-filters",
        children: (0, _jsxRuntime.jsxs)("select", {
          value: mediaFilter,
          onChange: e => setMediaFilter(e.target.value),
          children: [(0, _jsxRuntime.jsx)("option", {
            value: "\u0647\u0645\u0647",
            children: tr('همه وضعیت‌ها', 'All statuses')
          }), (0, _jsxRuntime.jsx)("option", {
            value: "\u062F\u0631 \u0646\u0648\u0628\u062A",
            children: tr('در نوبت', 'Up next')
          }), (0, _jsxRuntime.jsx)("option", {
            value: "\u062F\u0631 \u062D\u0627\u0644 \u062A\u062C\u0631\u0628\u0647",
            children: tr('در حال تجربه', 'In progress')
          }), (0, _jsxRuntime.jsx)("option", {
            value: "\u062A\u0645\u0627\u0645\u200C\u0634\u062F\u0647",
            children: tr('تمام‌شده', 'Finished')
          })]
        })
      }), (0, _jsxRuntime.jsx)("div", {
        className: "shared-list",
        children: ((_data$sharedMedia = data.sharedMedia) !== null && _data$sharedMedia !== void 0 ? _data$sharedMedia : []).filter(x => x.kind === tasteTab && (mediaFilter === 'همه' || x.status === mediaFilter || mediaFilter === 'در حال تجربه' && x.status === 'در حال دیدن یا خواندن')).map(item => (0, _jsxRuntime.jsxs)("article", {
          className: "media-card",
          children: [(0, _jsxRuntime.jsxs)("div", {
            className: "trip-heading",
            children: [(0, _jsxRuntime.jsx)("b", {
              children: item.title
            }), (0, _jsxRuntime.jsx)("button", {
              className: "icon-delete",
              "aria-label": tr('حذف', 'Delete'),
              onClick: () => {
                if (window.confirm(tr('این مورد حذف شود؟', 'Delete this item?'))) setData(old => {
                  var _old$sharedMedia2;
                  return {
                    ...old,
                    sharedMedia: ((_old$sharedMedia2 = old.sharedMedia) !== null && _old$sharedMedia2 !== void 0 ? _old$sharedMedia2 : []).filter(x => x.id !== item.id)
                  };
                });
              },
              children: (0, _jsxRuntime.jsx)(_lucideReact.Trash2, {
                size: 15
              })
            })]
          }), item.note && (0, _jsxRuntime.jsx)("p", {
            className: "taste-shared-note",
            children: item.note
          }), (0, _jsxRuntime.jsxs)("label", {
            className: "taste-status-label",
            children: [tr('وضعیت', 'Status'), (0, _jsxRuntime.jsxs)("select", {
              value: item.status === 'در حال دیدن یا خواندن' ? 'در حال تجربه' : item.status,
              onChange: e => setData(old => {
                var _old$sharedMedia3;
                return {
                  ...old,
                  sharedMedia: ((_old$sharedMedia3 = old.sharedMedia) !== null && _old$sharedMedia3 !== void 0 ? _old$sharedMedia3 : []).map(x => x.id === item.id ? {
                    ...x,
                    status: e.target.value
                  } : x)
                };
              }),
              children: [(0, _jsxRuntime.jsx)("option", {
                children: "\u062F\u0631 \u0646\u0648\u0628\u062A"
              }), (0, _jsxRuntime.jsx)("option", {
                children: "\u062F\u0631 \u062D\u0627\u0644 \u062A\u062C\u0631\u0628\u0647"
              }), (0, _jsxRuntime.jsx)("option", {
                children: "\u062A\u0645\u0627\u0645\u200C\u0634\u062F\u0647"
              })]
            })]
          }), (0, _jsxRuntime.jsxs)("div", {
            className: "review-grid",
            children: [(0, _jsxRuntime.jsxs)("label", {
              className: "kimia-review",
              children: ["\u2661 \u06A9\u06CC\u0645\u06CC\u0627 \xB7 ", tr('امتیاز از ۱۰', 'Rating / 10'), (0, _jsxRuntime.jsx)("input", {
                type: "number",
                min: "0",
                max: "10",
                value: item.kimiaRating,
                onChange: e => setData(old => {
                  var _old$sharedMedia4;
                  return {
                    ...old,
                    sharedMedia: ((_old$sharedMedia4 = old.sharedMedia) !== null && _old$sharedMedia4 !== void 0 ? _old$sharedMedia4 : []).map(x => x.id === item.id ? {
                      ...x,
                      kimiaRating: Math.min(10, Math.max(0, Number(e.target.value)))
                    } : x)
                  };
                })
              }), (0, _jsxRuntime.jsx)("textarea", {
                placeholder: tr('نظر کوتاه کیمیا', 'Kimia’s note'),
                value: item.kimiaNote,
                onChange: e => setData(old => {
                  var _old$sharedMedia5;
                  return {
                    ...old,
                    sharedMedia: ((_old$sharedMedia5 = old.sharedMedia) !== null && _old$sharedMedia5 !== void 0 ? _old$sharedMedia5 : []).map(x => x.id === item.id ? {
                      ...x,
                      kimiaNote: e.target.value
                    } : x)
                  };
                })
              })]
            }), (0, _jsxRuntime.jsxs)("label", {
              className: "ramin-review",
              children: ["\u2661 \u0631\u0627\u0645\u06CC\u0646 \xB7 ", tr('امتیاز از ۱۰', 'Rating / 10'), (0, _jsxRuntime.jsx)("input", {
                type: "number",
                min: "0",
                max: "10",
                value: item.raminRating,
                onChange: e => setData(old => {
                  var _old$sharedMedia6;
                  return {
                    ...old,
                    sharedMedia: ((_old$sharedMedia6 = old.sharedMedia) !== null && _old$sharedMedia6 !== void 0 ? _old$sharedMedia6 : []).map(x => x.id === item.id ? {
                      ...x,
                      raminRating: Math.min(10, Math.max(0, Number(e.target.value)))
                    } : x)
                  };
                })
              }), (0, _jsxRuntime.jsx)("textarea", {
                placeholder: tr('نظر کوتاه رامین', 'Ramin’s note'),
                value: item.raminNote,
                onChange: e => setData(old => {
                  var _old$sharedMedia7;
                  return {
                    ...old,
                    sharedMedia: ((_old$sharedMedia7 = old.sharedMedia) !== null && _old$sharedMedia7 !== void 0 ? _old$sharedMedia7 : []).map(x => x.id === item.id ? {
                      ...x,
                      raminNote: e.target.value
                    } : x)
                  };
                })
              })]
            })]
          })]
        }, item.id))
      }), ((_data$sharedMedia2 = data.sharedMedia) !== null && _data$sharedMedia2 !== void 0 ? _data$sharedMedia2 : []).filter(x => x.kind === tasteTab).length === 0 && (0, _jsxRuntime.jsxs)("div", {
        className: "music-empty",
        children: [(0, _jsxRuntime.jsx)("span", {
          children: "\u2661"
        }), (0, _jsxRuntime.jsx)("strong", {
          children: tr('هنوز چیزی در این بخش ثبت نشده.', 'Nothing here yet.')
        }), (0, _jsxRuntime.jsx)("span", {
          children: tr('اولین مورد را به فهرست دونفره‌تان اضافه کنید.', 'Add the first item to your shared list.')
        })]
      })]
    })]
  });
}

})
