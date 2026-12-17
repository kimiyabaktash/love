
Kimia.define("tabs/activity/model", (exports, get, session) => {
"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.useModel = useModel;
var _react = get("react");
var _helpers = get("app/helpers");
var _stickerManifest = get("tabs/loveCards/sticker-manifest");
function useModel(props) {
  const {
    setSection,
    profile,
    language,
    tr,
    data,
    setSharedTab,
    setCalendarTab
  } = props;
  const [readByProfile, setReadByProfile] = _react.useState({})
  const activityReadIds = readByProfile[profile] || []
  const setActivityReadIds = update => setReadByProfile(previous => ({
    ...previous, [profile]: update(previous[profile] || [])
  }))
  const [activityDismissedIds, setActivityDismissedIds] = (0, _react.useState)(() => {
    try {
      const v = JSON.parse(session.getItem(`us-activity-dismissed-${profile.toLowerCase()}`) || '[]');
      return Array.isArray(v) ? v.filter(x => typeof x === 'string') : [];
    } catch {
      return [];
    }
  });
  const [activityTarget, setActivityTarget] = (0, _react.useState)(null);
  const [activityLastVisit, setActivityLastVisit] = (0, _react.useState)(() => session.getItem(`us-activity-last-visit-${profile.toLowerCase()}`) || '');
  const [activeAlbumId, setActiveAlbumId] = (0, _react.useState)('all');
  const [funTab, setFunTab] = (0, _react.useState)('quiz');
  const [letterTab, setLetterTab] = (0, _react.useState)('all');
  const [letterAuthorFilter, setLetterAuthorFilter] = (0, _react.useState)('all');
  const allActivities = (0, _react.useMemo)(() => {
    var _data$dreams, _data$memories, _data$letters, _data$stickerSends, _data$events, _data$music, _data$sharedMedia, _data$disputes, _data$accountExpenses, _data$shoppingItems, _data$trips;
    const items = [...((_data$dreams = data.dreams) !== null && _data$dreams !== void 0 ? _data$dreams : []).filter(item => item.author).map(item => ({
      id: 'dream:' + item.id,
      recordId: item.id,
      section: 'dreams',
      kind: 'dream',
      title: item.title,
      author: item.author,
      createdAt: item.createdAt,
      destination: tr('رؤیاهای ما', 'Our dreams'),
      targetId: 'activity-dream-' + item.id
    })), ...((_data$memories = data.memories) !== null && _data$memories !== void 0 ? _data$memories : []).filter(item => item.author).map(item => ({
      id: 'memory:' + item.id,
      recordId: item.id,
      section: 'memories',
      kind: 'memory',
      title: item.title,
      author: item.author,
      createdAt: item.createdAt,
      destination: tr('خاطرات ما', 'Our memories'),
      targetId: 'activity-memory-' + item.id,
      albumId: item.albumId
    })), ...((_data$letters = data.letters) !== null && _data$letters !== void 0 ? _data$letters : []).map(item => ({
      id: 'letter:' + item.id,
      recordId: item.id,
      section: 'shared',
      kind: 'letter',
      title: (0, _helpers.letterIsLocked)(item) ? tr('نامه‌ای تازه', 'A new letter') : item.title,
      author: item.author,
      createdAt: item.createdAt,
      destination: tr('نامه و دلنوشته', 'Letters & Notes'),
      targetId: 'activity-letter-' + item.id,
      unlockDate: item.unlockDate,
      unlockAt: item.unlockAt
    })), ...((_data$stickerSends = data.stickerSends) !== null && _data$stickerSends !== void 0 ? _data$stickerSends : []).map(item => {
      var _stickerById$emoji, _stickerById;
      return {
        id: 'sticker:' + item.id,
        recordId: item.id,
        section: 'love',
        kind: item.gift ? 'gift' : 'sticker',
        title: ((_stickerById$emoji = (_stickerById = (0, _stickerManifest.stickerById)(item.stickerId)) === null || _stickerById === void 0 ? void 0 : _stickerById.emoji) !== null && _stickerById$emoji !== void 0 ? _stickerById$emoji : '💗') + ' ' + item.caption,
        author: item.author,
        createdAt: item.createdAt,
        destination: tr('هدیه‌های عاشقانه', 'Love gifts'),
        targetId: 'love-sticker-studio'
      };
    }), ...((_data$events = data.events) !== null && _data$events !== void 0 ? _data$events : []).map(item => ({
      id: 'event:' + item.id,
      recordId: item.id,
      section: 'dates',
      kind: 'event',
      title: item.title,
      author: 'shared',
      createdAt: item.createdAt,
      destination: tr('تقویم ما', 'Our calendar'),
      targetId: ''
    })), ...((_data$music = data.music) !== null && _data$music !== void 0 ? _data$music : []).map(item => ({
      id: 'music:' + item.id,
      recordId: item.id,
      section: 'music',
      kind: 'music',
      title: item.title + (item.artist ? ' · ' + item.artist : ''),
      author: 'shared',
      createdAt: item.createdAt,
      destination: tr('کتابخانه‌ی عشق', 'Love library'),
      targetId: ''
    })), ...((_data$sharedMedia = data.sharedMedia) !== null && _data$sharedMedia !== void 0 ? _data$sharedMedia : []).map(item => ({
      id: 'media:' + item.id,
      recordId: item.id,
      section: 'music',
      kind: 'media',
      title: item.title,
      author: 'shared',
      createdAt: item.createdAt,
      destination: tr('کتابخانه‌ی عشق', 'Love library'),
      targetId: ''
    })), ...((_data$disputes = data.disputes) !== null && _data$disputes !== void 0 ? _data$disputes : []).map(item => ({
      id: 'dispute:' + item.id,
      recordId: item.id,
      section: 'fun',
      kind: 'dispute',
      title: item.topic,
      author: 'shared',
      createdAt: item.createdAt,
      destination: tr('آشتی و گفت‌وگو', 'Peace & Talk'),
      targetId: ''
    })), ...((_data$accountExpenses = data.accountExpenses) !== null && _data$accountExpenses !== void 0 ? _data$accountExpenses : []).map(item => ({
      id: 'expense:' + item.id,
      recordId: item.id,
      section: 'money',
      kind: 'expense',
      title: item.title,
      author: 'shared',
      createdAt: item.createdAt,
      destination: tr('حساب مشترک ما', 'Our shared account'),
      targetId: ''
    })), ...((_data$shoppingItems = data.shoppingItems) !== null && _data$shoppingItems !== void 0 ? _data$shoppingItems : []).map(item => ({
      id: 'shopping:' + item.id,
      recordId: item.id,
      section: 'money',
      kind: 'shopping',
      title: item.title,
      author: 'shared',
      createdAt: item.createdAt,
      destination: tr('سبد ما', 'Our shopping list'),
      targetId: ''
    })), ...((_data$trips = data.trips) !== null && _data$trips !== void 0 ? _data$trips : []).map(item => ({
      id: 'trip:' + item.id,
      recordId: item.id,
      section: 'money',
      kind: 'trip',
      title: item.title,
      author: 'shared',
      createdAt: item.createdAt,
      destination: tr('سفرهای ما', 'Our trips'),
      targetId: ''
    }))];
    return items.filter(item => item.createdAt && !activityDismissedIds.includes(item.id)).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [data.dreams, data.memories, data.letters, data.stickerSends, data.events, data.music, data.sharedMedia, data.disputes, data.accountExpenses, data.shoppingItems, data.trips, language, activityDismissedIds]);
  const otherProfile = profile === 'Kimia' ? 'Ramin' : 'Kimia';
  const isUnreadActivity = item => item.author === otherProfile && !activityReadIds.includes(item.id) && (!activityLastVisit || new Date(item.createdAt).getTime() > new Date(activityLastVisit).getTime());
  const unreadActivityCount = allActivities.filter(isUnreadActivity).length;
  const activityKindLabel = kind => kind === 'dream' ? tr('رؤیا', 'Dream') : kind === 'memory' ? tr('خاطره', 'Memory') : kind === 'letter' ? tr('نامه', 'Letter') : kind === 'sticker' ? tr('کارت عشق', 'Love card') : kind === 'gift' ? tr('هدیه', 'Gift') : kind === 'event' ? tr('رویداد تقویم', 'Calendar event') : kind === 'music' ? tr('آهنگ', 'Song') : kind === 'media' ? tr('کتابخانه', 'Library') : kind === 'dispute' ? tr('آشتی و گفت‌وگو', 'Peace & Talk') : kind === 'expense' ? tr('هزینه‌ی مشترک', 'Shared expense') : kind === 'shopping' ? tr('سبد خرید', 'Shopping') : kind === 'trip' ? tr('سفر', 'Trip') : tr('فعالیت', 'Activity');
  const activityKindIcon = kind => kind === 'dream' ? '✨' : kind === 'memory' ? '📷' : kind === 'letter' ? '💌' : kind === 'gift' ? '🎁' : kind === 'sticker' ? '💗' : kind === 'event' ? '📅' : kind === 'music' ? '🎵' : kind === 'media' ? '🎬' : kind === 'dispute' ? '🕊️' : kind === 'expense' ? '🧾' : kind === 'shopping' ? '🛍️' : kind === 'trip' ? '🧳' : '🔔';
  const openActivity = item => {
    session.setItem('jump',JSON.stringify({kind:item.kind, id:item.targetId, album:item.albumId}))
    setActivityReadIds(old => old.includes(item.id) ? old : [...old, item.id]);
    if (item.kind === 'memory') setActiveAlbumId(item.albumId || 'all');
    if (item.kind === 'letter') {
      setSharedTab('letters');
      setLetterAuthorFilter('all');
      setLetterTab((0, _helpers.letterIsLocked)(item) ? 'future' : 'past');
    }
    if (item.kind === 'event') setCalendarTab('events');
    if (item.kind === 'dispute') setFunTab('dispute');
    if (item.kind === 'shopping') {
      setSharedTab('shopping');
      setSection('shared');
      return;
    }
    if (item.kind === 'trip') {
      setSharedTab('trips');
      setSection('shared');
      return;
    }
    if (item.targetId) setActivityTarget(item.targetId);
    setSection(item.section);
  };
  return {
    language,
    tr,
    allActivities,
    isUnreadActivity,
    unreadActivityCount,
    activityKindLabel,
    activityKindIcon,
    openActivity
  };
}

})

Kimia.define("tabs/activity/screen", (exports, get, session) => {
"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.default = ActivityTab;
var _lucideReact = get("icons");
var _SectionArt = _interopRequireDefault(get("components/SectionArt"));

var _helpers = get("app/helpers");
var _jsxRuntime = get("jsx");
function _interopRequireDefault(e) { return e && e.__esModule ? e : { default: e }; }
function ActivityTab(props) {
  const {
    language,
    tr,
    allActivities,
    isUnreadActivity,
    unreadActivityCount,
    activityKindLabel,
    activityKindIcon,
    openActivity
  } = props;
  return (0, _jsxRuntime.jsxs)("section", {
    className: "content-card activity-page",
    "aria-label": tr('تازه‌های ما', 'Our latest'),
    children: [(0, _jsxRuntime.jsx)(_SectionArt.default, {
      kind: "activity"
    }), (0, _jsxRuntime.jsxs)("div", {
      className: "activity-page-head",
      children: [(0, _jsxRuntime.jsx)("span", {
        className: "activity-page-icon",
        children: (0, _jsxRuntime.jsx)(_lucideReact.Bell, {
          size: 22
        })
      }), (0, _jsxRuntime.jsxs)("div", {
        children: [(0, _jsxRuntime.jsx)("h3", {
          children: tr('تازه‌های ما', 'Our latest')
        }), (0, _jsxRuntime.jsx)("p", {
          children: tr('همه‌ی تازه‌های دنیای دونفره‌تان، از تازه‌ترین', 'Everything new in your shared world, newest first')
        })]
      }), unreadActivityCount > 0 && (0, _jsxRuntime.jsx)("span", {
        className: "activity-unread-badge",
        children: language === 'fa' ? (0, _helpers.toFaDigits)(unreadActivityCount) : unreadActivityCount
      })]
    }), allActivities.length ? ['today', 'yesterday', 'earlier'].map(group => {
      const items = allActivities.filter(item => {
        const d = (0, _helpers.localDateKey)(new Date(item.createdAt));
        const today = (0, _helpers.localDateKey)(new Date());
        const y = new Date();
        y.setDate(y.getDate() - 1);
        return group === 'today' ? d === today : group === 'yesterday' ? d === (0, _helpers.localDateKey)(y) : d < (0, _helpers.localDateKey)(y);
      });
      if (!items.length) return null;
      return (0, _jsxRuntime.jsxs)("div", {
        className: "activity-group",
        children: [(0, _jsxRuntime.jsx)("h4", {
          children: group === 'today' ? tr('امروز', 'Today') : group === 'yesterday' ? tr('دیروز', 'Yesterday') : tr('قبل‌تر', 'Earlier')
        }), (0, _jsxRuntime.jsx)("div", {
          className: "activity-list",
          children: items.map(item => {
            const unread = isUnreadActivity(item);
            return (0, _jsxRuntime.jsx)("article", {
              className: 'activity-item kind-' + item.kind + ' ' + (item.author === 'Kimia' ? 'author-kimia' : item.author === 'Ramin' ? 'author-ramin' : 'author-shared') + ' ' + (unread ? 'is-unread' : ''),
              children: (0, _jsxRuntime.jsxs)("button", {
                type: "button",
                className: "activity-open",
                onClick: () => openActivity(item),
                children: [(0, _jsxRuntime.jsx)("span", {
                  className: "activity-kind-icon",
                  children: activityKindIcon(item.kind)
                }), (0, _jsxRuntime.jsxs)("span", {
                  className: "activity-copy",
                  children: [(0, _jsxRuntime.jsx)("strong", {
                    children: item.title
                  }), (0, _jsxRuntime.jsxs)("small", {
                    children: [item.author === 'shared' ? (0, _jsxRuntime.jsx)("b", {
                      className: "who-shared",
                      children: tr('مشترک', 'Shared')
                    }) : (0, _jsxRuntime.jsx)("b", {
                      className: item.author === 'Kimia' ? 'who-kimia' : 'who-ramin',
                      children: item.author === 'Kimia' ? tr('کیمیا', 'Kimia') : tr('رامین', 'Ramin')
                    }), " \xB7 ", activityKindLabel(item.kind), " \xB7 ", item.destination]
                  })]
                }), (0, _jsxRuntime.jsx)("time", {
                  children: (0, _helpers.relativeActivityTime)(item.createdAt, language)
                }), unread && (0, _jsxRuntime.jsx)("i", {
                  className: "activity-unread-dot",
                  "aria-label": tr('خوانده‌نشده', 'Unread')
                })]
              })
            }, item.id);
          })
        })]
      }, group);
    }) : (0, _jsxRuntime.jsxs)("div", {
      className: "activity-empty",
      children: [(0, _jsxRuntime.jsx)(_lucideReact.Bell, {
        size: 26
      }), (0, _jsxRuntime.jsx)("strong", {
        children: tr('هنوز فعالیتی ثبت نشده', 'No activity yet')
      }), (0, _jsxRuntime.jsx)("span", {
        children: tr('نامه، خاطره، رؤیا و بقیه‌ی تازه‌ها اینجا جمع می‌شوند 🌸', 'Letters, memories, dreams and more will gather here 🌸')
      })]
    })]
  });
}

})
