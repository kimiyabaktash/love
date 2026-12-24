Kimia.define("tabs/music/screen", (exports, get, session) => {
"use strict";
const { Heart, Music2, Sparkles, Plus, Trash2, Pencil } = get("icons")
const { default: MusicPlayer } = get("components/MusicPlayer")
const { default: OverflowMenu } = get("components/OverflowMenu")
const { default: SectionArt } = get("components/SectionArt")
const { default: DualDatePicker } = get("components/DualDatePicker")
const { formatDualDate } = get("lib/date-calendar")
const { musicSentDateKey } = get("tabs/music/music-lyrics")
const { parseMusicLink } = get("tabs/music/music-link")
const { useModel } = get("tabs/music/model")
function Screen(props) {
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
  } = useModel(props);
  return Dom.element("section", {
    className: "content-card music-library taste-library",
    children: [Dom.element(SectionArt, {
      kind: "library"
    }), Dom.element("div", {
      className: "taste-page-head",
      children: [Dom.element("div", {
        className: "music-intro",
        children: [Dom.element("span", {
          className: "music-icon",
          children: Dom.element(Sparkles, {
            size: 22
          })
        }), Dom.element("div", {
          children: [Dom.element("h3", {
            children: tr('کتابخانه‌ی عشق', 'Love Library')
          }), Dom.element("p", {
            className: "muted",
            children: tr('آهنگ‌ها، فیلم‌ها، سریال‌ها و کتاب‌هایی که بخشی از دنیای دونفره‌مان هستند.', 'Music, films, series and books that make up our shared world.')
          })]
        })]
      }), Dom.element("div", {
        className: "taste-tabs",
        role: "tablist",
        "aria-label": tr('دسته‌بندی سلیقه مشترک', 'Shared taste categories'),
        children: [Dom.element("button", {
          role: "tab",
          "aria-selected": tasteTab === 'music',
          className: tasteTab === 'music' ? 'active' : '',
          onClick: () => setTasteTab('music'),
          children: ["\u266B ", tr('موسیقی', 'Music')]
        }), Dom.element("button", {
          role: "tab",
          "aria-selected": tasteTab === 'فیلم',
          className: tasteTab === 'فیلم' ? 'active' : '',
          onClick: () => setTasteTab('فیلم'),
          children: ["\uD83C\uDFAC ", tr('فیلم', 'Films')]
        }), Dom.element("button", {
          role: "tab",
          "aria-selected": tasteTab === 'سریال',
          className: tasteTab === 'سریال' ? 'active' : '',
          onClick: () => setTasteTab('سریال'),
          children: ["\uD83D\uDCFA ", tr('سریال', 'Series')]
        }), Dom.element("button", {
          role: "tab",
          "aria-selected": tasteTab === 'کتاب',
          className: tasteTab === 'کتاب' ? 'active' : '',
          onClick: () => setTasteTab('کتاب'),
          children: ["\uD83D\uDCDA ", tr('کتاب', 'Books')]
        })]
      })]
    }), tasteTab === 'music' && Dom.element(Dom.group, {
      children: [Dom.element("div", {
        className: "music-intro",
        children: [Dom.element("span", {
          className: "music-icon",
          children: Dom.element(Music2, {
            size: 22
          })
        }), Dom.element("div", {
          children: [Dom.element("h3", {
            children: tr('موسیقی مشترک ما', 'Our shared music')
          }), Dom.element("p", {
            className: "muted",
            children: tr('آهنگ‌هایی که با شنیدنشان یاد هم می‌افتیم؛ هر ترانه، خاطره‌ی کوچکی از دنیای دونفره‌مان است.', 'Songs that remind us of each other; every melody is a small memory from our shared world.')
          })]
        })]
      }), Dom.element("div", {
        className: "music-tools",
        children: [Dom.element("label", {
          className: "music-search",
          children: [Dom.element("span", {
            children: tr('جستجو', 'Search')
          }), Dom.element("span", {
            className: "music-search-box",
            children: [Dom.element("input", {
              value: musicSearch,
              onChange: e => setMusicSearch(e.target.value),
              placeholder: tr('نام آهنگ، هنرمند، خاطره یا متن آهنگ…', 'Song, artist, memory or lyrics…')
            }), musicSearch && Dom.element("button", {
              type: "button",
              className: "music-search-clear",
              "aria-label": tr('پاک کردن جستجو', 'Clear search'),
              onClick: () => setMusicSearch(''),
              children: "\xD7"
            })]
          })]
        }), Dom.element("label", {
          className: "music-filter",
          children: [Dom.element("span", {
            children: tr('فیلتر حس‌وحال', 'Filter by mood')
          }), Dom.element("select", {
            value: musicMoodFilter,
            onChange: e => setMusicMoodFilter(e.target.value),
            children: [Dom.element("option", {
              value: "all",
              children: tr('همهٔ حس‌وحال‌ها', 'All moods')
            }), musicMoods.map(mood => Dom.element("option", {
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
      }), !musicFormOpen && Dom.element("button", {
        type: "button",
        className: "music-add-toggle",
        "aria-expanded": musicFormOpen,
        "aria-controls": "music-form",
        onClick: () => setMusicFormOpen(true),
        children: tr('ثبت آهنگ تازه 🎵', 'Add a new song 🎵')
      }), musicFormOpen && Dom.element("div", {
        className: "music-form",
        id: "music-form",
        children: [Dom.element("h4", {
          children: musicEditingId ? tr('ویرایش آهنگ', 'Edit song') : tr('ثبت یک آهنگ تازه', 'Add a song')
        }), Dom.element("div", {
          className: "music-privacy",
          children: ["\u2661 ", tr('فقط نام و لینک آهنگ ذخیره می‌شود؛ فایلی آپلود نمی‌شود و پخش داخل همین کارت انجام می‌شود.', 'Only the song name and link are stored; nothing is uploaded and playback happens inside the card.')]
        }), Dom.element("label", {
          children: [tr('نام آهنگ', 'Song title'), Dom.element("input", {
            value: musicTitle,
            onChange: e => setMusicTitle(e.target.value),
            placeholder: tr('نام آهنگ', 'Song title')
          })]
        }), Dom.element("label", {
          children: [tr('هنرمند / آهنگساز (اختیاری)', 'Artist / Composer (optional)'), Dom.element("input", {
            value: musicArtist,
            onChange: e => setMusicArtist(e.target.value),
            placeholder: tr('نام هنرمند یا آهنگساز', 'Artist or composer')
          })]
        }), Dom.element("label", {
          children: [tr('حس‌وحال', 'Mood'), Dom.element("select", {
            value: musicMood,
            onChange: e => setMusicMood(e.target.value),
            children: musicMoods.map(mood => Dom.element("option", {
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
        }), Dom.element("label", {
          children: [tr('خاطرهٔ مشترک ما از این آهنگ (اختیاری)', 'Our shared memory of this song (optional)'), Dom.element("textarea", {
            value: musicMemory,
            onChange: e => setMusicMemory(e.target.value),
            placeholder: tr('این آهنگ ما را یاد کدام لحظه می‌اندازد؟', 'Which moment does this song remind us of?')
          })]
        }), Dom.element("label", {
          children: [tr('متن آهنگ (اختیاری)', 'Song lyrics (optional)'), Dom.element("textarea", {
            id: "music-lyrics-field",
            className: "music-lyrics-input",
            value: musicLyrics,
            onChange: e => setMusicLyrics(e.target.value),
            placeholder: tr('متن آهنگ را اینجا بنویس یا بچسبان؛ خط‌بندی‌اش حفظ می‌شود.', 'Write or paste the lyrics here; line breaks are kept.')
          })]
        }), Dom.element(DualDatePicker, {
          label: tr('تاریخ ارسال/خاطره‌ی آهنگ', 'Song sent / memory date'),
          value: musicDate,
          onChange: setMusicDate,
          profile: profile,
          language: language,
          accent: "pink"
        }), Dom.element("label", {
          children: [tr('لینک آهنگ برای پخش (اختیاری)', 'Song link for playback (optional)'), Dom.element("input", {
            type: "url",
            inputMode: "url",
            value: musicLink,
            onChange: e => setMusicLink(e.target.value),
            placeholder: "https://youtu.be/... \u06CC\u0627 https://open.spotify.com/...",
            dir: "ltr"
          }), Dom.element("small", {
            className: "music-link-help",
            children: tr('برای پخش مستقیم داخل اپ، لینک یوتیوب، اسپاتیفای، ساندکلاود، آپارات یا لینک مستقیم فایل صوتی (mp3 و مانند آن) بگذار.', 'For direct in-app playback, use a YouTube, Spotify, SoundCloud, Aparat or direct audio-file link.')
          }), musicLink.trim() && (() => {
            const kind = parseMusicLink(musicLink).kind;
            return kind === 'external' || kind === 'none' ? Dom.element("small", {
              className: "music-link-kind warn",
              children: tr('⚠ این لینک داخل اپ پخش نمی‌شود و فقط گزینه‌ی باز کردن در سایت دارد.', '⚠ This link will not play inside the app; it only gets an open-on-site option.')
            }) : Dom.element("small", {
              className: "music-link-kind ok",
              children: tr('✅ این لینک مستقیم داخل اپ پخش می‌شود.', '✅ This link plays directly inside the app.')
            });
          })()]
        }), (!musicTitle.trim() || !!musicLink.trim() && !/^https?:\/\//i.test(musicLink.trim())) && Dom.element("small", {
          className: "music-link-kind warn",
          children: !musicTitle.trim() ? tr('برای ذخیره فقط نام آهنگ لازم است.', 'Only the song title is needed to save.') : tr('لینک باید با https:// شروع شود؛ یا لینک را پاک کن و بدون لینک ذخیره کن.', 'The link must start with https://, or clear it and save without a link.')
        }), Dom.element("button", {
          type: "button",
          className: "primary-button",
          disabled: !musicTitle.trim() || !!musicLink.trim() && !/^https?:\/\//i.test(musicLink.trim()),
          onClick: addMusicTrack,
          children: [Dom.element(Plus, {
            size: 16
          }), musicEditingId ? tr('ذخیره‌ی ویرایش آهنگ', 'Save song changes') : tr('ذخیره در موسیقی ما', 'Save to our music')]
        }), Dom.element("button", {
          type: "button",
          className: "music-cancel-edit",
          onClick: resetMusicForm,
          children: musicEditingId ? tr('لغو ویرایش', 'Cancel edit') : tr('لغو', 'Cancel')
        })]
      }), Dom.element("div", {
        className: "music-count",
        children: [tr('آهنگ‌های ثبت‌شده', 'Saved songs'), ": ", ((_data$music = data.music) !== null && _data$music !== void 0 ? _data$music : []).length]
      }), visibleMusic.length ? Dom.element("div", {
        className: "music-grid",
        children: visibleMusic.map((track, index) => Dom.element("article", {
          className: 'music-track music-tone-' + index % 4,
          dir: "rtl",
          children: [Dom.element("div", {
            className: "music-card-heading",
            children: [Dom.element("div", {
              className: "music-vinyl",
              "aria-hidden": "true",
              children: Dom.element("span", {
                className: "vinyl-label",
                children: Dom.element(Music2, {
                  size: 19
                })
              })
            }), Dom.element("div", {
              className: "music-card-title",
              children: [Dom.element("h4", {
                children: track.title
              }), Dom.element("p", {
                className: "music-artist",
                children: track.artist
              }), Dom.element("small", {
                className: "music-mood-pill",
                children: track.mood
              })]
            }), Dom.element(Heart, {
              className: "music-card-heart",
              size: 21,
              fill: "currentColor",
              "aria-label": tr('با عشق ذخیره شده', 'Saved with love')
            }), Dom.element(OverflowMenu, {
              id: 'music-' + track.id,
              label: tr('گزینه‌های این آهنگ', 'Options for this song'),
              wrapClassName: "music-menu-wrap",
              buttonClassName: "music-menu-button",
              children: close => Dom.element(Dom.group, {
                children: [Dom.element("button", {
                  type: "button",
                  role: "menuitem",
                  onClick: () => {
                    close();
                    startEditMusic(track);
                  },
                  children: [Dom.element(Pencil, {
                    size: 15
                  }), tr('ویرایش آهنگ', 'Edit song')]
                }), Dom.element("button", {
                  type: "button",
                  role: "menuitem",
                  className: "danger",
                  onClick: () => {
                    close();
                    if (window.confirm(tr('این آهنگ از آرشیو حذف شود؟', 'Delete this song from the collection?'))) deleteMusicTrack(track.id);
                  },
                  children: [Dom.element(Trash2, {
                    size: 15
                  }), tr('حذف آهنگ', 'Delete song')]
                })]
              })
            })]
          }), Dom.element(MusicPlayer, {
            link: track.link,
            title: track.title,
            trackId: track.id,
            language: language,
            tr: tr
          }), Dom.element("div", {
            className: "music-memory-label",
            children: tr('خاطرهٔ مشترک ما', 'Our shared memory')
          }), Dom.element("p", {
            className: "music-memory",
            children: ["\u201C", track.memory, "\u201D"]
          }), track.lyrics ? Dom.element("div", {
            className: "music-lyrics-box",
            children: [Dom.element("button", {
              type: "button",
              className: "music-lyrics-toggle",
              "aria-expanded": openLyricsId === track.id,
              onClick: () => setOpenLyricsId(openLyricsId === track.id ? null : track.id),
              children: ["\uD83C\uDFB5 ", openLyricsId === track.id ? tr('بستن متن آهنگ', 'Hide lyrics') : tr('متن آهنگ', 'Lyrics'), " ", Dom.element("span", {
                "aria-hidden": "true",
                children: openLyricsId === track.id ? '▴' : '▾'
              })]
            }), openLyricsId === track.id && Dom.element("div", {
              className: "music-lyrics-text",
              children: track.lyrics
            })]
          }) : Dom.element("button", {
            type: "button",
            className: "music-lyrics-add",
            onClick: () => startEditMusic(track, true),
            children: ["\uFF0B ", tr('افزودن متن آهنگ', 'Add lyrics')]
          }), Dom.element("div", {
            className: "music-track-bottom",
            children: Dom.element("time", {
              children: [tr('تاریخ ارسال/خاطره‌ی آهنگ', 'Sent / memory date'), ": ", (() => {
                const d = formatDualDate(musicSentDateKey(track), profile === 'Kimia' ? 'jalaali' : 'gregorian', language);
                return d.primary + ' · ' + d.secondary;
              })()]
            })
          })]
        }, track.id))
      }) : Dom.element("div", {
        className: "music-empty",
        children: [Dom.element(Music2, {
          size: 28
        }), Dom.element("strong", {
          children: ((_data$music2 = data.music) !== null && _data$music2 !== void 0 ? _data$music2 : []).length ? tr('آهنگی با این جستجو پیدا نشد.', 'No songs match this search.') : tr('هنوز آهنگی ثبت نکرده‌ایم.', 'No songs saved yet.')
        }), Dom.element("span", {
          children: tr('اولین آهنگ خاطره‌انگیزتان را ثبت کنید.', 'Add the first song that means something to you.')
        })]
      })]
    }), tasteTab !== 'music' && Dom.element("div", {
      className: "shared-panel taste-media-panel",
      children: [Dom.element("div", {
        className: "music-intro",
        children: [Dom.element("span", {
          className: "music-icon",
          children: "\u2726"
        }), Dom.element("div", {
          children: [Dom.element("h3", {
            children: tasteTab === 'فیلم' ? tr('فیلم‌های ما', 'Our films') : tasteTab === 'سریال' ? tr('سریال‌های ما', 'Our series') : tr('کتاب‌های ما', 'Our books')
          }), Dom.element("p", {
            className: "muted",
            children: tr('چیزهایی که با هم می‌بینیم، می‌خوانیم و درباره‌شان حرف می‌زنیم.', 'Things we watch, read and talk about together.')
          })]
        })]
      }), !mediaFormOpen && Dom.element("button", {
        type: "button",
        className: "music-add-toggle taste-media-add-toggle",
        "aria-expanded": mediaFormOpen,
        "aria-controls": "taste-media-form",
        onClick: () => startAddMedia(),
        children: tasteTab === 'کتاب' ? tr('＋ کتاب تازه', '＋ New book') : tasteTab === 'سریال' ? tr('＋ سریال تازه', '＋ New series') : tr('＋ فیلم تازه', '＋ New film')
      }), mediaFormOpen && Dom.element("div", {
        className: "shared-form taste-media-form",
        id: "taste-media-form",
        children: [Dom.element("h4", {
          children: mediaEditingId
            ? (tasteTab === 'کتاب' ? tr('ویرایش کتاب', 'Edit book') : tasteTab === 'سریال' ? tr('ویرایش سریال', 'Edit series') : tr('ویرایش فیلم', 'Edit film'))
            : (tasteTab === 'کتاب' ? tr('کتاب تازه', 'New book') : tasteTab === 'سریال' ? tr('سریال تازه', 'New series') : tr('فیلم تازه', 'New film'))
        }), Dom.element("label", {
          children: [tr('عنوان', 'Title'), Dom.element("input", {
            value: mediaTitle,
            onChange: e => setMediaTitle(e.target.value),
            placeholder: tasteTab === 'کتاب' ? tr('عنوان کتاب', 'Book title') : tasteTab === 'سریال' ? tr('عنوان سریال', 'Series title') : tr('عنوان فیلم', 'Film title')
          })]
        }), Dom.element("label", {
          children: [tr('یادداشت کوتاه مشترک', 'A short shared note'), Dom.element("textarea", {
            value: mediaNote,
            onChange: e => setMediaNote(e.target.value),
            placeholder: tr('چرا می‌خواهیم تجربه‌اش کنیم؟ یا چه چیزی از آن یادمان بماند؟', 'Why is it on our list? What should we remember?')
          })]
        }), Dom.element("button", {
          className: "primary-button",
          disabled: !mediaTitle.trim(),
          onClick: () => saveMedia(),
          children: [Dom.element(Plus, {
            size: 16
          }), " ", mediaEditingId ? tr('ذخیره‌ی ویرایش', 'Save edit') : tr('افزودن به دنیای مشترک', 'Add to our world')]
        }), Dom.element("button", {
          type: "button",
          className: "music-cancel-edit taste-media-cancel",
          onClick: () => resetMediaForm(),
          children: tr('لغو', 'Cancel')
        })]
      }), Dom.element("div", {
        className: "shared-filters",
        children: Dom.element("select", {
          value: mediaFilter,
          onChange: e => setMediaFilter(e.target.value),
          children: [Dom.element("option", {
            value: "\u0647\u0645\u0647",
            children: tr('همه وضعیت‌ها', 'All statuses')
          }), Dom.element("option", {
            value: "\u062F\u0631 \u0646\u0648\u0628\u062A",
            children: tr('در نوبت', 'Up next')
          }), Dom.element("option", {
            value: "\u062F\u0631 \u062D\u0627\u0644 \u062A\u062C\u0631\u0628\u0647",
            children: tr('در حال تجربه', 'In progress')
          }), Dom.element("option", {
            value: "\u062A\u0645\u0627\u0645\u200C\u0634\u062F\u0647",
            children: tr('تمام‌شده', 'Finished')
          })]
        })
      }), Dom.element("div", {
        className: "shared-list",
        children: ((_data$sharedMedia = data.sharedMedia) !== null && _data$sharedMedia !== void 0 ? _data$sharedMedia : []).filter(x => x.kind === tasteTab && (mediaFilter === 'همه' || x.status === mediaFilter || mediaFilter === 'در حال تجربه' && x.status === 'در حال دیدن یا خواندن')).map(item => Dom.element("article", {
          className: "media-card taste-media-card",
          children: [Dom.element("div", {
            className: "taste-media-card-head",
            children: [Dom.element("b", {
              className: "taste-media-title",
              children: item.title
            }), Dom.element(OverflowMenu, {
              id: 'media-' + item.id,
              label: tr('گزینه‌های این مورد', 'Item options'),
              wrapClassName: "shared-item-menu taste-media-menu",
              buttonClassName: "shared-item-menu-button",
              iconSize: 16,
              children: close => [Dom.element("button", {
                type: "button",
                role: "menuitem",
                onClick: () => {
                  close();
                  startEditMedia(item);
                },
                children: [Dom.element(Pencil, {
                  size: 15
                }), tr('ویرایش', 'Edit')]
              }), Dom.element("button", {
                type: "button",
                role: "menuitem",
                className: "danger",
                onClick: () => {
                  close();
                  if (window.confirm(tr('این مورد حذف شود؟', 'Delete this item?'))) deleteMedia(item.id);
                },
                children: [Dom.element(Trash2, {
                  size: 15
                }), tr('حذف', 'Delete')]
              })]
            })]
          }), item.note && Dom.element("p", {
            className: "taste-shared-note",
            children: item.note
          }), Dom.element("label", {
            className: "taste-status-label",
            children: [tr('وضعیت', 'Status'), Dom.element("select", {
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
              children: [Dom.element("option", {
                children: "\u062F\u0631 \u0646\u0648\u0628\u062A"
              }), Dom.element("option", {
                children: "\u062F\u0631 \u062D\u0627\u0644 \u062A\u062C\u0631\u0628\u0647"
              }), Dom.element("option", {
                children: "\u062A\u0645\u0627\u0645\u200C\u0634\u062F\u0647"
              })]
            })]
          }), Dom.element("div", {
            className: "cinema-ticket",
            children: (() => {
              // 1.1.0.96 — Model 2 «بلیت سینمای ما» (Kimiya's choice,
              // no feeling chips): stamp, watched date, our hearts,
              // rewatch yes/no — replaces numeric rating + notes.
              // 1.1.0.122 — same ticket for series («بلیت سریال ما») and
              // books («نشانک کتاب ما», reading words, never cinema
              // words). Data fields stay watchedAt/hearts/rewatch.
              const patch = changes => setData(old => ({
                ...old,
                sharedMedia: (old.sharedMedia || []).map(x => x.id === item.id ? { ...x, ...changes } : x)
              }));
              const done = item.status === 'تمام‌شده';
              const hearts = item.hearts != null ? item.hearts : Math.round(((item.kimiaRating || 0) + (item.raminRating || 0)) / 4);
              const ticket = item.kind === 'کتاب'
                ? { title: tr('نشانک کتاب ما', 'Our book bookmark'), stamp: tr('با هم خواندیم', 'We read it together'), date: tr('تاریخ خواندن', 'Date we read it'), again: tr('دوباره بخوانیمش؟', 'Read it again?') }
                : item.kind === 'سریال'
                  ? { title: tr('بلیت سریال ما', 'Our series ticket'), stamp: tr('با هم دیدیم', 'We watched it together'), date: tr('تاریخ دیدن', 'Date we watched it'), again: tr('دوباره ببینیمش؟', 'Watch it again?') }
                  : { title: tr('بلیت سینمای ما', 'Our cinema ticket'), stamp: tr('با هم دیدیم', 'We watched it together'), date: tr('تاریخ دیدن', 'Date we watched it'), again: tr('دوباره ببینیمش؟', 'Watch it again?') };
              return [
                Dom.element("div", {
                  className: "cinema-ticket-head",
                  children: [
                    Dom.element("span", { children: ticket.title }),
                    done
                      ? Dom.element("span", { className: "cinema-stamp", children: ticket.stamp + ' 💗' })
                      : Dom.element("button", {
                          type: "button",
                          className: "cinema-stamp-button",
                          onClick: () => patch({ status: 'تمام‌شده', watchedAt: item.watchedAt || new Date().toISOString().slice(0, 10) }),
                          children: ticket.stamp
                        })
                  ]
                }),
                // profile/language are required: without profile the
                // picker threw on profile.toLowerCase(), aborting the
                // whole render mid-ticket — panels then duplicated on
                // every redraw and the music panel stayed below.
                Dom.element(DualDatePicker, {
                  label: ticket.date,
                  value: item.watchedAt || '',
                  onChange: iso => patch({ watchedAt: iso || undefined }),
                  profile: profile,
                  language: language,
                  accent: "pink"
                }),
                Dom.element("div", {
                  className: "cinema-ticket-row",
                  children: [
                    Dom.element("span", { children: tr('قلب‌های ما', 'Our hearts') }),
                    Dom.element("span", {
                      className: "cinema-hearts",
                      children: [1, 2, 3, 4, 5].map(n => Dom.element("button", {
                        type: "button",
                        "aria-label": n + ' ' + tr('قلب', 'hearts'),
                        className: n <= hearts ? 'cinema-heart on' : 'cinema-heart',
                        onClick: () => patch({ hearts: n === hearts ? 0 : n }),
                        children: n <= hearts ? '🩷' : '🤍'
                      }, n))
                    })
                  ]
                }),
                Dom.element("div", {
                  className: "cinema-ticket-row",
                  children: [
                    Dom.element("span", { children: ticket.again }),
                    Dom.element("span", {
                      className: "cinema-rewatch",
                      children: [
                        Dom.element("button", {
                          type: "button",
                          className: item.rewatch === true ? 'selected yes' : 'yes',
                          onClick: () => patch({ rewatch: true }),
                          children: tr('آره 🩷', 'Yes 🩷')
                        }),
                        Dom.element("button", {
                          type: "button",
                          className: item.rewatch === false ? 'selected no' : 'no',
                          onClick: () => patch({ rewatch: false }),
                          children: tr('نه', 'No')
                        })
                      ]
                    })
                  ]
                })
              ];
            })()
          })]
        }, item.id))
      }), ((_data$sharedMedia2 = data.sharedMedia) !== null && _data$sharedMedia2 !== void 0 ? _data$sharedMedia2 : []).filter(x => x.kind === tasteTab).length === 0 && Dom.element("div", {
        className: "music-empty",
        children: [Dom.element("span", {
          children: "\u2661"
        }), Dom.element("strong", {
          children: tr('هنوز چیزی در این بخش ثبت نشده.', 'Nothing here yet.')
        }), Dom.element("span", {
          children: tr('اولین مورد را به فهرست دونفره‌تان اضافه کنید.', 'Add the first item to your shared list.')
        })]
      })]
    })]
  });
}

Object.assign(exports, { default: Screen })
})
