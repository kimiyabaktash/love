import { Bell, BookHeart, Check, ChevronLeft, Heart, HeartPulse, Images } from '../../ui/icons.js';
import { SectionArt } from '../../ui/section.js';
import { SkyHomeCard } from '../sky/screen.js';
import { localDateKey, toFaDigits, relativeActivityTime, useHome } from './model.js';
import { HAFEZ_FALS } from './poems.js';
const HAFEZ_ORNAMENTS = window.kimiaOrnaments;
const _jsx = (type, props, key) => React.createElement(type, key == null ? props : {...props,key})
const _jsxs = _jsx, _Fragment = React.Fragment
export function HomeTab(props) {
  var _nav$find, _data$stickerSends2, _data$memories, _data$memories2;
  const {
    section,
    setSection,
    language,
    profile,
    tr,
    data,
    moodRecords,
    setData,
    quoteIndex,
    savedFortunes,
    setSavedFortunes,
    setLoveTab,
    vaultUrls,
    stickerDef,
    stickerArtUrlFor,
    renderStickerSyncBadge,
    setMoodTab,
    nav,
    isUnreadActivity,
    recentActivities,
    unreadActivityCount,
    activityKindLabel,
    activityKindIcon,
    openActivity
  } = useHome(props);
  return _jsxs(_Fragment, {
    children: [_jsxs("section", {
      className: "welcome-card home-welcome-banner home-hafiz-banner home-fortune-card",
      children: [_jsx("img", {
        className: "hafez-ornament hafez-ornament-top-start",
        src: HAFEZ_ORNAMENTS.topStart,
        alt: "",
        "aria-hidden": "true",
        draggable: false
      }), _jsx("img", {
        className: "hafez-ornament hafez-ornament-top-end",
        src: HAFEZ_ORNAMENTS.topEnd,
        alt: "",
        "aria-hidden": "true",
        draggable: false
      }), _jsx("img", {
        className: "hafez-ornament hafez-ornament-bottom-start",
        src: HAFEZ_ORNAMENTS.bottomStart,
        alt: "",
        "aria-hidden": "true",
        draggable: false
      }), _jsx("img", {
        className: "hafez-ornament hafez-ornament-bottom-end",
        src: HAFEZ_ORNAMENTS.bottomEnd,
        alt: "",
        "aria-hidden": "true",
        draggable: false
      }), _jsx(Heart, {
        className: "home-fortune-watermark",
        size: 64,
        fill: "currentColor",
        "aria-hidden": "true"
      }), _jsxs("div", {
        className: "home-fortune-topline",
        children: [_jsx("div", {
          className: "home-fortune-heading",
          children: tr('فال امروز ما', 'Our daily fortune')
        }), _jsxs("div", {
          className: "home-fortune-signature",
          children: [_jsxs("span", {
            className: "fortune-name-kimia",
            children: [tr('کیمیا', 'Kimia'), " \uD83E\uDE77"]
          }), _jsx("span", {
            className: "fortune-name-sep",
            "aria-hidden": "true",
            children: "\xB7"
          }), _jsxs("span", {
            className: "fortune-name-ramin",
            children: ["\uD83E\uDE75 ", tr('رامین', 'Ramin')]
          })]
        })]
      }), _jsxs("div", {
        className: "home-fortune-content",
        children: [_jsx("div", {
          className: "home-fortune-poem",
          dir: language === 'fa' ? 'rtl' : 'ltr',
          children: (language === 'fa' ? HAFEZ_FALS[quoteIndex].fa : HAFEZ_FALS[quoteIndex].en).split('\n').map((line, i) => _jsx("span", {
            className: "hafez-hemistich",
            children: line
          }, i))
        }), _jsx("div", {
          className: "home-fortune-divider"
        }), _jsx("div", {
          className: "home-fortune-reflection-label",
          children: tr('تفسیر فال', 'Fortune interpretation')
        }), _jsx("p", {
          className: "home-fortune-reflection",
          dir: language === 'fa' ? 'rtl' : 'ltr',
          children: language === 'fa' ? HAFEZ_FALS[quoteIndex].reflectionFa : HAFEZ_FALS[quoteIndex].reflectionEn
        })]
      }, quoteIndex), _jsx("div", {
        className: "home-fortune-actions",
        children: _jsx("button", {
          type: "button",
          className: "home-fortune-save",
          onClick: () => {
            const savedKey = quoteIndex;
            if (savedFortunes.includes(savedKey)) return;
            const poem = HAFEZ_FALS[quoteIndex];
            const body = (language === 'fa' ? poem.fa : poem.en) + '\n\n' + tr('تفسیر فال حافظ', 'Hafez fortune interpretation') + '\n' + (language === 'fa' ? poem.reflectionFa : poem.reflectionEn);
            setData(old => {
              var _old$letters;
              return {
                ...old,
                letters: [{
                  id: crypto.randomUUID(),
                  title: tr('فال حافظ', 'Hafez fortune'),
                  body,
                  author: profile === 'Ramin' ? 'Ramin' : 'Kimia',
                  date: localDateKey(new Date()),
                  createdAt: new Date().toISOString()
                }, ...((_old$letters = old.letters) !== null && _old$letters !== void 0 ? _old$letters : [])]
              };
            });
            setSavedFortunes(old => [...old, savedKey]);
          },
          children: savedFortunes.includes(quoteIndex) ? _jsxs(_Fragment, {
            children: [_jsx(Check, {
              size: 15
            }), tr('منتقل شد', 'Saved')]
          }) : _jsxs(_Fragment, {
            children: [_jsx(BookHeart, {
              size: 15
            }), tr('انتقال به دلنوشته', 'Save to letters')]
          })
        })
      })]
    }), _jsxs("div", {
      className: "section-heading home-page-heading",
      children: [_jsx("div", {
        children: _jsx("h2", {
          children: (_nav$find = nav.find(item => item.id === section)) === null || _nav$find === void 0 ? void 0 : _nav$find.label
        })
      }), _jsx("span", {
        className: "today",
        children: new Intl.DateTimeFormat(language === 'fa' ? 'fa-IR' : 'en-CA', {
          dateStyle: 'full',
          timeZone: 'Asia/Tehran'
        }).format(new Date())
      })]
    }), _jsx(SectionArt, {
      kind: "home"
    }), _jsx(SkyHomeCard, {
      language: language,
      onOpen: () => setSection('sky')
    }), _jsxs("section", {
      className: "home-sticker-card",
      "aria-label": tr('استیکر عاشقانه‌ی ما', 'Our love stickers'),
      children: [_jsxs("div", {
        className: "home-sticker-heading",
        children: [_jsx("span", {
          "aria-hidden": "true",
          children: "\uD83D\uDC97"
        }), _jsxs("div", {
          children: [_jsx("h3", {
            children: tr('استیکر عاشقانه‌ی ما', 'Our love stickers')
          }), _jsx("p", {
            children: tr('آخرین استیکر کیمیا و رامین، کنار هم', 'Kimia’s and Ramin’s latest stickers, side by side')
          })]
        })]
      }), _jsx("div", {
        className: "home-sticker-duo",
        children: ['Kimia', 'Ramin'].map(author => {
          var _data$stickerSends, _ref, _st$emoji;
          const send = [...((_data$stickerSends = data.stickerSends) !== null && _data$stickerSends !== void 0 ? _data$stickerSends : [])].filter(item => item.author === author).sort((a, b) => {
            var _b$createdAt, _a$createdAt;
            return String((_b$createdAt = b.createdAt) !== null && _b$createdAt !== void 0 ? _b$createdAt : '').localeCompare(String((_a$createdAt = a.createdAt) !== null && _a$createdAt !== void 0 ? _a$createdAt : ''));
          })[0];
          const isKimia = author === 'Kimia';
          if (!send) return _jsxs("div", {
            className: 'home-sticker-person home-sticker-empty-person ' + (isKimia ? 'author-kimia' : 'author-ramin'),
            children: [_jsx("span", {
              "aria-hidden": "true",
              children: isKimia ? '🩷' : '🩵'
            }), _jsx("p", {
              children: isKimia ? tr('کیمیا هنوز استیکری نفرستاده؛ اولین استیکر صورتی‌ات رو با جمله‌ی خودت بفرست 🌸', 'Kimia has not sent a sticker yet; send your first pink sticker with your own words 🌸') : tr('رامین هنوز استیکری نفرستاده؛ اولین استیکر آبی‌ات رو با جمله‌ی خودت بفرست 🩵', 'Ramin has not sent a sticker yet; send your first blue sticker with your own words 🩵')
            }), _jsx("small", {
              className: "home-sticker-meta",
              children: _jsx("b", {
                className: isKimia ? 'home-sticker-who-kimia' : 'home-sticker-who-ramin',
                children: isKimia ? tr('کیمیا', 'Kimia') : tr('رامین', 'Ramin')
              })
            })]
          }, author);
          const st = stickerDef(send.stickerId);
          const artUrl = (_ref = send.artId ? vaultUrls[send.artId] : undefined) !== null && _ref !== void 0 ? _ref : st ? stickerArtUrlFor(st, send.author) : vaultUrls[send.stickerId];
          return _jsxs("figure", {
            className: 'home-sticker-person home-sticker-figure author-' + (isKimia ? 'kimia' : 'ramin'),
            style: send.background ? {
              background: send.background
            } : undefined,
            children: [artUrl ? _jsx("img", {
              className: "home-sticker-img",
              src: artUrl,
              alt: st ? language === 'fa' ? st.labelFa : st.labelEn : tr('استیکر عاشقانه', 'Love sticker')
            }) : _jsx("span", {
              className: "home-sticker-emoji",
              "aria-hidden": "true",
              children: (_st$emoji = st === null || st === void 0 ? void 0 : st.emoji) !== null && _st$emoji !== void 0 ? _st$emoji : '💗'
            }), _jsx("figcaption", {
              className: "home-sticker-caption",
              children: send.caption
            }), !artUrl && _jsx("small", {
              className: "home-sticker-missing",
              children: tr('عکس خصوصی این استیکر هنوز روی این گوشی نیست؛ تا رسیدنش ایموجی جایگزین دیده می‌شود.', 'The private image is not on this phone yet; an emoji shows until it arrives.')
            }), _jsxs("small", {
              className: "home-sticker-meta",
              children: [_jsx("b", {
                className: isKimia ? 'home-sticker-who-kimia' : 'home-sticker-who-ramin',
                children: isKimia ? tr('کیمیا', 'Kimia') : tr('رامین', 'Ramin')
              }), " \xB7 ", relativeActivityTime(send.createdAt, language)]
            })]
          }, author);
        })
      }), ((_data$stickerSends2 = data.stickerSends) !== null && _data$stickerSends2 !== void 0 ? _data$stickerSends2 : []).some(send => {
        var _ref2;
        return !((_ref2 = send.artId ? vaultUrls[send.artId] : undefined) !== null && _ref2 !== void 0 ? _ref2 : stickerDef(send.stickerId) ? stickerArtUrlFor(stickerDef(send.stickerId), send.author) : vaultUrls[send.stickerId]);
      }) && renderStickerSyncBadge(), _jsx("button", {
        type: "button",
        className: "home-sticker-send",
        onClick: () => {
          setLoveTab('cards');
          setSection('love');
        },
        children: tr('💗 فرستادن استیکر تازه', '💗 Send a new sticker')
      })]
    }), _jsxs("section", {
      className: "home-activity-card",
      "aria-label": tr('تازه‌های ما', 'Our latest'),
      children: [_jsxs("div", {
        className: "home-activity-heading",
        children: [_jsxs("div", {
          children: [_jsx("span", {
            className: "home-activity-icon",
            children: _jsx(Bell, {
              size: 16
            })
          }), _jsxs("div", {
            children: [_jsx("h3", {
              children: tr('تازه‌های ما', 'Our latest')
            }), _jsx("p", {
              children: tr('تازه‌ترین خبرها از طرف مقابل', 'The latest from your partner')
            })]
          })]
        }), unreadActivityCount > 0 && _jsxs("span", {
          className: "home-activity-count",
          children: [language === 'fa' ? toFaDigits(unreadActivityCount) : unreadActivityCount, " ", tr('فعالیت جدید', 'new activities')]
        })]
      }), recentActivities.length ? _jsx("div", {
        className: "home-activity-list",
        children: recentActivities.map(item => {
          const unread = isUnreadActivity(item);
          return _jsx("article", {
            className: 'home-activity-item ' + (item.author === 'Kimia' ? 'author-kimia' : 'author-ramin') + ' ' + (unread ? 'is-unread' : 'is-read'),
            children: _jsxs("button", {
              type: "button",
              className: "home-activity-open",
              onClick: () => openActivity(item),
              children: [_jsx("span", {
                className: "home-activity-kind",
                children: activityKindIcon(item.kind)
              }), _jsxs("span", {
                className: "home-activity-copy",
                children: [_jsx("strong", {
                  children: item.title
                }), _jsxs("small", {
                  children: [_jsx("b", {
                    className: item.author === 'Kimia' ? 'who-kimia' : 'who-ramin',
                    children: item.author === 'Kimia' ? tr('کیمیا', 'Kimia') : tr('رامین', 'Ramin')
                  }), " \xB7 ", activityKindLabel(item.kind)]
                })]
              }), _jsx("time", {
                children: relativeActivityTime(item.createdAt, language)
              }), unread && _jsx("i", {
                className: "activity-unread-dot",
                "aria-label": tr('خوانده‌نشده', 'Unread')
              })]
            })
          }, item.id);
        })
      }) : _jsxs("div", {
        className: "home-activity-empty",
        children: [_jsx(Heart, {
          size: 17
        }), _jsx("span", {
          children: tr('فعلاً خبر تازه‌ای نیست؛ همین که طرف مقابل چیزی ثبت کند، اینجا می‌بینی 🌸', 'No new updates yet; your partner’s next shared moment will appear here 🌸')
        })]
      }), _jsxs("button", {
        type: "button",
        className: "home-activity-view-all",
        onClick: () => setSection('activity'),
        children: [tr('مشاهده‌ی همه‌ی تازه‌های ما', 'View all our latest'), " ", _jsx(ChevronLeft, {
          size: 15
        })]
      })]
    }), _jsx("section", {
      className: "home-relationship-summary home-mood-compact",
      "aria-label": tr('حال دل ما', 'Our Hearts'),
      role: "button",
      tabIndex: 0,
      onClick: () => {
        setMoodTab('relationship');
        setSection('mood');
      },
      onKeyDown: e => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          setMoodTab('relationship');
          setSection('mood');
        }
      },
      children: ((_props$todayScore, _props$week) => {
        const latest = owner => moodRecords.filter(m => m.owner === owner).sort((a, b) => {
          var _b$createdAt2, _a$createdAt2;
          return String((_b$createdAt2 = b.createdAt) !== null && _b$createdAt2 !== void 0 ? _b$createdAt2 : '').localeCompare(String((_a$createdAt2 = a.createdAt) !== null && _a$createdAt2 !== void 0 ? _a$createdAt2 : ''));
        })[0];
        const people = ['Kimia', 'Ramin'].map(owner => ({
          owner,
          record: latest(owner)
        }));
        const todayScore = (_props$todayScore = props.todayScore) !== null && _props$todayScore !== void 0 ? _props$todayScore : null;
        const week = (_props$week = props.week) !== null && _props$week !== void 0 ? _props$week : [];
        const wavePath = key => {
          const pts = week.map((point, i) => point[key] === null ? null : [week.length === 1 ? 50 : i * (100 / (week.length - 1)), 28 - point[key] * 0.24]).filter(Boolean);
          return pts.map((pt, i) => (i === 0 ? 'M' : 'L') + pt[0].toFixed(1) + ' ' + pt[1].toFixed(1)).join(' ');
        };
        const feelingChips = record => record ? record.labels.map(label => {
          var _record$options, _option$emoji, _option$en;
          const option = (_record$options = record.options) === null || _record$options === void 0 ? void 0 : _record$options.find(item => item.label === label);
          return _jsxs("span", {
            className: "home-mood-feeling",
            children: [_jsx("span", {
              "aria-hidden": "true",
              children: (_option$emoji = option === null || option === void 0 ? void 0 : option.emoji) !== null && _option$emoji !== void 0 ? _option$emoji : '💗'
            }), language === 'fa' ? label : (_option$en = option === null || option === void 0 ? void 0 : option.en) !== null && _option$en !== void 0 ? _option$en : label]
          }, label);
        }) : _jsx("span", {
          className: "home-mood-feeling home-mood-empty",
          children: tr('هنوز ثبت نشده', 'Not shared yet')
        });
        return _jsxs(_Fragment, {
          children: [_jsxs("div", {
            className: "home-mood-compact-top",
            children: [_jsx("span", {
              className: "home-relationship-icon",
              children: _jsx(HeartPulse, {
                size: 18
              })
            }), _jsx("h3", {
              children: tr('حال دل ما', 'Our Hearts')
            }), _jsxs("strong", {
              className: "home-mood-today-score",
              children: [todayScore === null ? '—' : language === 'fa' ? toFaDigits(todayScore) : todayScore, _jsx("small", {
                children: tr('امتیاز مشترک امروز', 'Shared score today')
              })]
            })]
          }), _jsx("div", {
            className: "home-mood-compact-people",
            children: people.map(({
              owner,
              record
            }) => _jsxs("div", {
              className: 'home-mood-compact-person ' + (owner === 'Kimia' ? 'kimia' : 'ramin'),
              children: [_jsx("b", {
                children: owner === 'Kimia' ? '🩷 ' + tr('کیمیا', 'Kimia') : '🩵 ' + tr('رامین', 'Ramin')
              }), _jsx("div", {
                className: "home-mood-feelings",
                children: feelingChips(record)
              }), _jsx("small", {
                children: record ? relativeActivityTime(record.createdAt, language) : tr('در انتظار ثبت', 'Waiting for check-in')
              })]
            }, owner))
          }), _jsxs("div", {
            className: "home-mood-week-wave",
            "aria-label": tr('موج حال این هفته', 'This week’s mood wave'),
            children: [_jsxs("svg", {
              viewBox: "0 0 100 32",
              preserveAspectRatio: "none",
              "aria-hidden": "true",
              children: [_jsx("path", {
                className: "home-mood-wave-kimia",
                d: wavePath('kimia')
              }), _jsx("path", {
                className: "home-mood-wave-ramin",
                d: wavePath('ramin')
              })]
            }), _jsx("span", {
              children: tr('موج این هفته', 'This week')
            })]
          }), _jsx("button", {
            type: "button",
            className: "home-mood-checkin",
            onClick: e => {
              e.stopPropagation();
              setMoodTab('mine');
              setSection('mood');
            },
            children: tr('حالم رو ثبت کنم', 'Check in my mood')
          })]
        });
      })()
    }), _jsxs("section", {
      className: "home-album-preview letters-shared-album",
      "aria-label": tr('پیش‌نمایش آلبوم لحظه‌های ما', 'Shared album preview'),
      children: [_jsxs("div", {
        className: "letters-album-heading",
        children: [_jsxs("div", {
          children: [_jsx("span", {
            className: "eyebrow",
            children: tr('لحظه‌های دوست‌داشتنی ما', 'OUR LITTLE MOMENTS')
          }), _jsx("h5", {
            children: tr('خاطرات ما', 'Our Memories')
          })]
        }), _jsx(Images, {
          size: 19
        })]
      }), ((_data$memories = data.memories) !== null && _data$memories !== void 0 ? _data$memories : []).filter(memory => {
        var _memory$photos;
        return (_memory$photos = memory.photos) === null || _memory$photos === void 0 ? void 0 : _memory$photos.length;
      }).slice(0, 4).length ? _jsx("div", {
        className: "letters-polaroid-strip",
        children: ((_data$memories2 = data.memories) !== null && _data$memories2 !== void 0 ? _data$memories2 : []).filter(memory => {
          var _memory$photos2;
          return (_memory$photos2 = memory.photos) === null || _memory$photos2 === void 0 ? void 0 : _memory$photos2.length;
        }).slice(0, 4).map((memory, index) => _jsxs("article", {
          className: 'letters-polaroid polaroid-tone-' + index % 4,
          children: [_jsx("img", {
            src: memory.photos[0],
            alt: memory.title
          }), _jsx("span", {
            children: memory.title
          })]
        }, memory.id))
      }) : _jsx("p", {
        className: "letters-album-empty",
        children: tr('اولین عکس‌های دونفره‌تان را در آلبوم ثبت کنید تا اینجا نمایش داده شوند.', 'Add your first shared photos to see them featured here.')
      }), _jsxs("button", {
        type: "button",
        className: "home-album-view-all",
        onClick: () => setSection('memories'),
        children: [tr('مشاهده همه', 'View all'), " ", _jsx(ChevronLeft, {
          size: 15
        })]
      })]
    })]
  });
}
