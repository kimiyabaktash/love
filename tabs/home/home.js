Kimia.define("tabs/home/screen", (exports, get, session) => {
"use strict";
const { HAFEZ_FALS } = get("poems")
const { HAFEZ_ORNAMENTS } = get("ornaments")
const { cardBackground } = get("tabs/loveCards/love-cards")
const { Heart, Images, Check, HeartPulse, BookHeart, ChevronLeft, Bell } = get("icons")
const { default: SectionArt } = get("components/SectionArt")
const { SkyHomeCard } = get("sky")
const { default: DailyTasksCard } = get("tabs/calendar/daily-tasks")
const { buildMoodTrend, moodLabelsOf, moodPeriodRange, MOOD_OPTIONS, summarizeMoodRange, localDateKey } = get("lib/state-normalize")
const { homeMoodCards } = get("tabs/home/home-mood")
const { sharedSkySentence } = get("tabs/mood/sky-model")
const { relativeActivityTime, toFaDigits } = get("app/helpers")
const { useModel } = get("tabs/home/model")
function Screen(props) {
  var _nav$find, _data$memories, _data$memories2;
  const {
    tr,
    language,
    data,
    profile,
    setData,
    section,
    setSection,
    setLoveTab,
    unreadActivityCount,
    openActivity,
    setCalendarTab,
    isUnreadActivity,
    moodRecords,
    quoteIndex,
    stickerDef,
    sendArtUrl,
    setWorkDayView,
    nav,
    recentActivities,
    activityKindLabel,
    activityKindIcon,
    falTodayRecord,
    recordTodayFal
  } = useModel(props);
  return Dom.element(Dom.group, {
    children: [Dom.element("section", {
      className: "welcome-card home-welcome-banner home-hafiz-banner home-fortune-card",
      children: [Dom.element("img", {
        className: "hafez-ornament hafez-ornament-top-start",
        src: HAFEZ_ORNAMENTS.topStart,
        alt: "",
        "aria-hidden": "true",
        draggable: false
      }), Dom.element("img", {
        className: "hafez-ornament hafez-ornament-top-end",
        src: HAFEZ_ORNAMENTS.topEnd,
        alt: "",
        "aria-hidden": "true",
        draggable: false
      }), Dom.element("img", {
        className: "hafez-ornament hafez-ornament-bottom-start",
        src: HAFEZ_ORNAMENTS.bottomStart,
        alt: "",
        "aria-hidden": "true",
        draggable: false
      }), Dom.element("img", {
        className: "hafez-ornament hafez-ornament-bottom-end",
        src: HAFEZ_ORNAMENTS.bottomEnd,
        alt: "",
        "aria-hidden": "true",
        draggable: false
      }), Dom.element(Heart, {
        className: "home-fortune-watermark",
        size: 64,
        fill: "currentColor",
        "aria-hidden": "true"
      }), Dom.element("div", {
        className: "home-fortune-topline",
        children: [Dom.element("div", {
          className: "home-fortune-heading",
          children: tr('فال امروز ما', 'Our daily fortune')
        }), Dom.element("div", {
          className: "home-fortune-signature",
          children: [Dom.element("span", {
            className: "fortune-name-kimia",
            children: [tr((globalThis.Couple?.woman??'زن'), (globalThis.Couple?.woman??'Woman')), " \uD83E\uDE77"]
          }), Dom.element("span", {
            className: "fortune-name-sep",
            "aria-hidden": "true",
            children: "\xB7"
          }), Dom.element("span", {
            className: "fortune-name-ramin",
            children: ["\uD83E\uDE75 ", tr((globalThis.Couple?.man??'مرد'), (globalThis.Couple?.man??'Man'))]
          })]
        })]
      }), Dom.element("div", {
        className: "home-fortune-content",
        children: [Dom.element("div", {
          className: "home-fortune-poem",
          dir: language === 'fa' ? 'rtl' : 'ltr',
          children: (language === 'fa' ? HAFEZ_FALS[quoteIndex].fa : HAFEZ_FALS[quoteIndex].en).split('\n').map((line, i) => Dom.element("span", {
            className: "hafez-hemistich",
            children: line
          }, i))
        }), Dom.element("div", {
          className: "home-fortune-divider"
        }), Dom.element("div", {
          className: "home-fortune-reflection-label",
          children: tr('تفسیر فال', 'Fortune interpretation')
        }), Dom.element("p", {
          className: "home-fortune-reflection",
          dir: language === 'fa' ? 'rtl' : 'ltr',
          children: language === 'fa' ? HAFEZ_FALS[quoteIndex].reflectionFa : HAFEZ_FALS[quoteIndex].reflectionEn
        })]
      }, quoteIndex), Dom.element("div", {
        className: "home-fortune-actions",
        children: Dom.element("button", {
          type: "button",
          className: "home-fortune-save",
          onClick: recordTodayFal,
          children: falTodayRecord ? Dom.element(Dom.group, {
            children: [Dom.element(Check, {
              size: 15
            }), tr('در فال امروز ما ثبت شد', 'Recorded in Our Daily Fal')]
          }) : Dom.element(Dom.group, {
            children: [Dom.element(BookHeart, {
              size: 15
            }), tr('ثبت در فال امروز ما', 'Record in Our Daily Fal')]
          })
        })
      })]
    }), Dom.element("div", {
      className: "section-heading home-page-heading",
      children: [Dom.element("div", {
        children: Dom.element("h2", {
          children: (_nav$find = nav.find(item => item.id === section)) === null || _nav$find === void 0 ? void 0 : _nav$find.label
        })
      }), Dom.element("span", {
        className: "today",
        children: new Intl.DateTimeFormat(language === 'fa' ? 'fa-IR' : 'en-CA', {
          dateStyle: 'full',
          timeZone: 'Asia/Tehran'
        }).format(new Date())
      })]
    }), Dom.element(SectionArt, {
      kind: "home"
    }), Dom.element(SkyHomeCard, {
      language: language,
      onOpen: () => setSection('sky')
    }), Dom.element("section", {
      className: "home-mood-card",
      "aria-label": tr('حال دل ما', 'Our Hearts Today'),
      children: (() => {
        // 1.1.0.37 — Kimiya models 1+2: watercolor banner + shared
        // sentence + two hearts side by side (pink Kimiya, blue Ramin).
        let privateLog = null;
        try { privateLog = JSON.parse(session.getItem('us-care-log-private') || 'null'); } catch {}
        const cards = homeMoodCards({ records: moodRecords, profile, careShare: data.careShare, privateLog, todayKey: localDateKey(new Date()) });
        const sentence = sharedSkySentence(cards.Kimia.isToday ? cards.Kimia.labels : [], cards.Ramin.isToday ? cards.Ramin.labels : []);
        const nameOf = owner => owner === 'Kimia' ? (globalThis.Couple?.woman ?? tr('زن', 'Woman')) : (globalThis.Couple?.man ?? tr('مرد', 'Man'));
        const labelText = label => language === 'fa' ? label : (MOOD_OPTIONS.find(m => m.label === label) || {}).en || label;
        const heartCard = owner => {
          const card = cards[owner];
          const emojis = card.labels.map(label => (MOOD_OPTIONS.find(m => m.label === label) || {}).emoji || '').filter(Boolean).join(' ');
          return Dom.element("article", {
            className: "home-mood-heart home-mood-heart-" + owner.toLowerCase() + (card.isToday ? "" : " is-waiting"),
            children: [
              Dom.element("div", { className: "home-mood-heart-head", children: [
                Dom.element("span", { className: "home-mood-heart-icon", "aria-hidden": "true", children: owner === 'Kimia' ? "💗" : "💙" }),
                Dom.element("strong", { children: nameOf(owner) + (owner === profile ? " · " + tr('من', 'me') : "") })
              ] }),
              card.isToday ? Dom.element(Dom.group, { children: [
                emojis && Dom.element("p", { className: "home-mood-stickers", "aria-hidden": "true", children: emojis }),
                Dom.element("p", { className: "home-mood-feelings", children: card.feelings.length ? card.feelings.map(labelText).join('، ') : tr('حال امروز ثبت شده', 'Checked in today') }),
                Dom.element("p", { className: "home-mood-energy", "aria-label": tr('انرژی ', 'Energy ') + card.energyLevel + tr(' از ۵', ' of 5'), children: [1, 2, 3, 4, 5].map(i => Dom.element("span", { className: "home-mood-energy-heart" + (card.energyLevel >= i ? " is-lit" : ""), "aria-hidden": "true", children: "♥" }, i)) }),
                card.needs.length > 0 && Dom.element("p", { className: "home-mood-need", children: [Dom.element("span", { "aria-hidden": "true", children: "✦ " }), tr('امروز لازم دارد: ', 'Needs today: '), Dom.element("b", { children: card.needs.join('، ') })] })
              ] }) : Dom.element("p", { className: "home-mood-empty", children: tr('هنوز ثبت نکرده؛ منتظر همدلت هستیم ✨', 'Not saved yet; waiting for your other heart ✨') })
            ]
          }, owner);
        };
        return [
          Dom.element(SectionArt, { kind: "mood", className: "home-mood-banner" }),
          Dom.element("h3", { className: "home-mood-title", children: tr('حال دل ما', 'Our Hearts Today') }),
          Dom.element("p", { className: "home-mood-sentence", children: "«" + (language === 'fa' ? sentence.fa : sentence.en) + "»" }),
          Dom.element("div", { className: "home-mood-hearts", children: [heartCard('Kimia'), heartCard('Ramin')] }),
          Dom.element("button", {
            type: "button",
            className: "home-mood-open",
            onClick: () => {
              session.setItem('jump', JSON.stringify({ kind: 'mood-checkin' }));
              setSection('mood');
            },
            children: tr('ثبت حال امروز 💗', 'Save today’s mood 💗')
          })
        ];
      })()
    }), Dom.element("section", {
      className: "home-sticker-card",
      "aria-label": tr('استیکر عاشقانه‌ی ما', 'Our love stickers'),
      children: [Dom.element("div", {
        className: "home-sticker-heading",
        children: [Dom.element("span", {
          "aria-hidden": "true",
          children: "\uD83D\uDC97"
        }), Dom.element("div", {
          children: [Dom.element("h3", {
            children: tr('استیکر عاشقانه‌ی ما', 'Our love stickers')
          }), Dom.element("p", {
            children: tr(("آخرین استیکر "+(globalThis.Couple?.woman??'زن')+" و "+(globalThis.Couple?.man??'مرد')+"، کنار هم"), ((globalThis.Couple?.woman??'Woman')+"’s and "+(globalThis.Couple?.man??'Man')+"’s latest stickers, side by side"))
          })]
        })]
      }), Dom.element("div", {
        className: "home-sticker-duo",
        children: ['Kimia', 'Ramin'].map(author => {
          var _data$stickerSends, _st$emoji;
          const send = [...((_data$stickerSends = data.stickerSends) !== null && _data$stickerSends !== void 0 ? _data$stickerSends : [])].filter(item => item.author === author).sort((a, b) => {
            var _b$createdAt, _a$createdAt;
            return String((_b$createdAt = b.createdAt) !== null && _b$createdAt !== void 0 ? _b$createdAt : '').localeCompare(String((_a$createdAt = a.createdAt) !== null && _a$createdAt !== void 0 ? _a$createdAt : ''));
          })[0];
          const isKimia = author === 'Kimia';
          if (!send) return Dom.element("div", {
            className: 'home-sticker-person home-sticker-empty-person ' + (isKimia ? 'author-kimia' : 'author-ramin'),
            children: [Dom.element("span", {
              "aria-hidden": "true",
              children: isKimia ? '🩷' : '🩵'
            }), Dom.element("p", {
              children: isKimia ? tr(((globalThis.Couple?.woman??'زن')+" هنوز استیکری نفرستاده؛ اولین استیکر صورتی‌ات رو با جمله‌ی خودت بفرست 🌸"), ((globalThis.Couple?.woman??'Woman')+" has not sent a sticker yet; send your first pink sticker with your own words 🌸")) : tr(((globalThis.Couple?.man??'مرد')+" هنوز استیکری نفرستاده؛ اولین استیکر آبی‌ات رو با جمله‌ی خودت بفرست 🩵"), ((globalThis.Couple?.man??'Man')+" has not sent a sticker yet; send your first blue sticker with your own words 🩵"))
            }), Dom.element("small", {
              className: "home-sticker-meta",
              children: Dom.element("b", {
                className: isKimia ? 'home-sticker-who-kimia' : 'home-sticker-who-ramin',
                children: isKimia ? tr((globalThis.Couple?.woman??'زن'), (globalThis.Couple?.woman??'Woman')) : tr((globalThis.Couple?.man??'مرد'), (globalThis.Couple?.man??'Man'))
              })
            })]
          }, author);
          const st = stickerDef(send.stickerId);
          const artUrl = sendArtUrl(send);
          return Dom.element("figure", {
            className: 'home-sticker-person home-sticker-figure author-' + (isKimia ? 'kimia' : 'ramin'),
            style: send.background ? {
              background: cardBackground(send.background).css
            } : undefined,
            children: [artUrl ? Dom.element("img", {
              className: "home-sticker-img",
              src: artUrl,
              alt: st ? language === 'fa' ? st.labelFa : st.labelEn : tr('استیکر عاشقانه', 'Love sticker')
            }) : Dom.element("span", {
              className: "home-sticker-emoji",
              "aria-hidden": "true",
              children: (_st$emoji = st === null || st === void 0 ? void 0 : st.emoji) !== null && _st$emoji !== void 0 ? _st$emoji : '💗'
            }), Dom.element("figcaption", {
              className: "home-sticker-caption",
              children: send.caption
            }), !artUrl && Dom.element("small", {
              className: "home-sticker-missing",
              children: send.imageHash ? tr('در حال رسیدن عکس استیکر…', 'The sticker photo is on its way…') : tr('عکس این استیکر روی این گوشی نیست.', 'This sticker’s photo is not on this phone.')
            }), Dom.element("small", {
              className: "home-sticker-meta",
              children: [Dom.element("b", {
                className: isKimia ? 'home-sticker-who-kimia' : 'home-sticker-who-ramin',
                children: isKimia ? tr((globalThis.Couple?.woman??'زن'), (globalThis.Couple?.woman??'Woman')) : tr((globalThis.Couple?.man??'مرد'), (globalThis.Couple?.man??'Man'))
              }), " \xB7 ", relativeActivityTime(send.createdAt, language)]
            })]
          }, author);
        })
      }), Dom.element("button", {
        type: "button",
        className: "home-sticker-send",
        onClick: () => {
          setLoveTab('cards');
          setSection('love');
        },
        children: tr('💗 فرستادن استیکر تازه', '💗 Send a new sticker')
      })]
    }), Dom.element("section", {
      className: "home-activity-card",
      "aria-label": tr('تازه‌های ما', 'Our latest'),
      children: [Dom.element("div", {
        className: "home-activity-heading",
        children: [Dom.element("div", {
          children: [Dom.element("span", {
            className: "home-activity-icon",
            children: Dom.element(Bell, {
              size: 16
            })
          }), Dom.element("div", {
            children: [Dom.element("h3", {
              children: tr('تازه‌های ما', 'Our latest')
            }), Dom.element("p", {
              children: tr('تازه‌ترین خبرها از طرف مقابل', 'The latest from your partner')
            })]
          })]
        }), unreadActivityCount > 0 && Dom.element("span", {
          className: "home-activity-count",
          children: [language === 'fa' ? toFaDigits(unreadActivityCount) : unreadActivityCount, " ", tr('فعالیت جدید', 'new activities')]
        })]
      }), recentActivities.length ? Dom.element("div", {
        className: "home-activity-list",
        children: recentActivities.map(item => {
          const unread = isUnreadActivity(item);
          return Dom.element("article", {
            className: 'home-activity-item ' + (item.author === 'Kimia' ? 'author-kimia' : 'author-ramin') + ' ' + (unread ? 'is-unread' : 'is-read'),
            children: Dom.element("button", {
              type: "button",
              className: "home-activity-open",
              onClick: () => openActivity(item),
              children: [Dom.element("span", {
                className: "home-activity-kind",
                children: activityKindIcon(item.kind)
              }), Dom.element("span", {
                className: "home-activity-copy",
                children: [Dom.element("strong", {
                  children: item.title
                }), Dom.element("small", {
                  children: [Dom.element("b", {
                    className: item.author === 'Kimia' ? 'who-kimia' : 'who-ramin',
                    children: item.author === 'Kimia' ? tr((globalThis.Couple?.woman??'زن'), (globalThis.Couple?.woman??'Woman')) : tr((globalThis.Couple?.man??'مرد'), (globalThis.Couple?.man??'Man'))
                  }), " \xB7 ", activityKindLabel(item.kind)]
                })]
              }), Dom.element("time", {
                children: relativeActivityTime(item.createdAt, language)
              }), unread && Dom.element("i", {
                className: "activity-unread-dot",
                "aria-label": tr('خوانده‌نشده', 'Unread')
              })]
            })
          }, item.id);
        })
      }) : Dom.element("div", {
        className: "home-activity-empty",
        children: [Dom.element(Heart, {
          size: 17
        }), Dom.element("span", {
          children: tr('فعلاً خبر تازه‌ای نیست؛ همین که طرف مقابل چیزی ثبت کند، اینجا می‌بینی 🌸', 'No new updates yet; your partner’s next shared moment will appear here 🌸')
        })]
      }), Dom.element("button", {
        type: "button",
        className: "home-activity-view-all",
        onClick: () => setSection('activity'),
        children: [tr('مشاهده‌ی همه‌ی تازه‌های ما', 'View all our latest'), " ", Dom.element(ChevronLeft, {
          size: 15
        })]
      })]
    }), Dom.element("section", {
      className: "home-relationship-summary home-mood-compact",
      "aria-label": tr('حال دل ما', 'Our Hearts'),
      role: "button",
      tabIndex: 0,
      onClick: () => setSection('mood'),
      onKeyDown: e => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          setSection('mood');
        }
      },
      children: (() => {
        const latest = owner => moodRecords.filter(m => m.owner === owner).sort((a, b) => {
          var _b$createdAt2, _a$createdAt2;
          return String((_b$createdAt2 = b.createdAt) !== null && _b$createdAt2 !== void 0 ? _b$createdAt2 : '').localeCompare(String((_a$createdAt2 = a.createdAt) !== null && _a$createdAt2 !== void 0 ? _a$createdAt2 : ''));
        })[0];
        const people = ['Kimia', 'Ramin'].map(owner => ({
          owner,
          record: latest(owner)
        }));
        const todayPeople = summarizeMoodRange(moodRecords, moodPeriodRange('day'));
        const todayScore = todayPeople.every(person => person.score !== null) ? Math.round(todayPeople.reduce((sum, person) => {
          var _person$score;
          return sum + ((_person$score = person.score) !== null && _person$score !== void 0 ? _person$score : 0);
        }, 0) / 2) : null;
        const week = buildMoodTrend(moodRecords, 'week');
        const wavePath = key => {
          const pts = week.map((point, i) => point[key] === null ? null : [week.length === 1 ? 50 : i * (100 / (week.length - 1)), 28 - point[key] * 0.24]).filter(Boolean);
          return pts.map((pt, i) => (i === 0 ? 'M' : 'L') + pt[0].toFixed(1) + ' ' + pt[1].toFixed(1)).join(' ');
        };
        const feelingChips = record => record ? moodLabelsOf(record).map(label => {
          var _option$emoji, _option$en;
          const option = MOOD_OPTIONS.find(item => item.label === label);
          return Dom.element("span", {
            className: "home-mood-feeling",
            children: [Dom.element("span", {
              "aria-hidden": "true",
              children: (_option$emoji = option === null || option === void 0 ? void 0 : option.emoji) !== null && _option$emoji !== void 0 ? _option$emoji : '💗'
            }), language === 'fa' ? label : (_option$en = option === null || option === void 0 ? void 0 : option.en) !== null && _option$en !== void 0 ? _option$en : label]
          }, label);
        }) : Dom.element("span", {
          className: "home-mood-feeling home-mood-empty",
          children: tr('هنوز ثبت نشده', 'Not shared yet')
        });
        return Dom.element(Dom.group, {
          children: [Dom.element("div", {
            className: "home-mood-compact-top",
            children: [Dom.element("span", {
              className: "home-relationship-icon",
              children: Dom.element(HeartPulse, {
                size: 18
              })
            }), Dom.element("h3", {
              children: tr('حال دل ما', 'Our Hearts')
            }), Dom.element("strong", {
              className: "home-mood-today-score",
              children: [todayScore === null ? '—' : language === 'fa' ? toFaDigits(todayScore) : todayScore, Dom.element("small", {
                children: tr('امتیاز مشترک امروز', 'Shared score today')
              })]
            })]
          }), Dom.element("div", {
            className: "home-mood-compact-people",
            children: people.map(({
              owner,
              record
            }) => Dom.element("div", {
              className: 'home-mood-compact-person ' + (owner === 'Kimia' ? 'kimia' : 'ramin'),
              children: [Dom.element("b", {
                children: owner === 'Kimia' ? '🩷 ' + tr((globalThis.Couple?.woman??'زن'), (globalThis.Couple?.woman??'Woman')) : '🩵 ' + tr((globalThis.Couple?.man??'مرد'), (globalThis.Couple?.man??'Man'))
              }), Dom.element("div", {
                className: "home-mood-feelings",
                children: feelingChips(record)
              }), Dom.element("small", {
                children: record ? relativeActivityTime(record.createdAt, language) : tr('در انتظار ثبت', 'Waiting for check-in')
              })]
            }, owner))
          }), Dom.element("div", {
            className: "home-mood-week-wave",
            "aria-label": tr('موج حال این هفته', 'This week’s mood wave'),
            children: [Dom.element("svg", {
              viewBox: "0 0 100 32",
              preserveAspectRatio: "none",
              "aria-hidden": "true",
              children: [Dom.element("path", {
                className: "home-mood-wave-kimia",
                d: wavePath('kimia')
              }), Dom.element("path", {
                className: "home-mood-wave-ramin",
                d: wavePath('ramin')
              })]
            }), Dom.element("span", {
              children: tr('موج این هفته', 'This week')
            })]
          }), Dom.element("button", {
            type: "button",
            className: "home-mood-checkin",
            onClick: e => {
              e.stopPropagation();
              setSection('mood');
              window.setTimeout(() => {
                var _document$getElementB;
                return (_document$getElementB = document.getElementById('care-log-home')) === null || _document$getElementB === void 0 ? void 0 : _document$getElementB.scrollIntoView({
                  behavior: 'smooth',
                  block: 'start'
                });
              }, 80);
            },
            children: tr('حالم رو ثبت کنم', 'Check in my mood')
          })]
        });
      })()
    }), Dom.element("section", {
      className: "home-album-preview letters-shared-album",
      "aria-label": tr('پیش‌نمایش آلبوم لحظه‌های ما', 'Shared album preview'),
      children: [Dom.element("div", {
        className: "letters-album-heading",
        children: [Dom.element("div", {
          children: [Dom.element("span", {
            className: "eyebrow",
            children: tr('لحظه‌های دوست‌داشتنی ما', 'OUR LITTLE MOMENTS')
          }), Dom.element("h5", {
            children: tr('خاطرات ما', 'Our Memories')
          })]
        }), Dom.element(Images, {
          size: 19
        })]
      }), ((_data$memories = data.memories) !== null && _data$memories !== void 0 ? _data$memories : []).filter(memory => {
        var _memory$photos;
        return (_memory$photos = memory.photos) === null || _memory$photos === void 0 ? void 0 : _memory$photos.length;
      }).slice(0, 4).length ? Dom.element("div", {
        className: "letters-polaroid-strip",
        children: ((_data$memories2 = data.memories) !== null && _data$memories2 !== void 0 ? _data$memories2 : []).filter(memory => {
          var _memory$photos2;
          return (_memory$photos2 = memory.photos) === null || _memory$photos2 === void 0 ? void 0 : _memory$photos2.length;
        }).slice(0, 4).map((memory, index) => Dom.element("article", {
          className: 'letters-polaroid polaroid-tone-' + index % 4,
          children: [Dom.element("img", {
            src: memory.photos[0],
            alt: memory.title
          }), Dom.element("span", {
            children: memory.title
          })]
        }, memory.id))
      }) : Dom.element("p", {
        className: "letters-album-empty",
        children: tr('اولین عکس‌های دونفره‌تان را در آلبوم ثبت کنید تا اینجا نمایش داده شوند.', 'Add your first shared photos to see them featured here.')
      }), Dom.element("button", {
        type: "button",
        className: "home-album-view-all",
        onClick: () => setSection('memories'),
        children: [tr('مشاهده همه', 'View all'), " ", Dom.element(ChevronLeft, {
          size: 15
        })]
      })]
    }), Dom.element(DailyTasksCard, {
      data: data,
      profile: profile,
      language: language,
      update: setData,
      variant: "home",
      onOpen: () => {
        setSection('dates');
        setCalendarTab('work');
        setWorkDayView('tasks');
      }
    })]
  });
}

Object.assign(exports, { default: Screen })
})
