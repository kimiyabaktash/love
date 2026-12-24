Kimia.define("tabs/activity/screen", (exports, get, session) => {
"use strict";
const { Bell, X } = get("icons")
const { default: SectionArt } = get("components/SectionArt")
const { isOnlinePresence, lastSeenText } = get("lib/presence")
const { toFaDigits, localDateKey, relativeActivityTime } = get("app/helpers")
function Screen(props) {
  const {
    tr,
    unreadActivityCount,
    language,
    data,
    allActivities,
    profile,
    openActivity,
    section,
    setSection,
    isUnreadActivity,
    activityKindIcon,
    activityKindLabel
  } = props;
  const [clock, setClock] = ViewState.state(Date.now());
  // Kimia: only today and yesterday show; older notifications sit
  // in a collapsible «قبل‌تر» menu, closed by default.
  const [earlierOpen, setEarlierOpen] = ViewState.state(false);
  ViewState.watch(() => {
    const timer = window.setInterval(() => setClock(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);
  return Dom.element("section", {
    className: "content-card activity-page",
    "aria-label": tr('تازه‌های ما', 'Our latest'),
    children: [Dom.element(SectionArt, {
      kind: "activity"
    }), Dom.element("div", {
      className: "activity-page-head",
      children: [Dom.element("span", {
        className: "activity-page-icon",
        children: Dom.element(Bell, {
          size: 22
        })
      }), Dom.element("div", {
        children: [Dom.element("h3", {
          children: tr('تازه‌های ما', 'Our latest')
        }), Dom.element("p", {
          children: tr('همه‌ی تازه‌های دنیای دونفره‌تان، از تازه‌ترین', 'Everything new in your shared world, newest first')
        })]
      }), unreadActivityCount > 0 && Dom.element("span", {
        className: "activity-unread-badge",
        children: language === 'fa' ? toFaDigits(unreadActivityCount) : unreadActivityCount
      }), Dom.element("button", {
        type: "button",
        className: "activity-close-btn",
        "aria-label": tr('بستن تازه‌های ما و برگشتن به خانه', 'Close Our latest and return home'),
        onClick: () => setSection('home'),
        children: [Dom.element(X, {
          size: 16,
          "aria-hidden": "true"
        }), tr('بستن', 'Close')]
      })]
    }), Dom.element("div", {
      className: "presence-card",
      "aria-label": tr('آخرین حضور ما در اپ', 'Our last seen in the app'),
      children: [['Kimia', 'Ramin'].map(person => {
        var _data$presence;
        const seen = (_data$presence = data.presence) === null || _data$presence === void 0 ? void 0 : _data$presence[person];
        const onlineNow = isOnlinePresence(seen, clock);
        return Dom.element("div", {
          className: 'presence-row presence-' + person.toLowerCase(),
          children: [Dom.element("span", {
            className: "presence-name",
            children: person === 'Kimia' ? '🩷 ' + tr((globalThis.Couple?.woman??'زن'), (globalThis.Couple?.woman??'Woman')) : '🩵 ' + tr((globalThis.Couple?.man??'مرد'), (globalThis.Couple?.man??'Man'))
          }), onlineNow ? Dom.element("span", {
            className: "presence-online",
            children: [Dom.element("i", {
              className: "presence-dot",
              "aria-hidden": "true"
            }), tr('آنلاین', 'Online')]
          }) : Dom.element("span", {
            className: "presence-last",
            children: [tr('آخرین بار', 'Last seen'), " ", lastSeenText(seen, clock, language === 'fa')]
          }), seen && Dom.element("small", {
            className: "presence-abs",
            children: new Intl.DateTimeFormat(language === 'fa' ? 'fa-IR' : 'en-CA', {
              day: 'numeric',
              month: 'long',
              hour: '2-digit',
              minute: '2-digit',
              hourCycle: 'h23'
            }).format(new Date(seen))
          })]
        }, person);
      }), Dom.element("small", {
        className: "presence-note",
        children: tr('با هر همگام‌سازی به‌روز می‌شود 💗', 'Updates with each sync 💗')
      })]
    }), allActivities.length ? ['today', 'yesterday', 'earlier'].map(group => {
      const items = allActivities.filter(item => {
        const d = localDateKey(new Date(item.createdAt));
        const today = localDateKey(new Date());
        const y = new Date();
        y.setDate(y.getDate() - 1);
        return group === 'today' ? d === today : group === 'yesterday' ? d === localDateKey(y) : d < localDateKey(y);
      });
      if (!items.length) return null;
      const earlier = group === 'earlier';
      return Dom.element("div", {
        className: "activity-group" + (earlier ? " activity-earlier" + (earlierOpen ? " is-open" : "") : ""),
        children: [earlier ? Dom.element("button", {
          type: "button",
          className: "activity-earlier-toggle",
          "aria-expanded": earlierOpen,
          onClick: () => setEarlierOpen(!earlierOpen),
          children: [
            Dom.element("span", { children: tr('قبل‌تر', 'Earlier') + ' · ' + (language === 'fa' ? toFaDigits(items.length) : items.length) }),
            Dom.element("span", { className: "activity-earlier-chevron", "aria-hidden": "true", children: earlierOpen ? '▾' : '▸' })
          ]
        }) : Dom.element("h4", {
          children: group === 'today' ? tr('امروز', 'Today') : tr('دیروز', 'Yesterday')
        }), (!earlier || earlierOpen) && Dom.element("div", {
          className: "activity-list",
          children: items.map(item => {
            const unread = isUnreadActivity(item);
            return Dom.element("article", {
              className: 'activity-item kind-' + item.kind + ' ' + (item.author === 'Kimia' ? 'author-kimia' : item.author === 'Ramin' ? 'author-ramin' : 'author-shared') + ' ' + (unread ? 'is-unread' : ''),
              children: Dom.element("button", {
                type: "button",
                className: "activity-open",
                onClick: () => openActivity(item),
                children: [Dom.element("span", {
                  className: "activity-kind-icon",
                  children: activityKindIcon(item.kind)
                }), Dom.element("span", {
                  className: "activity-copy",
                  children: [Dom.element("strong", {
                    children: item.title
                  }), Dom.element("small", {
                    children: [item.author === 'shared' ? Dom.element("b", {
                      className: "who-shared",
                      children: tr('مشترک', 'Shared')
                    }) : Dom.element("b", {
                      className: item.author === 'Kimia' ? 'who-kimia' : 'who-ramin',
                      children: item.author === 'Kimia' ? tr((globalThis.Couple?.woman??'زن'), (globalThis.Couple?.woman??'Woman')) : tr((globalThis.Couple?.man??'مرد'), (globalThis.Couple?.man??'Man'))
                    }), " \xB7 ", activityKindLabel(item.kind), " \xB7 ", item.destination]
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
        })]
      }, group);
    }) : Dom.element("div", {
      className: "activity-empty",
      children: [Dom.element(Bell, {
        size: 26
      }), Dom.element("strong", {
        children: tr('هنوز فعالیتی ثبت نشده', 'No activity yet')
      }), Dom.element("span", {
        children: tr('نامه، خاطره، رؤیا و بقیه‌ی تازه‌ها اینجا جمع می‌شوند 🌸', 'Letters, memories, dreams and more will gather here 🌸')
      })]
    })]
  });
}

Object.assign(exports, { default: Screen })
})
