Kimia.define("tabs/memories/screen", (exports, get, session) => {
"use strict";
const { Plus, BookHeart, Trash2, Pencil, X, ChevronLeft, ChevronRight, ImagePlus } = get("icons")
const { default: OverflowMenu } = get("components/OverflowMenu")
const { default: DualDatePicker } = get("components/DualDatePicker")
const { ALBUM_COVERS, ALBUM_ENDINGS, albumCoverOf } = get("tabs/memories/album-covers")
const { albumSeasonOf, ALBUM_SEASONS, toFaDigits, ALBUM_MODELS, albumNoteText, Time24Select } = get("app/helpers")
const { useModel } = get("tabs/memories/model")
function Screen(props) {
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
  } = useModel(props);
  const [introOpen, setIntroOpen] = ViewState.state(false);
  const [introWhen, setIntroWhen] = ViewState.state('next');
  const [introShowDate, setIntroShowDate] = ViewState.state('');
  const [introShowTime, setIntroShowTime] = ViewState.state('20:00');
  const [introDateError, setIntroDateError] = ViewState.state('');
  const fmtIntroDate = value => {
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return '';
    const fa = language === 'fa';
    return d.toLocaleDateString(fa ? 'fa-IR' : 'en-CA', {day: 'numeric', month: 'long', year: 'numeric'}) +
      (fa ? '، ساعت ' : ', ') + d.toLocaleTimeString(fa ? 'fa-IR' : 'en-CA', {hour: '2-digit', minute: '2-digit'});
  };
  return Dom.element("section", {
    className: 'content-card memory-library album2 season-' + activeSeason + ' model-' + activeAlbumModel + ' photoframe-' + ((_data$albumPhotoFrame = data.albumPhotoFrame) !== null && _data$albumPhotoFrame !== void 0 ? _data$albumPhotoFrame : 'auto') + (albumView === 'food' ? ' album-food-view' : ''),
    children: [Dom.element("header", {
      className: "album2-head album-season-arch",
      children: [Dom.element("div", {
        className: "album-arch-copy",
        children: Dom.element("h3", {
          children: [activeAlbum ? activeAlbum.title : tr('خاطرات ما', 'Our Memories'), (activeAlbum === null || activeAlbum === void 0 ? void 0 : activeAlbum.kind) === 'seasonal' ? ' · ' + (language === 'fa' ? (_ALBUM_SEASONS$find = ALBUM_SEASONS.find(x => x.id === activeSeason)) === null || _ALBUM_SEASONS$find === void 0 ? void 0 : _ALBUM_SEASONS$find.fa : (_ALBUM_SEASONS$find2 = ALBUM_SEASONS.find(x => x.id === activeSeason)) === null || _ALBUM_SEASONS$find2 === void 0 ? void 0 : _ALBUM_SEASONS$find2.en) : '']
        })
      }), Dom.element("div", {
        className: 'album-header-banner ' + ((activeAlbum === null || activeAlbum === void 0 ? void 0 : activeAlbum.kind) === 'food' ? 'food-photo' : 'season-photo-' + activeSeason),
        role: "img",
        "aria-label": albumView === 'food' ? tr('سفره‌ی ایرانی دونفره کنار حوض و ارسی', 'Persian table for two by the pool and stained-glass arch') : tr('حیاط ایرانی فصل خاطره‌ها', 'Seasonal Persian courtyard of memories')
      })]
    }), Dom.element("div", {
      className: "album-search",
      children: [Dom.element("span", {
        "aria-hidden": "true",
        children: "\uD83D\uDD0E"
      }), Dom.element("input", {
        value: memorySearch,
        onChange: e => {
          setMemorySearch(e.target.value);
          setAlbumPage(0);
        },
        placeholder: tr('جستجوی خاطره یا عکس؛ عنوان، متن، تاریخ یا آلبوم…', 'Search memories or photos…'),
        "aria-label": tr('جستجوی خاطره و عکس', 'Search memories and photos')
      }), memorySearch && Dom.element(Dom.group, {
        children: [Dom.element("b", {
          children: [toFaDigits(visibleMemories.length), " ", tr('نتیجه', 'results')]
        }), Dom.element("button", {
          type: "button",
          onClick: () => {
            setMemorySearch('');
            setAlbumPage(0);
          },
          "aria-label": tr('پاک کردن جستجو', 'Clear search'),
          children: "\xD7"
        })]
      })]
    }), Dom.element("button", {
      type: "button",
      className: 'intro-video-toggle' + (introOpen ? ' open' : ''),
      "aria-expanded": introOpen,
      onClick: () => setIntroOpen(v => !v),
      children: [Dom.element("span", {children: ["🎬 ", tr('فیلم‌های ورود ما', 'Our intro videos')]}),
        Dom.element("small", {children: toFaDigits((props.introAlbum || []).length) + ' ' + tr('فیلم', 'videos')}),
        Dom.element("span", {"aria-hidden": "true", children: introOpen ? '▴' : '▾'})]
    }), introOpen && Dom.element("div",{className:"intro-video-album",children:[
      Dom.element("p",{className:"muted",children:tr('هر فیلمی که برای هم می‌گذارید اینجا با تاریخ می‌ماند و هر وقت خواستید دوباره می‌بینیدش.','Every intro video you set for each other stays here with its date.')}),
      (props.introAlbum||[]).length?(props.introAlbum||[]).map(item=>Dom.element("div",{className:"entry",key:item.id,children:[
        Dom.element("div",{children:[
          Dom.element("strong",{children:(item.from==='woman'?(globalThis.Couple?.woman||tr('زن','Woman')):(globalThis.Couple?.man||tr('مرد','Man')))+' '+tr('برای','for')+' '+(item.from==='woman'?(globalThis.Couple?.man||tr('مرد','Man')):(globalThis.Couple?.woman||tr('زن','Woman')))}),
          Dom.element("small",{children:(item.createdTime?fmtIntroDate(item.createdTime):'')+(item.showAt&&Date.parse(item.showAt)>Date.now()?' · '+tr('نمایش در','Shows')+' '+fmtIntroDate(item.showAt):'')})
        ]}),
        Dom.element("button",{type:"button",className:"soft-button",onClick:()=>void props.playAlbumVideo(item),children:tr('پخش','Play')}),
        Dom.element(OverflowMenu,{id:'intro-video-'+item.id,label:tr('گزینه‌های این فیلم','Options for this video'),children:close=>Dom.element("button",{type:"button",role:"menuitem",className:"danger",onClick:()=>{close();if(window.confirm(tr('این فیلم برای هر دوی شما حذف شود؟','Delete this video for both of you?')))void props.deleteAlbumVideo(item)},children:[Dom.element(Trash2,{size:15}),tr('حذف فیلم','Delete video')]})})
      ]})):Dom.element("p",{className:"muted",children:tr('هنوز فیلمی گذاشته نشده است؛ از همین بخش برای شریکت فیلم بگذار.','No video yet; set one for your partner here.')}),
      props.replayVideo&&Dom.element("div",{className:"intro-video-replay",children:[
        Dom.element("video",{key:props.replayVideo.id,className:"intro-video-replay-player",src:props.replayVideo.url,autoPlay:true,playsInline:true,controls:true,preload:"metadata",
          ref:node=>{if(node&&node.dataset.started!=='1'){node.dataset.started='1';node.muted=false;node.scrollIntoView({behavior:'smooth',block:'center'});node.play().catch(()=>{})}}}),
        Dom.element("button",{type:"button",className:"soft-button",onClick:props.finishReplayVideo,children:tr('بستن فیلم','Close film')})
      ]}),
Dom.element("form",{className:"intro-video-form",onSubmit:async e=>{e.preventDefault();const form=e.currentTarget;if(introWhen==="scheduled"&&!introShowDate){setIntroDateError(tr('تاریخ نمایش را انتخاب کن.','Pick the show date.'));return}setIntroDateError('');const showAt=introWhen==="scheduled"?new Date(introShowDate+"T"+(introShowTime||"20:00")).toISOString():"";if(await props.uploadIntroVideo(form.elements.video.files?.[0],{showAt})){form.reset();setIntroWhen('next');setIntroShowDate('')}},children:[
        Dom.element("label",{children:[tr('فیلم','Video'),Dom.element("input",{type:"file",name:"video",accept:"video/*",required:true})]}),
        Dom.element("label",{children:[tr('کی نمایش داده شود؟','When to show?'),Dom.element("select",{name:"when",value:introWhen,onChange:e=>setIntroWhen(e.target.value),children:[
          Dom.element("option",{value:"next",children:tr('ورود بعدی شریکم','Partner next entry')}),
          Dom.element("option",{value:"scheduled",children:tr('تاریخ و ساعت مشخص','Specific date and time')})
        ]})]}),
        introWhen==="scheduled"&&Dom.element(DualDatePicker,{label:tr('تاریخ نمایش','Show date'),value:introShowDate,onChange:setIntroShowDate,profile:profile,language:language,accent:"pink"}),
        introWhen==="scheduled"&&Dom.element("label",{children:[tr('ساعت نمایش','Show time'),Dom.element(Time24Select,{value:introShowTime,onChange:setIntroShowTime,language:language,label:tr('ساعت نمایش','Show time')})]}),
        introDateError&&Dom.element("p",{className:"muted",role:"alert",children:introDateError}),
        Dom.element("button",{type:"submit",className:"primary-button",children:tr('ذخیره فیلم','Save video')})
      ]}),
            Dom.element("button",{type:"button",className:"soft-button",onClick:()=>void props.removeIntroVideo(),children:tr('لغو فیلم‌های دیده‌نشده‌ی من','Cancel my unseen videos')}),
      props.videoNotice&&Dom.element("p",{className:"muted",role:"status",children:props.videoNotice})
    ]}), Dom.element("div", {
      className: "album2-compact-row",
      children: [Dom.element("button", {
        type: "button",
        className: 'album2-albums-toggle' + (albumsDrawerOpen ? ' open' : ''),
        "aria-expanded": albumsDrawerOpen,
        onClick: () => setAlbumsDrawerOpen(v => !v),
        children: [Dom.element("span", {
          children: ["\uD83D\uDDBC\uFE0F ", tr('آلبوم‌ها', 'Albums')]
        }), Dom.element("small", {
          children: activeAlbum ? activeAlbum.title : tr('همه', 'All')
        }), Dom.element("span", {
          "aria-hidden": "true",
          children: albumsDrawerOpen ? '▴' : '▾'
        })]
      }), Dom.element("button", {
        type: "button",
        className: "memory-form-toggle",
        "aria-expanded": memoryFormOpen,
        onClick: () => setMemoryFormOpen(v => !v),
        children: [Dom.element("span", {
          children: editingMemoryId ? tr('ویرایش', 'Edit') : (activeAlbum === null || activeAlbum === void 0 ? void 0 : activeAlbum.kind) === 'food' ? tr('＋ غذای تازه', '＋ New food') : tr('＋ خاطره‌ی تازه', '＋ New memory')
        }), Dom.element("span", {
          "aria-hidden": "true",
          children: memoryFormOpen ? '▴' : '▾'
        })]
      })]
    }), albumsDrawerOpen && Dom.element("div", {
      className: "album2-albums-panel",
      children: [Dom.element("div", {
        className: "album2-shelves album-unified-list",
        children: [Dom.element("span", {
          className: "album-chip-wrap",
          children: Dom.element("button", {
            type: "button",
            className: activeAlbumId === 'all' ? 'active' : '',
            onClick: () => selectAlbum(null),
            children: [tr('همه', 'All'), " ", Dom.element("b", {
              children: toFaDigits(data.memories.length)
            })]
          })
        }), [...((_data$albums = data.albums) !== null && _data$albums !== void 0 ? _data$albums : [])].sort((a, b) => (a.kind === 'seasonal' ? 0 : a.kind === 'food' ? 1 : 2) - (b.kind === 'seasonal' ? 0 : b.kind === 'food' ? 1 : 2)).map(album => Dom.element("span", {
          className: "album-chip-wrap",
          children: [Dom.element("button", {
            type: "button",
            className: activeAlbumId === album.id ? 'active' : '',
            onClick: () => selectAlbum(album),
            children: [Dom.element("span", {
              className: "album-chip-title",
              children: album.title
            }), " ", Dom.element("b", {
              children: toFaDigits(albumCountOf(album))
            })]
          }), Dom.element(OverflowMenu, {
            id: 'album-menu-' + album.id,
            label: tr('گزینه‌های آلبوم ', 'Album options ') + album.title,
            wrapClassName: "album-chip-menu",
            buttonClassName: "album-chip-menu-button",
            iconSize: 16,
            children: close => Dom.element(Dom.group, {
              children: [Dom.element("button", {
                type: "button",
                role: "menuitem",
                onClick: () => {
                  close();
                  startEditAlbum(album);
                },
                children: ["\u270F\uFE0F ", tr('ویرایش آلبوم', 'Edit album')]
              }), Dom.element("button", {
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
        }, album.id)), Dom.element("details", {
          className: "album2-create",
          children: [Dom.element("summary", {
            children: ["\uFF0B ", tr('آلبوم تازه', 'New album')]
          }), Dom.element("div", {
            children: [Dom.element("input", {
              value: albumTitle,
              onChange: e => setAlbumTitle(e.target.value),
              onKeyDown: e => {
                if (e.key === 'Enter') createMemoryAlbum();
              },
              placeholder: tr('نام آلبوم؛ مثلاً سفرها', 'Album name')
            }), Dom.element("div", {
              className: "album-cover-picker",
              role: "radiogroup",
              "aria-label": tr('جلد آلبوم', 'Album cover'),
              children: ALBUM_COVERS.map(c => Dom.element("button", {
                type: "button",
                role: "radio",
                "aria-checked": newAlbumCover === c.id,
                className: 'album-cover-choice cover-' + c.id + (newAlbumCover === c.id ? ' selected' : ''),
                onClick: () => setNewAlbumCover(c.id),
                title: language === 'fa' ? c.fa : c.en,
                children: Dom.element("span", {
                  children: language === 'fa' ? c.fa : c.en
                })
              }, c.id))
            }), Dom.element("button", {
              type: "button",
              onClick: createMemoryAlbum,
              disabled: !albumTitle.trim(),
              children: tr('ساخت', 'Create')
            })]
          })]
        })]
      }), (activeAlbum === null || activeAlbum === void 0 ? void 0 : activeAlbum.kind) === 'seasonal' && Dom.element("div", {
        className: "album2-seasons",
        children: ALBUM_SEASONS.map(season => Dom.element("button", {
          type: "button",
          className: 'album2-season s-' + season.id + (activeSeason === season.id ? ' active' : ''),
          onClick: () => {
            setActiveSeason(season.id);
            setAlbumPage(0);
          },
          children: [Dom.element("span", {
            children: language === 'fa' ? season.fa.replace(' ما', '') : season.en.replace('Our ', '')
          }), Dom.element("b", {
            children: toFaDigits(data.memories.filter(m => m.kind !== 'food' && albumSeasonOf(m.createdAt) === season.id).length)
          })]
        }, season.id))
      }), editingAlbumId && Dom.element("div", {
        className: "album-edit-panel",
        children: [Dom.element("h4", {
          children: ["\u270F\uFE0F ", tr('ویرایش آلبوم', 'Edit album')]
        }), Dom.element("input", {
          value: editAlbumTitle,
          onChange: e => setEditAlbumTitle(e.target.value),
          onKeyDown: e => {
            if (e.key === 'Enter') saveEditAlbum();
          },
          placeholder: tr('نام آلبوم', 'Album name'),
          "aria-label": tr('نام آلبوم', 'Album name')
        }), Dom.element("div", {
          className: "album-cover-picker",
          role: "radiogroup",
          "aria-label": tr('جلد آلبوم', 'Album cover'),
          children: ALBUM_COVERS.map(c => Dom.element("button", {
            type: "button",
            role: "radio",
            "aria-checked": editAlbumCover === c.id,
            className: 'album-cover-choice cover-' + c.id + (editAlbumCover === c.id ? ' selected' : ''),
            onClick: () => setEditAlbumCover(c.id),
            title: language === 'fa' ? c.fa : c.en,
            children: Dom.element("span", {
              children: language === 'fa' ? c.fa : c.en
            })
          }, c.id))
        }), Dom.element("div", {
          className: "album-edit-actions",
          children: [Dom.element("button", {
            type: "button",
            onClick: saveEditAlbum,
            disabled: !editAlbumTitle.trim(),
            children: tr('ذخیره', 'Save')
          }), Dom.element("button", {
            type: "button",
            onClick: () => setEditingAlbumId(null),
            children: tr('لغو', 'Cancel')
          })]
        })]
      }), deletingAlbumId && (_data$albums2 => {
        const album = ((_data$albums2 = data.albums) !== null && _data$albums2 !== void 0 ? _data$albums2 : []).find(a => a.id === deletingAlbumId);
        if (!album) return null;
        return Dom.element("div", {
          className: "album-delete-panel",
          role: "alertdialog",
          "aria-label": tr('حذف آلبوم', 'Delete album'),
          children: [Dom.element("h4", {
            children: ["\uD83D\uDDD1\uFE0F ", tr('آلبوم «', 'Delete album “') + album.title + tr('» حذف شود؟', '”?')]
          }), Dom.element("p", {
            children: tr('خاطره‌های داخلش پاک نمی‌شوند؛ همه به «همه» برمی‌گردند و آنجا می‌مانند.', 'Its memories are not deleted; they all return to “All” and stay there.')
          }), Dom.element("div", {
            className: "album-edit-actions",
            children: [Dom.element("button", {
              type: "button",
              className: "danger",
              onClick: () => deleteAlbum(album.id),
              children: tr('حذف آلبوم، خاطره‌ها بمانند', 'Delete album, keep memories')
            }), Dom.element("button", {
              type: "button",
              onClick: () => setDeletingAlbumId(null),
              children: tr('لغو', 'Cancel')
            })]
          })]
        });
      })(), Dom.element("button", {
        type: "button",
        className: 'album-style-toggle' + (albumStyleOpen ? ' open' : ''),
        "aria-expanded": albumStyleOpen,
        onClick: () => setAlbumStyleOpen(v => !v),
        children: [Dom.element("span", {
          children: ["\uD83C\uDFA8 ", tr('مدل آلبوم، قاب عکس، جلد و پایان آلبوم', 'Album model, frame, cover & ending')]
        }), Dom.element("span", {
          "aria-hidden": "true",
          children: albumStyleOpen ? '▴' : '▾'
        })]
      }), albumStyleOpen && Dom.element("div", {
        className: "album-style-panel",
        children: [Dom.element(Dom.group, {
          children: [albumView === 'seasons' && Dom.element("div", {
            className: "album2-models",
            role: "listbox",
            "aria-label": tr('مدل آلبوم', 'Album model'),
            children: ALBUM_MODELS.map(model => Dom.element("button", {
              type: "button",
              className: 'album2-model m-' + model.id + (activeAlbumModel === model.id ? ' selected' : ''),
              onClick: () => {
                setData(old => {
                  var _old$albumSeasonModel;
                  return {
                    ...old,
                    albumSeasonModels: {
                      ...((_old$albumSeasonModel = old.albumSeasonModels) !== null && _old$albumSeasonModel !== void 0 ? _old$albumSeasonModel : {}),
                      [activeSeason]: model.id
                    }
                  };
                });
                if (visibleMemories.length) setAlbumPage(1);
              },
              children: [Dom.element("i", {
                "aria-hidden": "true",
                children: [Dom.element("u", {}), Dom.element("u", {}), Dom.element("u", {})]
              }), Dom.element("span", {
                children: model.fa.replace(/^[۰-۹0-9] · /, '')
              })]
            }, model.id))
          }), Dom.element("div", {
            className: "album2-framepick",
            role: "listbox",
            "aria-label": tr('قاب عکس‌ها', 'Photo frame'),
            children: [Dom.element("span", {
              children: tr('قاب عکس‌ها', 'Photo frame')
            }), [['auto', tr('خودکار فصلی', 'Seasonal auto')], ['golomorgh', tr('گل و مرغ', 'Gol-o-morgh')], ['polaroid', tr('پولاروید', 'Polaroid')], ['cinematic', tr('سینمایی', 'Cinematic')], ['simple', tr('ساده', 'Simple')]].map(([id, label]) => {
              var _data$albumPhotoFrame2;
              return Dom.element("button", {
                type: "button",
                className: 'frame-choice frame-choice-' + id + (((_data$albumPhotoFrame2 = data.albumPhotoFrame) !== null && _data$albumPhotoFrame2 !== void 0 ? _data$albumPhotoFrame2 : 'auto') === id ? ' selected' : ''),
                onClick: () => {
                  setData(old => ({
                    ...old,
                    albumPhotoFrame: id
                  }));
                  if (visibleMemories.length) setAlbumPage(1);
                },
                children: [Dom.element("i", {
                  "aria-hidden": "true"
                }), Dom.element("span", {
                  children: label
                })]
              }, id);
            }), Dom.element("small", {
              className: "album-frame-auto-note",
              children: {
                auto: tr('خودکار فصلی یعنی قاب هر عکس با فصلش عوض می‌شود: بهار شکوفه، تابستان دریا، پاییز برگ، زمستان برف.', 'Seasonal auto: the frame follows each memory season.'),
                golomorgh: tr('گل و مرغ یعنی قاب سنتی ایرانی، طلایی و فیروزه‌ای با گل و پرنده دور عکس.', 'Gol-o-morgh: a traditional Persian gold and turquoise frame.'),
                polaroid: tr('پولاروید یعنی مثل عکس چاپی قدیمی؛ حاشیه‌ی سفید پهن زیر عکس با نوشته‌ی «خاطره‌ی ما».', 'Polaroid: like an old printed photo with a wide white border below.'),
                cinematic: tr('سینمایی یعنی قاب مشکی مثل نوار فیلم، بالا و پایین عکس.', 'Cinematic: a black film-strip frame.'),
                simple: tr('ساده یعنی حاشیه‌ی سفید باریک و تمیز، بدون هیچ تزئینی.', 'Simple: a clean thin white border.')
              }[data.albumPhotoFrame || 'auto']
            })]
          })]
        }), Dom.element("div", {
          className: "album-ending-pick",
          role: "radiogroup",
          "aria-label": tr('پایان آلبوم', 'Album ending'),
          children: [Dom.element("span", {
            children: tr('پایان آلبوم', 'Album ending')
          }), Dom.element("div", {
            className: "album-ending-options",
            children: ALBUM_ENDINGS.map(e => Dom.element("button", {
              type: "button",
              role: "radio",
              "aria-checked": albumEnding === e.id,
              className: 'album-ending-choice' + (albumEnding === e.id ? ' selected' : ''),
              onClick: () => chooseAlbumEnding(e.id),
              children: [Dom.element("i", {
                "aria-hidden": "true",
                className: 'album-ending-preview ' + (e.id === 'back-cover' ? albumBookCover : 'ending-' + e.id)
              }), Dom.element("span", {
                children: language === 'fa' ? e.fa : e.en
              })]
            }, e.id))
          })]
        }), ((_data$albums3, _ALBUM_COVERS$find, _ALBUM_COVERS$find2) => {
          const album = activeAlbumId !== 'all' ? ((_data$albums3 = data.albums) !== null && _data$albums3 !== void 0 ? _data$albums3 : []).find(a => a.id === activeAlbumId) : undefined;
          return Dom.element("button", {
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
            children: ["\uD83D\uDDBC\uFE0F ", album ? tr('جلد این آلبوم', 'This album’s cover') + ': ' + (language === 'fa' ? (_ALBUM_COVERS$find = ALBUM_COVERS.find(c => c.id === albumCoverOf(album.cover))) === null || _ALBUM_COVERS$find === void 0 ? void 0 : _ALBUM_COVERS$find.fa : (_ALBUM_COVERS$find2 = ALBUM_COVERS.find(c => c.id === albumCoverOf(album.cover))) === null || _ALBUM_COVERS$find2 === void 0 ? void 0 : _ALBUM_COVERS$find2.en) : tr('جلد آلبوم', 'Album cover'), Dom.element("small", {
              children: album ? tr('برای تغییر، گالری جلدها را باز کن', 'Open the cover gallery to change it') : tr('از میان ۳۶ جلد برای آلبوم تازه انتخاب کن', 'Choose from 36 covers for a new album')
            })]
          });
        })(), coverGalleryOpen && (_data$albums4 => {
          const album = activeAlbumId !== 'all' ? ((_data$albums4 = data.albums) !== null && _data$albums4 !== void 0 ? _data$albums4 : []).find(a => a.id === activeAlbumId) : undefined;
          const selected = album ? albumCoverOf(album.cover) : albumCoverOf(newAlbumCover);
          return Dom.element("section", {
            className: "album-cover-gallery",
            id: "album-cover-gallery",
            "aria-label": tr('گالری جلد آلبوم', 'Album cover gallery'),
            children: [Dom.element("div", {
              className: "album-cover-gallery-head",
              children: [Dom.element("h4", {
                children: ["\uD83D\uDDBC\uFE0F ", tr('جلد آلبوم', 'Album cover')]
              }), Dom.element("button", {
                type: "button",
                onClick: () => setCoverGalleryOpen(false),
                children: tr('بستن', 'Close')
              })]
            }), Dom.element("p", {
              children: album ? tr('جلد «' + album.title + '» را انتخاب کن؛ همان لحظه روی کارت و سربرگ آلبوم دیده می‌شود.', 'Choose the cover for “' + album.title + '”; it appears on the album card and header right away.') : tr('یک جلد برای آلبوم تازه انتخاب کن، بعد از «آلبوم تازه» نامش را بنویس و بساز.', 'Choose a cover for the new album, then name and create it from “New album”.')
            }), Dom.element("div", {
              className: "album-cover-picker",
              role: "radiogroup",
              "aria-label": tr('جلد آلبوم', 'Album cover'),
              children: ALBUM_COVERS.map(c => Dom.element("button", {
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
                children: Dom.element("span", {
                  children: language === 'fa' ? c.fa : c.en
                })
              }, c.id))
            })]
          });
        })()]
      })]
    }), memoryFormOpen && Dom.element("div", {
      className: "memory-form",
      children: [Dom.element("h4", {
        children: editingMemoryId ? tr('ویرایش خاطره', 'Edit memory') : tr('ثبت یک خاطره تازه', 'Add a new memory')
      }), Dom.element("input", {
        value: memoryTitle,
        onChange: event => setMemoryTitle(event.target.value),
        placeholder: albumView === 'food' ? tr('نام غذا، مثلاً آبگوشت دونفره', 'Food name') : tr('عنوان خاطره، مثلاً اولین تماس تصویری', 'Memory title')
      }), Dom.element("textarea", {
        value: memoryNote,
        onChange: event => setMemoryNote(event.target.value),
        placeholder: albumView === 'food' ? tr('دستور، خاطره‌ی طعم یا با چه کسی خوردیم…', 'Recipe or taste memory…') : tr('جزئیات، مکان یا حسی که داشتی…', 'Details or how it felt…')
      }), Dom.element(DualDatePicker, {
        className: "memory-date-select",
        label: tr('تاریخ خاطره', 'Memory date'),
        value: memoryDate,
        onChange: setMemoryDate,
        profile: profile,
        language: language,
        accent: "pink"
      }), albumView === 'food' && Dom.element("div", {
        className: "food-rating-input",
        "aria-label": tr('امتیاز قلبی', 'Heart rating'),
        children: [Dom.element("span", {
          children: tr('چقدر دوستش داشتیم؟', 'How much did we love it?')
        }), [1, 2, 3, 4, 5].map(n => Dom.element("button", {
          type: "button",
          className: n <= memoryRating ? 'on' : '',
          onClick: () => setMemoryRating(n),
          "aria-label": n + ' قلب',
          children: "\u2665"
        }, n))]
      }), Dom.element("label", {
        className: "memory-album-select",
        children: [tr('آلبوم', 'Album'), Dom.element("select", {
          value: memoryAlbumId,
          onChange: event => setMemoryAlbumId(event.target.value),
          children: [Dom.element("option", {
            value: "",
            children: tr('بدون آلبوم', 'No album')
          }), ((_data$albums5 = data.albums) !== null && _data$albums5 !== void 0 ? _data$albums5 : []).map(album => Dom.element("option", {
            value: album.id,
            children: album.title
          }, album.id))]
        })]
      }), Dom.element("label", {
        className: "photo-picker",
        children: [Dom.element(ImagePlus, {
          size: 18
        }), Dom.element("span", {
          children: tr('افزودن عکس‌ها', 'Add photos')
        }), Dom.element("small", {
          children: tr('عکس‌ها قبل از ذخیره خودکار فشرده می‌شوند · حداکثر ۱۰ عکس', 'Photos are automatically compressed before saving · up to 10')
        }), Dom.element("input", {
          type: "file",
          accept: "image/*",
          multiple: true,
          onChange: event => {
            void handleMemoryPhotos(event.target.files);
            event.currentTarget.value = '';
          }
        })]
      }), compressingPhotos && Dom.element("p", {
        className: "photo-status",
        children: tr('در حال بهینه‌سازی عکس‌ها…', 'Optimizing photos…')
      }), photoError && Dom.element("p", {
        className: "photo-error",
        role: "alert",
        children: photoError
      }), pendingPhotos.length > 0 && Dom.element("div", {
        className: "pending-photo-grid",
        children: pendingPhotos.map((photo, index) => Dom.element("div", {
          children: [Dom.element("img", {
            src: photo,
            alt: "\u067E\u06CC\u0634\u200C\u0646\u0645\u0627\u06CC\u0634 \u0639\u06A9\u0633"
          }), Dom.element("button", {
            type: "button",
            "aria-label": "\u062D\u0630\u0641 \u0639\u06A9\u0633 \u0627\u0646\u062A\u062E\u0627\u0628\u200C\u0634\u062F\u0647",
            onClick: () => setPendingPhotos(current => current.filter((_, i) => i !== index)),
            children: Dom.element(X, {
              size: 14
            })
          })]
        }, index))
      }), Dom.element("div", {
        className: "memory-form-actions",
        children: [Dom.element("button", {
          className: "primary-button",
          onClick: addMemory,
          disabled: compressingPhotos || !memoryTitle.trim(),
          children: [Dom.element(Plus, {
            size: 17
          }), editingMemoryId ? tr('ذخیره ویرایش', 'Save changes') : albumView === 'food' ? tr('ذخیره غذا', 'Save food') : tr('ذخیره خاطره', 'Save memory')]
        }), editingMemoryId && Dom.element("button", {
          type: "button",
          className: "memory-cancel",
          onClick: cancelMemoryEdit,
          children: [Dom.element(X, {
            size: 16
          }), tr('انصراف', 'Cancel')]
        })]
      })]
    }), (visibleMemories.length > 0 || !memorySearch) && Dom.element("div", {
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
      children: [albumBookPage === 0 && Dom.element("article", {
        className: 'album2-card album-page album-book-cover flip-' + albumFlip,
        "aria-label": tr('جلد آلبوم', 'Album cover'),
        children: [Dom.element("div", {
          className: 'album-book-cover-art ' + albumBookCover,
          role: "img",
          "aria-label": albumBookTitle
        }), Dom.element("div", {
          className: "album-book-cover-copy",
          children: Dom.element("h4", {
            children: albumBookTitle
          })
        })]
      }), [...visibleMemories].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(Math.max(0, albumBookPage - 1), Math.max(0, albumBookPage - 1) + (albumBookPage > 0 && albumBookPage < albumBookTotal - 1 ? 1 : 0)).map((memory, memoryIndex, memoryList) => {
        var _data$albums6, _memory$photos, _memory$rating, _memory$rating2;
        const album = ((_data$albums6 = data.albums) !== null && _data$albums6 !== void 0 ? _data$albums6 : []).find(i => i.id === memory.albumId);
        const photos = (_memory$photos = memory.photos) !== null && _memory$photos !== void 0 ? _memory$photos : [];
        const monthKey = new Date(memory.createdAt).getFullYear() + '-' + new Date(memory.createdAt).getMonth();
        const prevMonthKey = memoryIndex > 0 ? new Date(memoryList[memoryIndex - 1].createdAt).getFullYear() + '-' + new Date(memoryList[memoryIndex - 1].createdAt).getMonth() : '';
        return Dom.element(Dom.group, {
          children: [monthKey !== prevMonthKey && Dom.element("div", {
            className: "album2-month",
            children: new Intl.DateTimeFormat(language === 'fa' ? 'fa-IR' : 'en-CA', {
              month: 'long',
              year: 'numeric'
            }).format(new Date(memory.createdAt))
          }), Dom.element("article", {
            id: 'activity-memory-' + memory.id,
            className: 'album2-card album-page flip-' + albumFlip,
            children: [Dom.element("div", {
              className: "album2-photo",
              children: [photos[0] ? Dom.element("button", {
                type: "button",
                onClick: () => setLightbox({
                  memoryId: memory.id,
                  index: 0
                }),
                "aria-label": tr('باز کردن عکس', 'Open photo'),
                children: Dom.element("img", {
                  src: photos[0],
                  alt: memory.title
                })
              }) : Dom.element("div", {
                className: "album2-nophoto",
                children: Dom.element(BookHeart, {
                  size: 22
                })
              }), photos.length > 1 && Dom.element("span", {
                className: "album2-count",
                children: [toFaDigits(photos.length), " ", tr('عکس', 'photos')]
              })]
            }), Dom.element("div", {
              className: "album2-copy",
              children: [Dom.element("div", {
                className: "album2-tags",
                children: [album && Dom.element("small", {
                  children: album.title
                }), memory.author && Dom.element("small", {
                  className: memory.author === 'Kimia' ? 'who-kimia' : 'who-ramin',
                  children: memory.author === 'Kimia' ? tr((globalThis.Couple?.woman??'زن'), (globalThis.Couple?.woman??'Woman')) : tr((globalThis.Couple?.man??'مرد'), (globalThis.Couple?.man??'Man'))
                })]
              }), Dom.element("h4", {
                children: memory.title
              }), memory.kind === 'food' && Dom.element("div", {
                className: "food-rating",
                children: ['♥'.repeat((_memory$rating = memory.rating) !== null && _memory$rating !== void 0 ? _memory$rating : 0), '♡'.repeat(5 - ((_memory$rating2 = memory.rating) !== null && _memory$rating2 !== void 0 ? _memory$rating2 : 0))]
              }), albumNoteText(memory.note) && Dom.element("p", {
                children: language === 'fa' ? albumNoteText(memory.note) : memory.note
              }), Dom.element("div", {
                className: "album2-foot",
                children: [Dom.element("time", {
                  children: new Intl.DateTimeFormat(language === 'fa' ? 'fa-IR-u-ca-persian' : 'en-CA', {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric'
                  }).format(new Date(memory.createdAt))
                }), Dom.element("span", {
                  className: "album2-actions",
                  children: Dom.element(OverflowMenu, {
                    id: 'memory-' + memory.id,
                    label: tr('گزینه‌های این خاطره', 'Memory options'),
                    wrapClassName: "memory-menu",
                    buttonClassName: "memory-menu-button",
                    iconSize: 16,
                    children: close => Dom.element(Dom.group, {
                      children: [Dom.element("button", {
                        type: "button",
                        role: "menuitem",
                        onClick: () => {
                          close();
                          editMemory(memory.id);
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
                          if (window.confirm(tr('این خاطره حذف شود؟', 'Delete this memory?'))) deleteMemory(memory.id);
                        },
                        children: [Dom.element(Trash2, {
                          size: 15
                        }), tr('حذف', 'Delete')]
                      })]
                    })
                  })
                })]
              })]
            }), photos.length > 1 && Dom.element("div", {
              className: "album2-thumbs",
              children: photos.slice(1, 5).map((photo, index) => Dom.element("button", {
                type: "button",
                onClick: () => setLightbox({
                  memoryId: memory.id,
                  index: index + 1
                }),
                children: Dom.element("img", {
                  src: photo,
                  alt: ""
                })
              }, index))
            })]
          })]
        }, memory.id + '-' + albumPage);
      }), albumBookPage === albumBookTotal - 1 && Dom.element("article", {
        className: 'album2-card album-page album-book-end flip-' + albumFlip,
        "aria-label": tr('پایان آلبوم', 'End of album'),
        children: [Dom.element("div", {
          className: 'album-book-end-art ' + (albumEnding === 'back-cover' ? albumBookCover : 'ending-' + albumEnding),
          "aria-hidden": "true"
        }), Dom.element("div", {
          className: "album-book-end-copy",
          children: [albumEnding !== 'golomorgh' && Dom.element(Dom.group, {
            children: [Dom.element("span", {
              "aria-hidden": "true",
              children: "\uD83D\uDC97"
            }), Dom.element("h4", {
              children: tr('پایان آلبوم', 'End of album')
            })]
          }), Dom.element("button", {
            type: "button",
            onClick: () => {
              setAlbumFlip('prev');
              setAlbumPage(0);
            },
            children: tr('برگشت به جلد', 'Back to the cover')
          })]
        })]
      })]
    }), (visibleMemories.length > 0 || !memorySearch) && Dom.element("nav", {
      className: "album-book-nav",
      "aria-label": tr('ورق زدن آلبوم', 'Album pages'),
      children: [Dom.element("button", {
        type: "button",
        disabled: albumBookPage <= 0,
        onClick: () => {
          setAlbumFlip('prev');
          setAlbumPage(albumBookPage - 1);
        },
        children: ["\u2039 ", tr('صفحه‌ی قبل', 'Previous')]
      }), Dom.element("span", {
        children: [albumBookPage === 0 ? tr('جلد آلبوم', 'Album cover') : albumBookPage === albumBookTotal - 1 ? tr('پایان آلبوم', 'End of album') : tr('صفحه', 'Page') + ' ' + toFaDigits(albumBookPage) + ' ' + tr('از', 'of') + ' ' + toFaDigits(visibleMemories.length), " \xB7 ", toFaDigits(albumBookPage + 1), "/", toFaDigits(albumBookTotal)]
      }), Dom.element("button", {
        type: "button",
        disabled: albumBookPage >= albumBookTotal - 1,
        onClick: () => {
          setAlbumFlip('next');
          setAlbumPage(albumBookPage + 1);
        },
        children: [tr('ورق بعدی', 'Next page'), " \u203A"]
      })]
    }), visibleMemories.length === 0 && memorySearch && Dom.element("div", {
      className: "album2-empty",
      children: [Dom.element(BookHeart, {
        size: 26
      }), Dom.element("strong", {
        children: albumView === 'food' ? tr('هنوز غذایی ثبت نشده', 'No food yet') : memorySearch ? tr('خاطره‌ای با این جستجو پیدا نشد', 'No memory matches this search') : tr('در این فصل هنوز خاطره‌ای نیست', 'No memories this season yet')
      }), Dom.element("span", {
        children: tr('با دکمه‌ی «خاطره‌ی تازه» اولین لحظه را ثبت کنید.', 'Add the first moment.')
      })]
    }), lightbox && (_memory$photos2 => {
      const memory = data.memories.find(item => item.id === lightbox.memoryId);
      const photos = (_memory$photos2 = memory === null || memory === void 0 ? void 0 : memory.photos) !== null && _memory$photos2 !== void 0 ? _memory$photos2 : [];
      const photo = photos[lightbox.index];
      return memory && photo ? Dom.element("div", {
        className: "memory-lightbox",
        role: "dialog",
        "aria-modal": "true",
        "aria-label": tr('نمایش عکس خاطره', 'Memory photo viewer'),
        onClick: () => setLightbox(null),
        children: [Dom.element("button", {
          type: "button",
          className: "lightbox-close",
          "aria-label": tr('بستن', 'Close'),
          onClick: () => setLightbox(null),
          children: Dom.element(X, {
            size: 24
          })
        }), photos.length > 1 && Dom.element("button", {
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
          children: Dom.element(ChevronRight, {
            size: 28
          })
        }), Dom.element("div", {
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
          children: [Dom.element("img", {
            src: photo,
            alt: memory.title
          }), Dom.element("div", {
            className: "lightbox-caption",
            children: [Dom.element("span", {
              children: [lightbox.index + 1, " / ", photos.length]
            }), Dom.element("h3", {
              children: memory.title
            }), Dom.element("time", {
              children: new Intl.DateTimeFormat(language === 'fa' ? 'fa-IR' : 'en-CA', {
                dateStyle: 'full'
              }).format(new Date(memory.createdAt))
            }), Dom.element("p", {
              children: memory.note
            })]
          })]
        }), photos.length > 1 && Dom.element("button", {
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
          children: Dom.element(ChevronLeft, {
            size: 28
          })
        })]
      }) : null;
    })()]
  });
}

Object.assign(exports, { default: Screen })
})
