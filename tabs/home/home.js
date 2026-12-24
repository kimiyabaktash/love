Kimia.define("tabs/home/screen", (exports, get, session) => {
"use strict";
const { HAFEZ_FALS } = get("poems")
const { HAFEZ_ORNAMENTS } = get("ornaments")
const { default: StickerSheetCell } = get("components/StickerSheetCell")
const { default: LanternCard } = get("components/LanternCard")
const { unreadIncoming, homeLanternCard, markCardSeen } = get("lib/love-cards")
const { LANTERN_CLOSED } = get("components/lantern-assets")
const { pickMoodSheet } = get("lib/sticker-sheets")
const { Heart, Images, Check, BookHeart, ChevronLeft, Bell } = get("icons")
const { default: SectionArt } = get("components/SectionArt")
const { SkyHomeCard } = get("sky")
const { default: DailyTasksCard } = get("tabs/calendar/daily-tasks")
const { MOOD_OPTIONS, localDateKey } = get("lib/state-normalize")
const { homeMoodCards } = get("tabs/home/home-mood")
const { sharedSkySentence } = get("tabs/mood/sky-model")
const { energyLabelOfLevel } = get("tabs/mood/mood-unified")
const { relativeActivityTime, toFaDigits } = get("app/helpers")
const { isOnlinePresence, lastSeenText, presenceClockText } = get("lib/presence")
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
    setWorkDayView,
    nav,
    recentActivities,
    activityKindLabel,
    activityKindIcon,
    falTodayRecord,
    recordTodayFal
  } = useModel(props);
  // Lantern just opened on home stays lit here so the recipient actually
  // sees the sticker/sentence/surprise; closing it clears this only.
  const [openedLanternId, setOpenedLanternId] = ViewState.state(null);
  const [presenceClock, setPresenceClock] = ViewState.state(Date.now());
  ViewState.watch(() => {
    const timer = window.setInterval(() => setPresenceClock(Date.now()), 30000);
    return () => window.clearInterval(timer);
  }, []);
  // Model 1 (Kimia): small partner-presence card at the top of home.
  // Reciprocal — each phone shows the other person. Times are the
  // real last stamp, shown in Tehran and Regina; nothing is invented
  // when no presence has been recorded yet.
  const partnerPresenceCard = (() => {
    const partner = profile === 'Kimia' ? 'Ramin' : 'Kimia';
    const partnerName = partner === 'Kimia'
      ? (globalThis.Couple?.woman ?? tr('زن', 'Woman'))
      : (globalThis.Couple?.man ?? tr('مرد', 'Man'));
    const seen = data.presence?.[partner];
    const onlineNow = isOnlinePresence(seen, presenceClock);
    const fa = language === 'fa';
    const clocks = seen
      ? presenceClockText(seen, fa, 'Asia/Tehran') + tr(' تهران · ', ' Tehran · ') + presenceClockText(seen, fa, 'America/Regina') + tr(' رجاینا', ' Regina')
      : '';
    return Dom.element("section", {
      className: "home-presence-card home-presence-" + partner.toLowerCase() + (onlineNow ? " is-online" : ""),
      "aria-label": tr('حضور ' + partnerName + ' در اپ', partnerName + '’s presence in the app'),
      children: [
        Dom.element("span", {
          className: "home-presence-avatar",
          "aria-hidden": "true",
          children: [partnerName.slice(0, 1), Dom.element("i", { className: "home-presence-dot" })]
        }),
        Dom.element("div", {
          className: "home-presence-copy",
          children: [
            Dom.element("strong", {
              children: onlineNow
                ? tr(partnerName + ' الان توی اپه', partnerName + ' is in the app now')
                : seen
                  ? tr('آخرین حضور ' + partnerName + ': ', partnerName + ' was last here: ') + lastSeenText(seen, presenceClock, fa)
                  : tr('هنوز حضوری از ' + partnerName + ' ثبت نشده', 'No presence from ' + partnerName + ' recorded yet')
            }),
            Dom.element("small", {
              children: onlineNow
                ? tr('همین حالا کنارته، حتی از دور 💗', 'Right here with you, even from far away 💗')
                : seen
                  ? clocks
                  : tr('همین که وارد اپ بشه و همگام بشه، اینجا می‌بینیش 🌸', 'As soon as they open the app and it syncs, you will see them here 🌸')
            }),
            onlineNow && clocks && Dom.element("small", { className: "home-presence-clocks", children: clocks })
          ]
        })
      ]
    });
  })();
  return Dom.element(Dom.group, {
    children: [partnerPresenceCard, Dom.element("section", {
      className: "welcome-card home-welcome-banner home-hafiz-banner home-fortune-card",
      children: [Dom.element("img", {
        className: "hafez-ornament hafez-ornament-top-start",
        src: HAFEZ_ORNAMENTS.topStart,
        alt: "",
        "aria-hidden": "true",
        draggable: false,
        decoding: "async"
      }), Dom.element("img", {
        className: "hafez-ornament hafez-ornament-top-end",
        src: HAFEZ_ORNAMENTS.topEnd,
        alt: "",
        "aria-hidden": "true",
        draggable: false,
        decoding: "async"
      }), Dom.element("img", {
        className: "hafez-ornament hafez-ornament-bottom-start",
        src: HAFEZ_ORNAMENTS.bottomStart,
        alt: "",
        "aria-hidden": "true",
        draggable: false,
        decoding: "async"
      }), Dom.element("img", {
        className: "hafez-ornament hafez-ornament-bottom-end",
        src: HAFEZ_ORNAMENTS.bottomEnd,
        alt: "",
        "aria-hidden": "true",
        draggable: false,
        decoding: "async"
      }), Dom.element(Heart, {
        className: "home-fortune-watermark",
        size: 64,
        fill: "currentColor",
        "aria-hidden": "true"
      }), Dom.element("div", {
        className: "home-fortune-topline",
        children: [Dom.element("div", {
          className: "home-fortune-heading",
          children: tr('فال حافظ امروز ما', 'Our Hafez fal today')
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
            }), tr('در فال حافظ امروز ما ثبت شد', 'Recorded in Our Hafez fal today')]
          }) : Dom.element(Dom.group, {
            children: [Dom.element(BookHeart, {
              size: 15
            }), tr('ثبت در فال حافظ امروز ما', 'Record in Our Hafez fal today')]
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
        // 1.1.0.49: sentence follows the day's dominant feelings across
        // every check-in; each heart shows the latest entry big.
        const sentence = sharedSkySentence(cards.Kimia.isToday ? cards.Kimia.dominantLabels : [], cards.Ramin.isToday ? cards.Ramin.dominantLabels : []);
        const dayDominant = [...new Set([...cards.Kimia.dominantLabels, ...cards.Ramin.dominantLabels])].slice(0, 2);
        const dayEnergies = [cards.Kimia, cards.Ramin].filter(c => c.avgEnergy).map(c => c.avgEnergy);
        const dayAvgEnergy = dayEnergies.length ? Math.round(dayEnergies.reduce((a, b) => a + b, 0) / dayEnergies.length) : 0;
        const dayNeeds = [...new Set([...cards.Kimia.dayNeeds, ...cards.Ramin.dayNeeds])];
        const timeLabelOf = iso => {
          const at = new Date(iso);
          return Number.isFinite(at.getTime())
            ? new Intl.DateTimeFormat(language === 'fa' ? 'fa-IR' : 'en-CA', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(at)
            : '';
        };
        const nameOf = owner => owner === 'Kimia' ? (globalThis.Couple?.woman ?? tr('زن', 'Woman')) : (globalThis.Couple?.man ?? tr('مرد', 'Man'));
        const labelText = label => language === 'fa' ? label : (MOOD_OPTIONS.find(m => m.label === label) || {}).en || label;
        const heartCard = owner => {
          const card = cards[owner];
          const moodSheet = pickMoodSheet(data.stickerSheets, data.moodStickerChoices, owner);
          const latestLabel = card.labels[0];
          const emojis = latestLabel ? (MOOD_OPTIONS.find(m => m.label === latestLabel) || {}).emoji || '' : '';
          const stickerCells = moodSheet && latestLabel ? [MOOD_OPTIONS.findIndex(m => m.label === latestLabel)].filter(i => i >= 0) : [];
          return Dom.element("article", {
            className: "home-mood-heart home-mood-heart-" + owner.toLowerCase() + (card.isToday ? "" : " is-waiting"),
            children: [
              Dom.element("div", { className: "home-mood-heart-head", children: [
                Dom.element("span", { className: "home-mood-heart-icon", "aria-hidden": "true", children: owner === 'Kimia' ? "💗" : "💙" }),
                Dom.element("strong", { children: nameOf(owner) })
              ] }),
              card.isToday ? Dom.element(Dom.group, { children: [
                stickerCells.length ? Dom.element("p", { className: "home-mood-stickers", "aria-hidden": "true", children: stickerCells.map(cell => Dom.element(StickerSheetCell, { sheet: moodSheet, cell, className: "is-mood-home" }, cell)) })
                  : emojis && Dom.element("p", { className: "home-mood-stickers", "aria-hidden": "true", children: emojis }),
                Dom.element("p", { className: "home-mood-feelings", children: card.feelings.length ? card.feelings.map(labelText).join('، ') : tr('حال امروز ثبت شده', 'Checked in today') }),
                card.count > 0 && Dom.element("p", { className: "home-mood-meta", children: [
                  Dom.element("span", { className: "home-mood-meta-line", children: tr('آخرین حس', 'Latest') + (timeLabelOf(card.latestAt) ? ' ' + timeLabelOf(card.latestAt) : '') }),
                  card.count > 1 && Dom.element("span", { className: "home-mood-meta-line", children: (language === 'fa' ? card.count.toLocaleString('fa-IR') : card.count) + tr(' ثبت امروز', ' check-ins today') })
                ] }),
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
          (dayDominant.length > 0 || dayAvgEnergy > 0) && Dom.element("p", {
            className: "home-mood-summary",
            children: [
              dayDominant.length ? tr('حس غالب امروز: ', 'Mostly today: ') + dayDominant.map(labelText).join(' و ') : '',
              dayAvgEnergy ? tr('میانگین انرژی: ', 'average energy: ') + energyLabelOfLevel(dayAvgEnergy, language) : '',
              dayNeeds.length ? tr('نیازهای امروز: ', 'today’s needs: ') + dayNeeds.join('، ') : ''
            ].filter(Boolean).join(' · ')
          }),
          Dom.element("div", { className: "home-mood-hearts", children: [heartCard('Kimia'), heartCard('Ramin')] }),
          Dom.element("button", {
            type: "button",
            className: "home-mood-open",
            onClick: () => {
              session.setItem('jump', JSON.stringify({ kind: 'mood-checkin' }));
              setSection('mood');
            },
            children: cards[profile].count > 0 ? tr('حسم عوض شد، دوباره ثبت می‌کنم 💗', 'My mood changed, check in again 💗') : tr('ثبت حال امروز 💗', 'Save today’s mood 💗')
          })
        ];
      })()
    }), (() => {
      // 1.1.0.54 — one «فانوس‌های ما» card on home (Kimiya): the
      // watercolor lantern with the latest gift/card (sender, time,
      // its words). An unread incoming lantern still opens with a
      // tap and lights the sender's lantern; any other tap goes to
      // that card in the gifts tab. No second duplicate card, and a
      // gentle empty card when there is no gift yet.
      const sends = data.stickerSends || [];
      const unread = unreadIncoming(sends, profile);
      const card = homeLanternCard(sends, profile, openedLanternId);
      const nameOf = owner => owner === 'Kimia' ? (globalThis.Couple?.woman ?? tr('زن', 'Woman')) : (globalThis.Couple?.man ?? tr('مرد', 'Man'));
      const sheetOf = send => (data.stickerSheets || []).find(sheet => sheet.id === send.sheetId);
      const goToGifts = () => {
        setLoveTab('cards');
        if (card) session.setItem('jump', JSON.stringify({ id: 'love-card-item-' + card.id }));
        setSection('love');
      };
      if (!card) {
        return Dom.element("section", {
          className: "home-lantern-card",
          "aria-label": tr('فانوس‌های ما', 'Our lanterns'),
          children: Dom.element("button", {
            type: "button",
            className: "lantern-card is-sealed home-lantern-empty-card",
            onClick: goToGifts,
            children: [
              Dom.element("img", {
                className: "lantern-card-art", src: LANTERN_CLOSED, alt: "",
                "aria-hidden": "true", loading: "lazy", decoding: "async", draggable: false
              }),
              Dom.element("div", {
                className: "lantern-card-text",
                children: [
                  Dom.element("strong", { children: tr('فانوس‌های ما', 'Our lanterns') }),
                  Dom.element("small", { children: tr('هنوز فانوسی میان ما روشن نشده؛ اولین هدیه را بساز تا دل همدلت روشن شود.', 'No lantern has lit between you yet; create the first gift to light your partner’s heart.') })
                ]
              })
            ]
          })
        });
      }
      const unreadIncomingCard = card.author !== profile && card.lantern === true && !card.seenAt;
      const justOpened = card.id === openedLanternId && !!card.seenAt;
      const openCard = id => {
        setOpenedLanternId(id);
        setData(old => {
          const next = markCardSeen(old.stickerSends || [], id, profile, new Date().toISOString());
          return next === (old.stickerSends || []) ? old : { ...old, stickerSends: next };
        });
      };
      const lantern = Dom.element(LanternCard, {
        card, sheet: sheetOf(card), profile, tr, language, nameOf,
        onOpen: unreadIncomingCard ? openCard : undefined, compact: true,
        meta: nameOf(card.author) + ' · ' + relativeActivityTime(card.createdAt, language)
      });
      return Dom.element("section", {
        className: "home-lantern-card",
        "aria-label": tr('فانوس‌های ما', 'Our lanterns'),
        children: [
          unreadIncomingCard || justOpened
            ? lantern
            : Dom.element("button", {
              type: "button",
              className: "home-lantern-open",
              "aria-label": tr('دیدن این فانوس در هدیه‌های عاشقانه', 'See this lantern in Love Gifts'),
              onClick: goToGifts,
              children: lantern
            }),
          justOpened && Dom.element("div", {
            className: "home-lantern-actions",
            children: [
              Dom.element("button", {
                type: "button",
                className: "home-lantern-close",
                onClick: () => setOpenedLanternId(null),
                children: tr('بستن فانوس', 'Close the lantern')
              }),
              Dom.element("button", {
                type: "button",
                className: "home-lantern-close",
                onClick: goToGifts,
                children: tr('دیدن در هدیه‌های عاشقانه', 'See it in Love Gifts')
              })
            ]
          }),
          unread.length > 1 && Dom.element("p", {
            className: "home-lantern-more",
            children: tr('و ' + (unread.length - 1) + ' فانوس دیگر هم منتظر بازشدن است', 'And ' + (unread.length - 1) + ' more lanterns waiting')
          })
        ]
      });
    })(), Dom.element("section", {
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
            alt: memory.title,
            loading: "lazy",
            decoding: "async"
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
