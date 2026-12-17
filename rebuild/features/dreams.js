
Kimia.define("tabs/dreams/model", (exports, get, session) => {
"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.useModel = useModel;
var _react = get("react");
function useModel(props) {
  const {
    setSection,
    profile,
    tr,
    data,
    setData,
    setSharedTab
  } = props;
  const [dreamTitle, setDreamTitle] = (0, _react.useState)('');
  const [editingDreamId, setEditingDreamId] = (0, _react.useState)(null);
  const [editingDreamTitle, setEditingDreamTitle] = (0, _react.useState)('');
  const [heldDreamId, setHeldDreamId] = (0, _react.useState)(null);
  const dreamHoldTimer = (0, _react.useRef)(null);
  const addDream = () => {
    if (!dreamTitle.trim()) return;
    setData(current => ({
      ...current,
      dreams: [{
        id: crypto.randomUUID(),
        title: dreamTitle.trim(),
        done: false,
        author: profile,
        createdAt: new Date().toISOString()
      }, ...current.dreams]
    }));
    setDreamTitle('');
  };
  const saveDreamEdit = id => {
    if (!editingDreamTitle.trim()) return;
    setData(current => ({
      ...current,
      dreams: current.dreams.map(dream => dream.id === id ? {
        ...dream,
        title: editingDreamTitle.trim()
      } : dream)
    }));
    setEditingDreamId(null);
    setEditingDreamTitle('');
  };
  const toggleDreamDone = id => {
    setData(current => ({
      ...current,
      dreams: current.dreams.map(dream => dream.id === id ? {
        ...dream,
        done: !dream.done,
        doneAt: dream.done ? undefined : new Date().toISOString()
      } : dream)
    }));
  };
  const startDreamHold = id => {
    if (dreamHoldTimer.current !== null) window.clearTimeout(dreamHoldTimer.current);
    dreamHoldTimer.current = window.setTimeout(() => setHeldDreamId(id), 550);
  };
  const clearDreamHold = () => {
    if (dreamHoldTimer.current !== null) window.clearTimeout(dreamHoldTimer.current);
    dreamHoldTimer.current = null;
  };
  const deleteDream = id => {
    setData(current => {
      var _current$deletedDream;
      return {
        ...current,
        dreams: current.dreams.filter(dream => dream.id !== id),
        deletedDreamIds: [...new Set([...((_current$deletedDream = current.deletedDreamIds) !== null && _current$deletedDream !== void 0 ? _current$deletedDream : []), id])]
      };
    });
    setHeldDreamId(null);
  };
  return {
    setSection,
    tr,
    data,
    setData,
    dreamTitle,
    setDreamTitle,
    editingDreamId,
    setEditingDreamId,
    editingDreamTitle,
    setEditingDreamTitle,
    heldDreamId,
    setHeldDreamId,
    setSharedTab,
    addDream,
    saveDreamEdit,
    toggleDreamDone,
    startDreamHold,
    clearDreamHold,
    deleteDream
  };
}

})

