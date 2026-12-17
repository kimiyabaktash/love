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
