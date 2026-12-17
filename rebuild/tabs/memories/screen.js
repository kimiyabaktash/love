Kimia.define("tabs/memories/screen", (exports, get, session) => {
"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.default = MemoriesTab;
var _lucideReact = get("icons");
var _react = get("react");
var _DualDatePicker = _interopRequireDefault(get("components/DualDatePicker"));
var _OverflowMenu = _interopRequireDefault(get("components/OverflowMenu"));
var _albumCovers = get("tabs/memories/album-covers");
var _model = get("tabs/memories/model");
var _helpers = get("app/helpers");
var _jsxRuntime = get("jsx");
function _interopRequireDefault(e) { return e && e.__esModule ? e : { default: e }; }
function MemoriesTab(props) {
  var _data$albumPhotoFrame, _ALBUM_SEASONS$find, _ALBUM_SEASONS$find2, _data$albums, _data$albums5;
  const {
    language,
    profile,
    tr,
    data,
    setData,
    memoryTitle,
    setMemoryTitle,
    memoryNote,
    setMemoryNote,
    memoryAlbumId,
    setMemoryAlbumId,
    albumTitle,
    setAlbumTitle,
    newAlbumCover,
    setNewAlbumCover,
    coverGalleryOpen,
    setCoverGalleryOpen,
    albumsDrawerOpen,
    setAlbumsDrawerOpen,
    albumStyleOpen,
    setAlbumStyleOpen,
    albumEnding,
    chooseAlbumEnding,
    activeAlbumId,
    editingAlbumId,
    setEditingAlbumId,
    editAlbumTitle,
    setEditAlbumTitle,
    editAlbumCover,
    setEditAlbumCover,
    deletingAlbumId,
    setDeletingAlbumId,
    pendingPhotos,
    setPendingPhotos,
    compressingPhotos,
    photoError,
    lightbox,
    setLightbox,
    editingMemoryId,
    memoryFormOpen,
    setMemoryFormOpen,
    albumView,
    albumPage,
    setAlbumPage,
    memorySearch,
    setMemorySearch,
    albumFlip,
    setAlbumFlip,
    albumTouch,
    activeSeason,
    setActiveSeason,
    memoryRating,
    setMemoryRating,
    memoryDate,
    setMemoryDate,
    lightboxTouchStart,
    createMemoryAlbum,
    albumCountOf,
    selectAlbum,
    startEditAlbum,
    saveEditAlbum,
    deleteAlbum,
    handleMemoryPhotos,
    addMemory,
    editMemory,
    cancelMemoryEdit,
    deleteMemory,
    activeAlbumModel,
    activeAlbum,
    visibleMemories,
    albumBookTotal,
    albumBookPage,
    albumBookCover,
    albumBookTitle
  } = (0, _model.useModel)(props);
  return (0, _jsxRuntime.jsxs)("section", {
    className: 'content-card memory-library album2 season-' + activeSeason + ' model-' + activeAlbumModel + ' photoframe-' + ((_data$albumPhotoFrame = data.albumPhotoFrame) !== null && _data$albumPhotoFrame !== void 0 ? _data$albumPhotoFrame : 'auto') + (albumView === 'food' ? ' album-food-view' : ''),
    children: [(0, _jsxRuntime.jsxs)("header", {
      className: "album2-head album-season-arch",
      children: [(0, _jsxRuntime.jsx)("div", {
        className: "album-arch-copy",
        children: (0, _jsxRuntime.jsxs)("h3", {
          children: [activeAlbum ? activeAlbum.title : tr('خاطرات ما', 'Our Memories'), (activeAlbum === null || activeAlbum === void 0 ? void 0 : activeAlbum.kind) === 'seasonal' ? ' · ' + (language === 'fa' ? (_ALBUM_SEASONS$find = _helpers.ALBUM_SEASONS.find(x => x.id === activeSeason)) === null || _ALBUM_SEASONS$find === void 0 ? void 0 : _ALBUM_SEASONS$find.fa : (_ALBUM_SEASONS$find2 = _helpers.ALBUM_SEASONS.find(x => x.id === activeSeason)) === null || _ALBUM_SEASONS$find2 === void 0 ? void 0 : _ALBUM_SEASONS$find2.en) : '']
        })
      }), (0, _jsxRuntime.jsx)("div", {
        className: 'album-header-banner ' + ((activeAlbum === null || activeAlbum === void 0 ? void 0 : activeAlbum.kind) === 'food' ? 'food-photo' : 'season-photo-' + activeSeason),
        role: "img",
        "aria-label": albumView === 'food' ? tr('سفره‌ی ایرانی دونفره کنار حوض و ارسی', 'Persian table for two by the pool and stained-glass arch') : tr('حیاط ایرانی فصل خاطره‌ها', 'Seasonal Persian courtyard of memories')
      })]
    }), (0, _jsxRuntime.jsxs)("div", {
      className: "album-search",
      children: [(0, _jsxRuntime.jsx)("span", {
        "aria-hidden": "true",
        children: "\uD83D\uDD0E"
      }), (0, _jsxRuntime.jsx)("input", {
        value: memorySearch,
        onChange: e => {
          setMemorySearch(e.target.value);
          setAlbumPage(0);
        },
        placeholder: tr('جستجوی خاطره یا عکس؛ عنوان، متن، تاریخ یا آلبوم…', 'Search memories or photos…'),
        "aria-label": tr('جستجوی خاطره و عکس', 'Search memories and photos')
      }), memorySearch && (0, _jsxRuntime.jsxs)(_jsxRuntime.Fragment, {
        children: [(0, _jsxRuntime.jsxs)("b", {
          children: [(0, _helpers.toFaDigits)(visibleMemories.length), " ", tr('نتیجه', 'results')]
        }), (0, _jsxRuntime.jsx)("button", {
          type: "button",
          onClick: () => {
            setMemorySearch('');
            setAlbumPage(0);
          },
          "aria-label": tr('پاک کردن جستجو', 'Clear search'),
          children: "\xD7"
        })]
      })]
    }), (0, _jsxRuntime.jsxs)("div", {
      className: "album2-compact-row",
      children: [(0, _jsxRuntime.jsxs)("button", {
        type: "button",
        className: 'album2-albums-toggle' + (albumsDrawerOpen ? ' open' : ''),
        "aria-expanded": albumsDrawerOpen,
        onClick: () => setAlbumsDrawerOpen(v => !v),
        children: [(0, _jsxRuntime.jsxs)("span", {
          children: ["\uD83D\uDDBC\uFE0F ", tr('آلبوم‌ها', 'Albums')]
        }), (0, _jsxRuntime.jsx)("small", {
          children: activeAlbum ? activeAlbum.title : tr('همه', 'All')
        }), (0, _jsxRuntime.jsx)("span", {
          "aria-hidden": "true",
          children: albumsDrawerOpen ? '▴' : '▾'
        })]
      }), (0, _jsxRuntime.jsxs)("button", {
        type: "button",
        className: "memory-form-toggle",
        "aria-expanded": memoryFormOpen,
        onClick: () => setMemoryFormOpen(v => !v),
        children: [(0, _jsxRuntime.jsx)("span", {
          children: editingMemoryId ? tr('ویرایش', 'Edit') : (activeAlbum === null || activeAlbum === void 0 ? void 0 : activeAlbum.kind) === 'food' ? tr('＋ غذای تازه', '＋ New food') : tr('＋ خاطره‌ی تازه', '＋ New memory')
        }), (0, _jsxRuntime.jsx)("span", {
          "aria-hidden": "true",
          children: memoryFormOpen ? '▴' : '▾'
        })]
      })]
    }), albumsDrawerOpen && (0, _jsxRuntime.jsxs)("div", {
      className: "album2-albums-panel",
      children: [(0, _jsxRuntime.jsxs)("div", {
        className: "album2-shelves album-unified-list",
        children: [(0, _jsxRuntime.jsx)("span", {
          className: "album-chip-wrap",
          children: (0, _jsxRuntime.jsxs)("button", {
            type: "button",
            className: activeAlbumId === 'all' ? 'active' : '',
            onClick: () => selectAlbum(null),
            children: [tr('همه', 'All'), " ", (0, _jsxRuntime.jsx)("b", {
              children: (0, _helpers.toFaDigits)(data.memories.length)
            })]
          })
        }), [...((_data$albums = data.albums) !== null && _data$albums !== void 0 ? _data$albums : [])].sort((a, b) => (a.kind === 'seasonal' ? 0 : a.kind === 'food' ? 1 : 2) - (b.kind === 'seasonal' ? 0 : b.kind === 'food' ? 1 : 2)).map(album => (0, _jsxRuntime.jsxs)("span", {
          className: "album-chip-wrap",
          children: [(0, _jsxRuntime.jsxs)("button", {
            type: "button",
            className: activeAlbumId === album.id ? 'active' : '',
            onClick: () => selectAlbum(album),
            children: [(0, _jsxRuntime.jsx)("span", {
              className: "album-chip-title",
              children: album.title
            }), " ", (0, _jsxRuntime.jsx)("b", {
              children: (0, _helpers.toFaDigits)(albumCountOf(album))
            })]
          }), (0, _jsxRuntime.jsx)(_OverflowMenu.default, {
            id: 'album-menu-' + album.id,
            label: tr('گزینه‌های آلبوم ', 'Album options ') + album.title,
            wrapClassName: "album-chip-menu",
            buttonClassName: "album-chip-menu-button",
            iconSize: 16,
            children: close => (0, _jsxRuntime.jsxs)(_jsxRuntime.Fragment, {
              children: [(0, _jsxRuntime.jsxs)("button", {
                type: "button",
                role: "menuitem",
                onClick: () => {
                  close();
                  startEditAlbum(album);
                },
                children: ["\u270F\uFE0F ", tr('ویرایش آلبوم', 'Edit album')]
              }), (0, _jsxRuntime.jsxs)("button", {
                type: "button",
                role: "menuitem",
                className: "danger",
                onClick: () => {
                  close();
                  setDeletingAlbumId(album.id);
                  setEditingAlbumId(null);
                },
                children: ["\uD83D\uDDD1\uFE0F ", tr('حذف آلبوم', 'Delete album')]
              })]
            })
          })]
        }, album.id)), (0, _jsxRuntime.jsxs)("details", {
          className: "album2-create",
          children: [(0, _jsxRuntime.jsxs)("summary", {
            children: ["\uFF0B ", tr('آلبوم تازه', 'New album')]
          }), (0, _jsxRuntime.jsxs)("div", {
            children: [(0, _jsxRuntime.jsx)("input", {
              value: albumTitle,
              onChange: e => setAlbumTitle(e.target.value),
              onKeyDown: e => {
                if (e.key === 'Enter') createMemoryAlbum();
              },
              placeholder: tr('نام آلبوم؛ مثلاً سفرها', 'Album name')
            }), (0, _jsxRuntime.jsx)("div", {
              className: "album-cover-picker",
              role: "radiogroup",
              "aria-label": tr('جلد آلبوم', 'Album cover'),
              children: _albumCovers.ALBUM_COVERS.map(c => (0, _jsxRuntime.jsx)("button", {
                type: "button",
                role: "radio",
                "aria-checked": newAlbumCover === c.id,
                className: 'album-cover-choice cover-' + c.id + (newAlbumCover === c.id ? ' selected' : ''),
                onClick: () => setNewAlbumCover(c.id),
                title: language === 'fa' ? c.fa : c.en,
                children: (0, _jsxRuntime.jsx)("span", {
                  children: language === 'fa' ? c.fa : c.en
                })
              }, c.id))
            }), (0, _jsxRuntime.jsx)("button", {
              type: "button",
              onClick: createMemoryAlbum,
              disabled: !albumTitle.trim(),
              children: tr('ساخت', 'Create')
            })]
          })]
        })]
      }), (activeAlbum === null || activeAlbum === void 0 ? void 0 : activeAlbum.kind) === 'seasonal' && (0, _jsxRuntime.jsx)("div", {
        className: "album2-seasons",
        children: _helpers.ALBUM_SEASONS.map(season => (0, _jsxRuntime.jsxs)("button", {
          type: "button",
          className: 'album2-season s-' + season.id + (activeSeason === season.id ? ' active' : ''),
          onClick: () => {
            setActiveSeason(season.id);
            setAlbumPage(0);
          },
          children: [(0, _jsxRuntime.jsx)("span", {
            children: language === 'fa' ? season.fa.replace(' ما', '') : season.en.replace('Our ', '')
          }), (0, _jsxRuntime.jsx)("b", {
            children: (0, _helpers.toFaDigits)(data.memories.filter(m => m.kind !== 'food' && (0, _helpers.albumSeasonOf)(m.createdAt) === season.id).length)
          })]
        }, season.id))
      }), editingAlbumId && (0, _jsxRuntime.jsxs)("div", {
        className: "album-edit-panel",
        children: [(0, _jsxRuntime.jsxs)("h4", {
          children: ["\u270F\uFE0F ", tr('ویرایش آلبوم', 'Edit album')]
        }), (0, _jsxRuntime.jsx)("input", {
          value: editAlbumTitle,
          onChange: e => setEditAlbumTitle(e.target.value),
          onKeyDown: e => {
            if (e.key === 'Enter') saveEditAlbum();
          },
          placeholder: tr('نام آلبوم', 'Album name'),
          "aria-label": tr('نام آلبوم', 'Album name')
        }), (0, _jsxRuntime.jsx)("div", {
          className: "album-cover-picker",
          role: "radiogroup",
          "aria-label": tr('جلد آلبوم', 'Album cover'),
          children: _albumCovers.ALBUM_COVERS.map(c => (0, _jsxRuntime.jsx)("button", {
            type: "button",
            role: "radio",
            "aria-checked": editAlbumCover === c.id,
            className: 'album-cover-choice cover-' + c.id + (editAlbumCover === c.id ? ' selected' : ''),
            onClick: () => setEditAlbumCover(c.id),
            title: language === 'fa' ? c.fa : c.en,
            children: (0, _jsxRuntime.jsx)("span", {
              children: language === 'fa' ? c.fa : c.en
            })
          }, c.id))
        }), (0, _jsxRuntime.jsxs)("div", {
          className: "album-edit-actions",
          children: [(0, _jsxRuntime.jsx)("button", {
            type: "button",
            onClick: saveEditAlbum,
            disabled: !editAlbumTitle.trim(),
            children: tr('ذخیره', 'Save')
          }), (0, _jsxRuntime.jsx)("button", {
            type: "button",
            onClick: () => setEditingAlbumId(null),
            children: tr('لغو', 'Cancel')
          })]
        })]
      }), deletingAlbumId && (_data$albums2 => {
        const album = ((_data$albums2 = data.albums) !== null && _data$albums2 !== void 0 ? _data$albums2 : []).find(a => a.id === deletingAlbumId);
        if (!album) return null;
        return (0, _jsxRuntime.jsxs)("div", {
          className: "album-delete-panel",
          role: "alertdialog",
          "aria-label": tr('حذف آلبوم', 'Delete album'),
          children: [(0, _jsxRuntime.jsxs)("h4", {
            children: ["\uD83D\uDDD1\uFE0F ", tr('آلبوم «', 'Delete album “') + album.title + tr('» حذف شود؟', '”?')]
          }), (0, _jsxRuntime.jsx)("p", {
            children: tr('خاطره‌های داخلش پاک نمی‌شوند؛ همه به «همه» برمی‌گردند و آنجا می‌مانند.', 'Its memories are not deleted; they all return to “All” and stay there.')
          }), (0, _jsxRuntime.jsxs)("div", {
            className: "album-edit-actions",
            children: [(0, _jsxRuntime.jsx)("button", {
              type: "button",
              className: "danger",
              onClick: () => deleteAlbum(album.id),
              children: tr('حذف آلبوم، خاطره‌ها بمانند', 'Delete album, keep memories')
            }), (0, _jsxRuntime.jsx)("button", {
              type: "button",
              onClick: () => setDeletingAlbumId(null),
              children: tr('لغو', 'Cancel')
            })]
          })]
        });
      })(), (0, _jsxRuntime.jsxs)("button", {
        type: "button",
        className: 'album-style-toggle' + (albumStyleOpen ? ' open' : ''),
        "aria-expanded": albumStyleOpen,
        onClick: () => setAlbumStyleOpen(v => !v),
        children: [(0, _jsxRuntime.jsxs)("span", {
          children: ["\uD83C\uDFA8 ", tr('مدل آلبوم، قاب عکس، جلد و پایان آلبوم', 'Album model, frame, cover & ending')]
        }), (0, _jsxRuntime.jsx)("span", {
          "aria-hidden": "true",
          children: albumStyleOpen ? '▴' : '▾'
        })]
      }), albumStyleOpen && (0, _jsxRuntime.jsxs)("div", {
        className: "album-style-panel",
        children: [albumView === 'seasons' && (0, _jsxRuntime.jsxs)(_jsxRuntime.Fragment, {
          children: [(0, _jsxRuntime.jsx)("div", {
            className: "album2-models",
            role: "listbox",
            "aria-label": tr('مدل آلبوم', 'Album model'),
            children: _helpers.ALBUM_MODELS.map(model => (0, _jsxRuntime.jsxs)("button", {
              type: "button",
              className: 'album2-model m-' + model.id + (activeAlbumModel === model.id ? ' selected' : ''),
              onClick: () => setData(old => {
                var _old$albumSeasonModel;
                return {
                  ...old,
                  albumSeasonModels: {
                    ...((_old$albumSeasonModel = old.albumSeasonModels) !== null && _old$albumSeasonModel !== void 0 ? _old$albumSeasonModel : {}),
                    [activeSeason]: model.id
                  }
                };
              }),
              children: [(0, _jsxRuntime.jsxs)("i", {
                "aria-hidden": "true",
                children: [(0, _jsxRuntime.jsx)("u", {}), (0, _jsxRuntime.jsx)("u", {}), (0, _jsxRuntime.jsx)("u", {})]
              }), (0, _jsxRuntime.jsx)("span", {
                children: model.fa.replace(/^[۰-۹0-9] · /, '')
              })]
            }, model.id))
          }), (0, _jsxRuntime.jsxs)("div", {
            className: "album2-framepick",
            role: "listbox",
            "aria-label": tr('قاب عکس‌ها', 'Photo frame'),
            children: [(0, _jsxRuntime.jsx)("span", {
              children: tr('قاب عکس‌ها', 'Photo frame')
            }), [['auto', tr('خودکار فصلی', 'Seasonal auto')], ['golomorgh', tr('گل و مرغ', 'Gol-o-morgh')], ['polaroid', tr('پولاروید', 'Polaroid')], ['cinematic', tr('سینمایی', 'Cinematic')], ['simple', tr('ساده', 'Simple')]].map(([id, label]) => {
              var _data$albumPhotoFrame2;
              return (0, _jsxRuntime.jsx)("button", {
                type: "button",
                className: ((_data$albumPhotoFrame2 = data.albumPhotoFrame) !== null && _data$albumPhotoFrame2 !== void 0 ? _data$albumPhotoFrame2 : 'auto') === id ? 'selected' : '',
                onClick: () => setData(old => ({
                  ...old,
                  albumPhotoFrame: id
                })),
                children: label
              }, id);
            }), (0, _jsxRuntime.jsx)("small", {
              className: "album-frame-auto-note",
              children: tr('خودکار فصلی: قاب هر عکس بر اساس فصل خاطره انتخاب می‌شود.', 'Seasonal auto: each photo frame is chosen from the memory season.')
            })]
          })]
        }), (0, _jsxRuntime.jsxs)("div", {
          className: "album-ending-pick",
          role: "radiogroup",
          "aria-label": tr('پایان آلبوم', 'Album ending'),
          children: [(0, _jsxRuntime.jsx)("span", {
            children: tr('پایان آلبوم', 'Album ending')
          }), (0, _jsxRuntime.jsx)("div", {
            className: "album-ending-options",
            children: _albumCovers.ALBUM_ENDINGS.map(e => (0, _jsxRuntime.jsxs)("button", {
              type: "button",
              role: "radio",
              "aria-checked": albumEnding === e.id,
              className: 'album-ending-choice' + (albumEnding === e.id ? ' selected' : ''),
              onClick: () => chooseAlbumEnding(e.id),
              children: [(0, _jsxRuntime.jsx)("i", {
                "aria-hidden": "true",
                className: 'album-ending-preview ' + (e.id === 'back-cover' ? albumBookCover : 'ending-' + e.id)
              }), (0, _jsxRuntime.jsx)("span", {
                children: language === 'fa' ? e.fa : e.en
              })]
            }, e.id))
          })]
        }), ((_data$albums3, _ALBUM_COVERS$find, _ALBUM_COVERS$find2) => {
          const album = activeAlbumId !== 'all' ? ((_data$albums3 = data.albums) !== null && _data$albums3 !== void 0 ? _data$albums3 : []).find(a => a.id === activeAlbumId) : undefined;
          return (0, _jsxRuntime.jsxs)("button", {
            type: "button",
            className: "album-cover-entry",
            "aria-expanded": coverGalleryOpen,
            onClick: () => {
              setCoverGalleryOpen(true);
              window.requestAnimationFrame(() => {
                var _document$getElementB;
                return (_document$getElementB = document.getElementById('album-cover-gallery')) === null || _document$getElementB === void 0 ? void 0 : _document$getElementB.scrollIntoView({
                  behavior: 'smooth',
                  block: 'center'
                });
              });
            },
            children: ["\uD83D\uDDBC\uFE0F ", album ? tr('جلد این آلبوم', 'This album’s cover') + ': ' + (language === 'fa' ? (_ALBUM_COVERS$find = _albumCovers.ALBUM_COVERS.find(c => c.id === (0, _albumCovers.albumCoverOf)(album.cover))) === null || _ALBUM_COVERS$find === void 0 ? void 0 : _ALBUM_COVERS$find.fa : (_ALBUM_COVERS$find2 = _albumCovers.ALBUM_COVERS.find(c => c.id === (0, _albumCovers.albumCoverOf)(album.cover))) === null || _ALBUM_COVERS$find2 === void 0 ? void 0 : _ALBUM_COVERS$find2.en) : tr('جلد آلبوم', 'Album cover'), (0, _jsxRuntime.jsx)("small", {
              children: album ? tr('برای تغییر، گالری جلدها را باز کن', 'Open the cover gallery to change it') : tr('از میان ۲۰ جلد برای آلبوم تازه انتخاب کن', 'Choose from 20 covers for a new album')
            })]
          });
        })(), coverGalleryOpen && (_data$albums4 => {
          const album = activeAlbumId !== 'all' ? ((_data$albums4 = data.albums) !== null && _data$albums4 !== void 0 ? _data$albums4 : []).find(a => a.id === activeAlbumId) : undefined;
          const selected = album ? (0, _albumCovers.albumCoverOf)(album.cover) : (0, _albumCovers.albumCoverOf)(newAlbumCover);
          return (0, _jsxRuntime.jsxs)("section", {
            className: "album-cover-gallery",
            id: "album-cover-gallery",
            "aria-label": tr('گالری جلد آلبوم', 'Album cover gallery'),
            children: [(0, _jsxRuntime.jsxs)("div", {
              className: "album-cover-gallery-head",
              children: [(0, _jsxRuntime.jsxs)("h4", {
                children: ["\uD83D\uDDBC\uFE0F ", tr('جلد آلبوم', 'Album cover')]
              }), (0, _jsxRuntime.jsx)("button", {
                type: "button",
                onClick: () => setCoverGalleryOpen(false),
                children: tr('بستن', 'Close')
              })]
            }), (0, _jsxRuntime.jsx)("p", {
              children: album ? tr('جلد «' + album.title + '» را انتخاب کن؛ همان لحظه روی کارت و سربرگ آلبوم دیده می‌شود.', 'Choose the cover for “' + album.title + '”; it appears on the album card and header right away.') : tr('یک جلد برای آلبوم تازه انتخاب کن، بعد از «آلبوم تازه» نامش را بنویس و بساز.', 'Choose a cover for the new album, then name and create it from “New album”.')
            }), (0, _jsxRuntime.jsx)("div", {
              className: "album-cover-picker",
              role: "radiogroup",
              "aria-label": tr('جلد آلبوم', 'Album cover'),
              children: _albumCovers.ALBUM_COVERS.map(c => (0, _jsxRuntime.jsx)("button", {
                type: "button",
                role: "radio",
                "aria-checked": selected === c.id,
                className: 'album-cover-choice cover-' + c.id + (selected === c.id ? ' selected' : ''),
                onClick: () => {
                  if (album) setData(old => {
                    var _old$albums;
                    return {
                      ...old,
                      albums: ((_old$albums = old.albums) !== null && _old$albums !== void 0 ? _old$albums : []).map(a => a.id === album.id ? {
                        ...a,
                        cover: c.id
                      } : a)
                    };
                  });else setNewAlbumCover(c.id);
                },
                title: language === 'fa' ? c.fa : c.en,
                children: (0, _jsxRuntime.jsx)("span", {
                  children: language === 'fa' ? c.fa : c.en
                })
              }, c.id))
            })]
          });
        })()]
      })]
    }), memoryFormOpen && (0, _jsxRuntime.jsxs)("div", {
      className: "memory-form",
      children: [(0, _jsxRuntime.jsx)("h4", {
        children: editingMemoryId ? tr('ویرایش خاطره', 'Edit memory') : tr('ثبت یک خاطره تازه', 'Add a new memory')
      }), (0, _jsxRuntime.jsx)("input", {
        value: memoryTitle,
        onChange: event => setMemoryTitle(event.target.value),
        placeholder: albumView === 'food' ? tr('نام غذا، مثلاً آبگوشت دونفره', 'Food name') : tr('عنوان خاطره، مثلاً اولین تماس تصویری', 'Memory title')
      }), (0, _jsxRuntime.jsx)("textarea", {
        value: memoryNote,
        onChange: event => setMemoryNote(event.target.value),
        placeholder: albumView === 'food' ? tr('دستور، خاطره‌ی طعم یا با چه کسی خوردیم…', 'Recipe or taste memory…') : tr('جزئیات، مکان یا حسی که داشتی…', 'Details or how it felt…')
      }), (0, _jsxRuntime.jsx)(_DualDatePicker.default, {
        className: "memory-date-select",
        label: tr('تاریخ خاطره', 'Memory date'),
        value: memoryDate,
        onChange: setMemoryDate,
        profile: profile,
        language: language,
        accent: "pink"
      }), albumView === 'food' && (0, _jsxRuntime.jsxs)("div", {
        className: "food-rating-input",
        "aria-label": tr('امتیاز قلبی', 'Heart rating'),
        children: [(0, _jsxRuntime.jsx)("span", {
          children: tr('چقدر دوستش داشتیم؟', 'How much did we love it?')
        }), [1, 2, 3, 4, 5].map(n => (0, _jsxRuntime.jsx)("button", {
          type: "button",
          className: n <= memoryRating ? 'on' : '',
          onClick: () => setMemoryRating(n),
          "aria-label": n + ' قلب',
          children: "\u2665"
        }, n))]
      }), (0, _jsxRuntime.jsxs)("label", {
        className: "memory-album-select",
        children: [tr('آلبوم', 'Album'), (0, _jsxRuntime.jsxs)("select", {
          value: memoryAlbumId,
          onChange: event => setMemoryAlbumId(event.target.value),
          children: [(0, _jsxRuntime.jsx)("option", {
            value: "",
            children: tr('بدون آلبوم', 'No album')
          }), ((_data$albums5 = data.albums) !== null && _data$albums5 !== void 0 ? _data$albums5 : []).map(album => (0, _jsxRuntime.jsx)("option", {
            value: album.id,
            children: album.title
          }, album.id))]
        })]
      }), (0, _jsxRuntime.jsxs)("label", {
        className: "photo-picker",
        children: [(0, _jsxRuntime.jsx)(_lucideReact.ImagePlus, {
          size: 18
        }), (0, _jsxRuntime.jsx)("span", {
          children: tr('افزودن عکس‌ها', 'Add photos')
        }), (0, _jsxRuntime.jsx)("small", {
          children: tr('عکس‌ها قبل از ذخیره خودکار فشرده می‌شوند · حداکثر ۱۰ عکس', 'Photos are automatically compressed before saving · up to 10')
        }), (0, _jsxRuntime.jsx)("input", {
          type: "file",
          accept: "image/*",
          multiple: true,
          onChange: event => {
            void handleMemoryPhotos(event.target.files);
            event.currentTarget.value = '';
          }
        })]
      }), compressingPhotos && (0, _jsxRuntime.jsx)("p", {
        className: "photo-status",
        children: tr('در حال بهینه‌سازی عکس‌ها…', 'Optimizing photos…')
      }), photoError && (0, _jsxRuntime.jsx)("p", {
        className: "photo-error",
        role: "alert",
        children: photoError
      }), pendingPhotos.length > 0 && (0, _jsxRuntime.jsx)("div", {
        className: "pending-photo-grid",
        children: pendingPhotos.map((photo, index) => (0, _jsxRuntime.jsxs)("div", {
          children: [(0, _jsxRuntime.jsx)("img", {
            src: photo,
            alt: "\u067E\u06CC\u0634\u200C\u0646\u0645\u0627\u06CC\u0634 \u0639\u06A9\u0633"
          }), (0, _jsxRuntime.jsx)("button", {
            type: "button",
            "aria-label": "\u062D\u0630\u0641 \u0639\u06A9\u0633 \u0627\u0646\u062A\u062E\u0627\u0628\u200C\u0634\u062F\u0647",
            onClick: () => setPendingPhotos(current => current.filter((_, i) => i !== index)),
            children: (0, _jsxRuntime.jsx)(_lucideReact.X, {
              size: 14
            })
          })]
        }, index))
      }), (0, _jsxRuntime.jsxs)("div", {
        className: "memory-form-actions",
        children: [(0, _jsxRuntime.jsxs)("button", {
          className: "primary-button",
          onClick: addMemory,
          disabled: compressingPhotos || !memoryTitle.trim(),
          children: [(0, _jsxRuntime.jsx)(_lucideReact.Plus, {
            size: 17
          }), editingMemoryId ? tr('ذخیره ویرایش', 'Save changes') : albumView === 'food' ? tr('ذخیره غذا', 'Save food') : tr('ذخیره خاطره', 'Save memory')]
        }), editingMemoryId && (0, _jsxRuntime.jsxs)("button", {
          type: "button",
          className: "memory-cancel",
          onClick: cancelMemoryEdit,
          children: [(0, _jsxRuntime.jsx)(_lucideReact.X, {
            size: 16
          }), tr('انصراف', 'Cancel')]
        })]
      })]
    }), (visibleMemories.length > 0 || !memorySearch) && (0, _jsxRuntime.jsxs)("div", {
      className: 'album2-grid album-book layout-' + (albumView === 'food' ? 'polaroid' : activeAlbumModel),
      onTouchStart: e => {
        var _e$touches$0$clientX, _e$touches$;
        albumTouch.current = (_e$touches$0$clientX = (_e$touches$ = e.touches[0]) === null || _e$touches$ === void 0 ? void 0 : _e$touches$.clientX) !== null && _e$touches$0$clientX !== void 0 ? _e$touches$0$clientX : null;
      },
      onTouchEnd: e => {
        var _e$changedTouches$;
        const st = albumTouch.current;
        const en = (_e$changedTouches$ = e.changedTouches[0]) === null || _e$changedTouches$ === void 0 ? void 0 : _e$changedTouches$.clientX;
        albumTouch.current = null;
        if (st === null || en === undefined || Math.abs(en - st) < 45) return;
        const cur = albumBookPage;
        if (en < st && cur < albumBookTotal - 1) {
          setAlbumFlip('next');
          setAlbumPage(cur + 1);
        } else if (en > st && cur > 0) {
          setAlbumFlip('prev');
          setAlbumPage(cur - 1);
        }
      },
      children: [albumBookPage === 0 && (0, _jsxRuntime.jsxs)("article", {
        className: 'album2-card album-page album-book-cover flip-' + albumFlip,
        "aria-label": tr('جلد آلبوم', 'Album cover'),
        children: [(0, _jsxRuntime.jsx)("div", {
          className: 'album-book-cover-art ' + albumBookCover,
          role: "img",
          "aria-label": albumBookTitle
        }), (0, _jsxRuntime.jsx)("div", {
          className: "album-book-cover-copy",
          children: (0, _jsxRuntime.jsx)("h4", {
            children: albumBookTitle
          })
        })]
      }), [...visibleMemories].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(Math.max(0, albumBookPage - 1), Math.max(0, albumBookPage - 1) + (albumBookPage > 0 && albumBookPage < albumBookTotal - 1 ? 1 : 0)).map((memory, memoryIndex, memoryList) => {
        var _data$albums6, _memory$photos, _memory$rating, _memory$rating2;
        const album = ((_data$albums6 = data.albums) !== null && _data$albums6 !== void 0 ? _data$albums6 : []).find(i => i.id === memory.albumId);
        const photos = (_memory$photos = memory.photos) !== null && _memory$photos !== void 0 ? _memory$photos : [];
        const monthKey = new Date(memory.createdAt).getFullYear() + '-' + new Date(memory.createdAt).getMonth();
        const prevMonthKey = memoryIndex > 0 ? new Date(memoryList[memoryIndex - 1].createdAt).getFullYear() + '-' + new Date(memoryList[memoryIndex - 1].createdAt).getMonth() : '';
        return (0, _jsxRuntime.jsxs)(_react.Fragment, {
          children: [monthKey !== prevMonthKey && (0, _jsxRuntime.jsx)("div", {
            className: "album2-month",
            children: new Intl.DateTimeFormat(language === 'fa' ? 'fa-IR' : 'en-CA', {
              month: 'long',
              year: 'numeric'
            }).format(new Date(memory.createdAt))
          }), (0, _jsxRuntime.jsxs)("article", {
            id: 'activity-memory-' + memory.id,
            className: 'album2-card album-page flip-' + albumFlip,
            children: [(0, _jsxRuntime.jsxs)("div", {
              className: "album2-photo",
              children: [photos[0] ? (0, _jsxRuntime.jsx)("button", {
                type: "button",
                onClick: () => setLightbox({
                  memoryId: memory.id,
                  index: 0
                }),
                "aria-label": tr('باز کردن عکس', 'Open photo'),
                children: (0, _jsxRuntime.jsx)("img", {
                  src: photos[0],
                  alt: memory.title
                })
              }) : (0, _jsxRuntime.jsx)("div", {
                className: "album2-nophoto",
                children: (0, _jsxRuntime.jsx)(_lucideReact.BookHeart, {
                  size: 22
                })
              }), photos.length > 1 && (0, _jsxRuntime.jsxs)("span", {
                className: "album2-count",
                children: [(0, _helpers.toFaDigits)(photos.length), " ", tr('عکس', 'photos')]
              })]
            }), (0, _jsxRuntime.jsxs)("div", {
              className: "album2-copy",
              children: [(0, _jsxRuntime.jsxs)("div", {
                className: "album2-tags",
                children: [album && (0, _jsxRuntime.jsx)("small", {
                  children: album.title
                }), memory.author && (0, _jsxRuntime.jsx)("small", {
                  className: memory.author === 'Kimia' ? 'who-kimia' : 'who-ramin',
                  children: memory.author === 'Kimia' ? tr('کیمیا', 'Kimia') : tr('رامین', 'Ramin')
                })]
              }), (0, _jsxRuntime.jsx)("h4", {
                children: memory.title
              }), memory.kind === 'food' && (0, _jsxRuntime.jsxs)("div", {
                className: "food-rating",
                children: ['♥'.repeat((_memory$rating = memory.rating) !== null && _memory$rating !== void 0 ? _memory$rating : 0), '♡'.repeat(5 - ((_memory$rating2 = memory.rating) !== null && _memory$rating2 !== void 0 ? _memory$rating2 : 0))]
              }), (0, _helpers.albumNoteText)(memory.note) && (0, _jsxRuntime.jsx)("p", {
                children: language === 'fa' ? (0, _helpers.albumNoteText)(memory.note) : memory.note
              }), (0, _jsxRuntime.jsxs)("div", {
                className: "album2-foot",
                children: [(0, _jsxRuntime.jsx)("time", {
                  children: new Intl.DateTimeFormat(language === 'fa' ? 'fa-IR-u-ca-persian' : 'en-CA', {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric'
                  }).format(new Date(memory.createdAt))
                }), (0, _jsxRuntime.jsxs)("span", {
                  className: "album2-actions",
                  children: [(0, _jsxRuntime.jsx)("button", {
                    type: "button",
                    "aria-label": tr('ویرایش', 'Edit'),
                    onClick: () => editMemory(memory.id),
                    children: (0, _jsxRuntime.jsx)(_lucideReact.Pencil, {
                      size: 15
                    })
                  }), (0, _jsxRuntime.jsx)("button", {
                    type: "button",
                    "aria-label": tr('حذف', 'Delete'),
                    onClick: () => {
                      if (window.confirm(tr('این خاطره حذف شود؟', 'Delete this memory?'))) deleteMemory(memory.id);
                    },
                    children: (0, _jsxRuntime.jsx)(_lucideReact.Trash2, {
                      size: 15
                    })
                  })]
                })]
              })]
            }), photos.length > 1 && (0, _jsxRuntime.jsx)("div", {
              className: "album2-thumbs",
              children: photos.slice(1, 5).map((photo, index) => (0, _jsxRuntime.jsx)("button", {
                type: "button",
                onClick: () => setLightbox({
                  memoryId: memory.id,
                  index: index + 1
                }),
                children: (0, _jsxRuntime.jsx)("img", {
                  src: photo,
                  alt: ""
                })
              }, index))
            })]
          })]
        }, memory.id + '-' + albumPage);
      }), albumBookPage === albumBookTotal - 1 && (0, _jsxRuntime.jsxs)("article", {
        className: 'album2-card album-page album-book-end flip-' + albumFlip,
        "aria-label": tr('پایان آلبوم', 'End of album'),
        children: [(0, _jsxRuntime.jsx)("div", {
          className: 'album-book-end-art ' + (albumEnding === 'back-cover' ? albumBookCover : 'ending-' + albumEnding),
          "aria-hidden": "true"
        }), (0, _jsxRuntime.jsxs)("div", {
          className: "album-book-end-copy",
          children: [albumEnding !== 'golomorgh' && (0, _jsxRuntime.jsxs)(_jsxRuntime.Fragment, {
            children: [(0, _jsxRuntime.jsx)("span", {
              "aria-hidden": "true",
              children: "\uD83D\uDC97"
            }), (0, _jsxRuntime.jsx)("h4", {
              children: tr('پایان آلبوم', 'End of album')
            })]
          }), (0, _jsxRuntime.jsx)("button", {
            type: "button",
            onClick: () => {
              setAlbumFlip('prev');
              setAlbumPage(0);
            },
            children: tr('برگشت به جلد', 'Back to the cover')
          })]
        })]
      })]
    }), (visibleMemories.length > 0 || !memorySearch) && (0, _jsxRuntime.jsxs)("nav", {
      className: "album-book-nav",
      "aria-label": tr('ورق زدن آلبوم', 'Album pages'),
      children: [(0, _jsxRuntime.jsxs)("button", {
        type: "button",
        disabled: albumBookPage <= 0,
        onClick: () => {
          setAlbumFlip('prev');
          setAlbumPage(albumBookPage - 1);
        },
        children: ["\u2039 ", tr('صفحه‌ی قبل', 'Previous')]
      }), (0, _jsxRuntime.jsxs)("span", {
        children: [albumBookPage === 0 ? tr('جلد آلبوم', 'Album cover') : albumBookPage === albumBookTotal - 1 ? tr('پایان آلبوم', 'End of album') : tr('صفحه', 'Page') + ' ' + (0, _helpers.toFaDigits)(albumBookPage) + ' ' + tr('از', 'of') + ' ' + (0, _helpers.toFaDigits)(visibleMemories.length), " \xB7 ", (0, _helpers.toFaDigits)(albumBookPage + 1), "/", (0, _helpers.toFaDigits)(albumBookTotal)]
      }), (0, _jsxRuntime.jsxs)("button", {
        type: "button",
        disabled: albumBookPage >= albumBookTotal - 1,
        onClick: () => {
          setAlbumFlip('next');
          setAlbumPage(albumBookPage + 1);
        },
        children: [tr('ورق بعدی', 'Next page'), " \u203A"]
      })]
    }), visibleMemories.length === 0 && memorySearch && (0, _jsxRuntime.jsxs)("div", {
      className: "album2-empty",
      children: [(0, _jsxRuntime.jsx)(_lucideReact.BookHeart, {
        size: 26
      }), (0, _jsxRuntime.jsx)("strong", {
        children: albumView === 'food' ? tr('هنوز غذایی ثبت نشده', 'No food yet') : memorySearch ? tr('خاطره‌ای با این جستجو پیدا نشد', 'No memory matches this search') : tr('در این فصل هنوز خاطره‌ای نیست', 'No memories this season yet')
      }), (0, _jsxRuntime.jsx)("span", {
        children: tr('با دکمه‌ی «خاطره‌ی تازه» اولین لحظه را ثبت کنید.', 'Add the first moment.')
      })]
    }), lightbox && (_memory$photos2 => {
      const memory = data.memories.find(item => item.id === lightbox.memoryId);
      const photos = (_memory$photos2 = memory === null || memory === void 0 ? void 0 : memory.photos) !== null && _memory$photos2 !== void 0 ? _memory$photos2 : [];
      const photo = photos[lightbox.index];
      return memory && photo ? (0, _jsxRuntime.jsxs)("div", {
        className: "memory-lightbox",
        role: "dialog",
        "aria-modal": "true",
        "aria-label": tr('نمایش عکس خاطره', 'Memory photo viewer'),
        onClick: () => setLightbox(null),
        children: [(0, _jsxRuntime.jsx)("button", {
          type: "button",
          className: "lightbox-close",
          "aria-label": tr('بستن', 'Close'),
          onClick: () => setLightbox(null),
          children: (0, _jsxRuntime.jsx)(_lucideReact.X, {
            size: 24
          })
        }), photos.length > 1 && (0, _jsxRuntime.jsx)("button", {
          type: "button",
          className: "lightbox-prev",
          "aria-label": tr('عکس قبلی', 'Previous photo'),
          onClick: event => {
            event.stopPropagation();
            setLightbox({
              memoryId: memory.id,
              index: (lightbox.index - 1 + photos.length) % photos.length
            });
          },
          children: (0, _jsxRuntime.jsx)(_lucideReact.ChevronRight, {
            size: 28
          })
        }), (0, _jsxRuntime.jsxs)("div", {
          className: "lightbox-content",
          onClick: event => event.stopPropagation(),
          onTouchStart: event => {
            var _event$touches$0$clie, _event$touches$;
            lightboxTouchStart.current = (_event$touches$0$clie = (_event$touches$ = event.touches[0]) === null || _event$touches$ === void 0 ? void 0 : _event$touches$.clientX) !== null && _event$touches$0$clie !== void 0 ? _event$touches$0$clie : null;
          },
          onTouchEnd: event => {
            var _event$changedTouches;
            const start = lightboxTouchStart.current;
            const end = (_event$changedTouches = event.changedTouches[0]) === null || _event$changedTouches === void 0 ? void 0 : _event$changedTouches.clientX;
            lightboxTouchStart.current = null;
            if (start === null || end === undefined || Math.abs(end - start) < 45 || photos.length < 2) return;
            setLightbox({
              memoryId: memory.id,
              index: (lightbox.index + (end < start ? 1 : -1) + photos.length) % photos.length
            });
          },
          children: [(0, _jsxRuntime.jsx)("img", {
            src: photo,
            alt: memory.title
          }), (0, _jsxRuntime.jsxs)("div", {
            className: "lightbox-caption",
            children: [(0, _jsxRuntime.jsxs)("span", {
              children: [lightbox.index + 1, " / ", photos.length]
            }), (0, _jsxRuntime.jsx)("h3", {
              children: memory.title
            }), (0, _jsxRuntime.jsx)("time", {
              children: new Intl.DateTimeFormat(language === 'fa' ? 'fa-IR' : 'en-CA', {
                dateStyle: 'full'
              }).format(new Date(memory.createdAt))
            }), (0, _jsxRuntime.jsx)("p", {
              children: memory.note
            })]
          })]
        }), photos.length > 1 && (0, _jsxRuntime.jsx)("button", {
          type: "button",
          className: "lightbox-next",
          "aria-label": tr('عکس بعدی', 'Next photo'),
          onClick: event => {
            event.stopPropagation();
            setLightbox({
              memoryId: memory.id,
              index: (lightbox.index + 1) % photos.length
            });
          },
          children: (0, _jsxRuntime.jsx)(_lucideReact.ChevronLeft, {
            size: 28
          })
        })]
      }) : null;
    })()]
  });
}

})