Kimia.define("tabs/dreams/screen", (exports, get, session) => {
"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.default = DreamsTab;
var _lucideReact = get("icons");
var _OverflowMenu = _interopRequireDefault(get("components/OverflowMenu"));
var _SectionArt = _interopRequireDefault(get("components/SectionArt"));
var _model = get("tabs/dreams/model");
var _helpers = get("app/helpers");
var _jsxRuntime = get("jsx");
function _interopRequireDefault(e) { return e && e.__esModule ? e : { default: e }; }
function DreamsTab(props) {
  const {
    setSection,
    tr,
    data,
    setData,
    dreamTitle,
    setDreamTitle,
    editingDreamId,
    setEditingDreamId,
    editingDreamTitle,
    setEditingDreamTitle,
    heldDreamId,
    setHeldDreamId,
    setSharedTab,
    addDream,
    saveDreamEdit,
    toggleDreamDone,
    startDreamHold,
    clearDreamHold,
    deleteDream
  } = (0, _model.useModel)(props);
  return (0, _jsxRuntime.jsxs)("section", {
    className: "content-card dreams-redesign",
    children: [(0, _jsxRuntime.jsx)(_SectionArt.default, {
      kind: "dreams"
    }), (0, _jsxRuntime.jsx)("h3", {
      children: tr('رؤیاهای ما', 'Our Dreams')
    }), (0, _jsxRuntime.jsx)("p", {
      className: "muted",
      children: tr('از آرزوهای کوچک تا برنامه‌های بزرگ آینده.', 'From little wishes to big plans for the future.')
    }), (0, _jsxRuntime.jsxs)("div", {
      className: "inline-form",
      children: [(0, _jsxRuntime.jsx)("input", {
        value: dreamTitle,
        onChange: event => setDreamTitle(event.target.value),
        onKeyDown: event => {
          if (event.key === 'Enter') addDream();
        },
        placeholder: tr('مثلاً اولین سفر دونفره', 'e.g. Our first trip together')
      }), (0, _jsxRuntime.jsxs)("button", {
        className: "primary-button compact",
        onClick: addDream,
        children: [(0, _jsxRuntime.jsx)(_lucideReact.Plus, {
          size: 17
        }), " ", tr('افزودن', 'Add')]
      })]
    }), (0, _jsxRuntime.jsxs)("div", {
      className: "dream-group",
      children: [(0, _jsxRuntime.jsxs)("h4", {
        children: [tr('رؤیاهای پیشِ رو', 'Dreams ahead'), " ", (0, _jsxRuntime.jsx)("span", {
          children: data.dreams.filter(d => !d.done).length
        })]
      }), (0, _jsxRuntime.jsx)("div", {
        className: "entry-list",
        children: data.dreams.filter(d => !d.done).map(dream => (0, _jsxRuntime.jsxs)("div", {
          id: 'activity-dream-' + dream.id,
          className: heldDreamId === dream.id ? "dream-entry dream-held" : "dream-entry",
          onPointerDown: () => startDreamHold(dream.id),
          onPointerUp: clearDreamHold,
          onPointerLeave: clearDreamHold,
          onPointerCancel: clearDreamHold,
          onContextMenu: event => {
            event.preventDefault();
            clearDreamHold();
            setHeldDreamId(dream.id);
          },
          children: [(0, _jsxRuntime.jsx)("input", {
            type: "checkbox",
            "aria-label": `«${dream.title}» را زندگی کردیم`,
            checked: false,
            onChange: () => toggleDreamDone(dream.id)
          }), editingDreamId === dream.id ? (0, _jsxRuntime.jsxs)("div", {
            className: "dream-edit-inline",
            children: [(0, _jsxRuntime.jsx)("input", {
              autoFocus: true,
              value: editingDreamTitle,
              onChange: e => setEditingDreamTitle(e.target.value),
              onKeyDown: e => {
                if (e.key === 'Enter') saveDreamEdit(dream.id);
                if (e.key === 'Escape') setEditingDreamId(null);
              }
            }), (0, _jsxRuntime.jsx)("button", {
              type: "button",
              "aria-label": tr('ذخیره', 'Save'),
              onClick: () => saveDreamEdit(dream.id),
              children: (0, _jsxRuntime.jsx)(_lucideReact.Heart, {
                size: 15
              })
            }), (0, _jsxRuntime.jsx)("button", {
              type: "button",
              "aria-label": tr('لغو', 'Cancel'),
              onClick: () => setEditingDreamId(null),
              children: (0, _jsxRuntime.jsx)(_lucideReact.X, {
                size: 15
              })
            })]
          }) : (0, _jsxRuntime.jsx)("span", {
            className: "dream-text",
            children: dream.title
          }), (0, _jsxRuntime.jsx)(_OverflowMenu.default, {
            id: 'dream-' + dream.id,
            label: tr('امکانات رؤیا', 'Dream actions'),
            wrapClassName: "dream-actions dream-menu-wrap",
            buttonClassName: "dream-icon-action dream-menu-trigger",
            iconSize: 17,
            children: close => {
              var _data$trips;
              return (0, _jsxRuntime.jsxs)(_jsxRuntime.Fragment, {
                children: [(0, _jsxRuntime.jsxs)("button", {
                  onClick: () => {
                    setEditingDreamId(dream.id);
                    setEditingDreamTitle(dream.title);
                    close();
                  },
                  children: [(0, _jsxRuntime.jsx)(_lucideReact.Pencil, {
                    size: 14
                  }), tr('ویرایش رؤیا', 'Edit dream')]
                }), (0, _jsxRuntime.jsxs)("button", {
                  disabled: ((_data$trips = data.trips) !== null && _data$trips !== void 0 ? _data$trips : []).some(trip => trip.sourceDreamId === dream.id),
                  onClick: () => {
                    const tripId = crypto.randomUUID();
                    const packing = ['مدارک شناسایی و گذرنامه', 'کیف پول و کارت‌ها', 'گوشی و شارژر', 'داروها و وسایل شخصی', 'لباس و کفش مناسب'].map(text => ({
                      id: crypto.randomUUID(),
                      text,
                      done: false
                    }));
                    setData(old => {
                      var _old$trips;
                      return {
                        ...old,
                        trips: [{
                          id: tripId,
                          title: dream.title,
                          destination: dream.title,
                          dateRange: '',
                          checklist: packing,
                          experiences: [],
                          budget: 0,
                          currency: 'CAD',
                          completed: false,
                          createdAt: new Date().toISOString(),
                          sourceDreamId: dream.id
                        }, ...((_old$trips = old.trips) !== null && _old$trips !== void 0 ? _old$trips : [])]
                      };
                    });
                    close();
                    setSharedTab('trips');
                    setSection('shared');
                  },
                  children: [(0, _jsxRuntime.jsx)(_lucideReact.BriefcaseBusiness, {
                    size: 14
                  }), tr('تبدیل به برنامه سفر و مالی', 'Turn into travel & budget plan')]
                }), (0, _jsxRuntime.jsxs)("button", {
                  className: "delete-action",
                  onClick: () => {
                    close();
                    if (window.confirm(`رؤیای «${dream.title}» حذف شود؟`)) deleteDream(dream.id);
                  },
                  children: [(0, _jsxRuntime.jsx)(_lucideReact.Trash2, {
                    size: 14
                  }), tr('حذف رؤیا', 'Delete dream')]
                })]
              });
            }
          })]
        }, dream.id))
      })]
    }), (0, _jsxRuntime.jsxs)("div", {
      className: "dream-group completed-dream-group",
      children: [(0, _jsxRuntime.jsxs)("h4", {
        children: [tr('رؤیاهایی که زندگی کردیم', 'Dreams we lived'), " ", (0, _jsxRuntime.jsx)("span", {
          children: data.dreams.filter(d => d.done).length
        })]
      }), data.dreams.filter(d => d.done).length === 0 ? (0, _jsxRuntime.jsx)("p", {
        className: "muted dream-empty",
        children: tr('هنوز رؤیایی به این بخش نیامده؛ به‌زودی پر از خاطره می‌شود.', 'This page is waiting for your little victories.')
      }) : (0, _jsxRuntime.jsx)("div", {
        className: "entry-list",
        children: data.dreams.filter(d => d.done).map(dream => (0, _jsxRuntime.jsxs)("div", {
          id: 'activity-dream-' + dream.id,
          className: "dream-entry dream-completed",
          children: [(0, _jsxRuntime.jsx)("input", {
            type: "checkbox",
            "aria-label": tr('بازگرداندن به رؤیاهای پیش رو', 'Move back to upcoming dreams'),
            checked: true,
            onChange: () => toggleDreamDone(dream.id)
          }), (0, _jsxRuntime.jsx)("span", {
            className: "dream-text",
            children: dream.title
          }), (0, _jsxRuntime.jsx)("small", {
            className: "dream-achieved",
            children: tr('زندگی‌اش کردیم 💗', 'We lived it 💗')
          }), dream.doneAt && (0, _jsxRuntime.jsxs)("time", {
            children: [tr('روزی که زندگی‌اش کردیم: ', 'The day we lived it: '), (0, _helpers.persianDate)(new Date(dream.doneAt), {
              year: 'numeric',
              month: 'short',
              day: 'numeric'
            })]
          }), (0, _jsxRuntime.jsx)(_OverflowMenu.default, {
            id: 'dream-done-' + dream.id,
            label: tr('امکانات رؤیا', 'Dream actions'),
            wrapClassName: "dream-actions dream-menu-wrap",
            buttonClassName: "dream-icon-action dream-menu-trigger",
            iconSize: 17,
            children: close => (0, _jsxRuntime.jsxs)(_jsxRuntime.Fragment, {
              children: [(0, _jsxRuntime.jsxs)("button", {
                onClick: () => {
                  setEditingDreamId(dream.id);
                  setEditingDreamTitle(dream.title);
                  close();
                },
                children: [(0, _jsxRuntime.jsx)(_lucideReact.Pencil, {
                  size: 14
                }), tr('ویرایش رؤیا', 'Edit dream')]
              }), (0, _jsxRuntime.jsxs)("button", {
                className: "delete-action",
                onClick: () => {
                  close();
                  if (window.confirm(`رؤیای «${dream.title}» حذف شود؟`)) deleteDream(dream.id);
                },
                children: [(0, _jsxRuntime.jsx)(_lucideReact.Trash2, {
                  size: 14
                }), tr('حذف رؤیا', 'Delete dream')]
              })]
            })
          }), editingDreamId === dream.id && (0, _jsxRuntime.jsxs)("div", {
            className: "dream-edit-inline",
            children: [(0, _jsxRuntime.jsx)("input", {
              value: editingDreamTitle,
              onChange: e => setEditingDreamTitle(e.target.value),
              onKeyDown: e => {
                if (e.key === 'Enter') saveDreamEdit(dream.id);
              }
            }), (0, _jsxRuntime.jsx)("button", {
              onClick: () => saveDreamEdit(dream.id),
              children: (0, _jsxRuntime.jsx)(_lucideReact.Heart, {
                size: 15
              })
            }), (0, _jsxRuntime.jsx)("button", {
              onClick: () => setEditingDreamId(null),
              children: (0, _jsxRuntime.jsx)(_lucideReact.X, {
                size: 15
              })
            })]
          })]
        }, dream.id))
      })]
    })]
  });
}

})
