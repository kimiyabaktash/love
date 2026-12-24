Kimia.define("tabs/dreams/screen", (exports, get, session) => {
"use strict";

exports.default = DreamsTab;
var icons = get("icons");
var _OverflowMenu = get("components/OverflowMenu");
var _SectionArt = get("components/SectionArt");
var _model = get("tabs/dreams/model");
var _helpers = get("app/helpers");
var _DualDatePicker = get("components/DualDatePicker");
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
    editingDreamDate,
    setEditingDreamDate,
    startDreamEdit,
    heldDreamId,
    setHeldDreamId,
    setSharedTab,
    addDream,
    saveDreamEdit,
    toggleDreamDone,
    setDreamDone,
    startDreamHold,
    clearDreamHold,
    deleteDream
  } = _model.useModel(props);
  return Dom.element("section", {
    className: "content-card dreams-redesign",
    children: [Dom.element(_SectionArt.default, {
      kind: "dreams"
    }), Dom.element("h3", {
      children: tr('رؤیاهای ما', 'Our Dreams')
    }), Dom.element("p", {
      className: "muted",
      children: tr('از آرزوهای کوچک تا برنامه‌های بزرگ آینده.', 'From little wishes to big plans for the future.')
    }), Dom.element("div", {
      className: "inline-form",
      children: [Dom.element("input", {
        value: dreamTitle,
        onChange: event => setDreamTitle(event.target.value),
        onKeyDown: event => {
          if (event.key === 'Enter') addDream();
        },
        placeholder: tr('مثلاً اولین سفر دونفره', 'e.g. Our first trip together')
      }), Dom.element("button", {
        className: "primary-button compact",
        onClick: addDream,
        children: [Dom.element(icons.Plus, {
          size: 17
        }), " ", tr('افزودن', 'Add')]
      })]
    }), Dom.element("div", {
      className: "dream-group",
      children: [Dom.element("h4", {
        children: [tr('رؤیاهای پیشِ رو', 'Dreams ahead'), " ", Dom.element("span", {
          children: data.dreams.filter(d => !d.done).length
        })]
      }), Dom.element("div", {
        className: "entry-list",
        children: data.dreams.filter(d => !d.done).map(dream => Dom.element("div", {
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
          children: [Dom.element("input", {
            type: "checkbox",
            "aria-label": `«${dream.title}» را زندگی کردیم`,
            checked: false,
            onPointerDown: event => event.stopPropagation(),
            onClick: event => {
              event.stopPropagation();
              setDreamDone(dream.id, event.currentTarget.checked);
            }
          }), editingDreamId === dream.id ? Dom.element("div", {
            className: "dream-edit-inline",
            children: [Dom.element("input", {
              autoFocus: true,
              value: editingDreamTitle,
              onChange: e => setEditingDreamTitle(e.target.value),
              onKeyDown: e => {
                if (e.key === 'Enter') saveDreamEdit(dream.id);
                if (e.key === 'Escape') setEditingDreamId(null);
              }
            }), Dom.element(_DualDatePicker.default, {
              label: tr('تاریخ زندگی‌کردنش (اختیاری)', 'Date we lived it (optional)'),
              value: editingDreamDate,
              onChange: iso => setEditingDreamDate(iso || '')
            }), Dom.element("button", {
              type: "button",
              "aria-label": tr('ذخیره', 'Save'),
              onClick: () => saveDreamEdit(dream.id),
              children: Dom.element(icons.Heart, {
                size: 15
              })
            }), Dom.element("button", {
              type: "button",
              "aria-label": tr('لغو', 'Cancel'),
              onClick: () => setEditingDreamId(null),
              children: Dom.element(icons.X, {
                size: 15
              })
            })]
          }) : Dom.element("span", {
            className: "dream-text",
            children: dream.title
          }), Dom.element(_OverflowMenu.default, {
            id: 'dream-' + dream.id,
            label: tr('امکانات رؤیا', 'Dream actions'),
            wrapClassName: "dream-actions dream-menu-wrap",
            buttonClassName: "dream-icon-action dream-menu-trigger",
            iconSize: 17,
            children: close => {
              var _data$trips;
              return Dom.element(Dom.group, {
                children: [Dom.element("button", {
                  onClick: () => {
                    startDreamEdit(dream);
                    close();
                  },
                  children: [Dom.element(icons.Pencil, {
                    size: 14
                  }), tr('ویرایش رؤیا', 'Edit dream')]
                }), Dom.element("button", {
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
                  children: [Dom.element(icons.BriefcaseBusiness, {
                    size: 14
                  }), tr('تبدیل به برنامه سفر و مالی', 'Turn into travel & budget plan')]
                }), Dom.element("button", {
                  className: "delete-action",
                  onClick: () => {
                    close();
                    if (window.confirm(`رؤیای «${dream.title}» حذف شود؟`)) deleteDream(dream.id);
                  },
                  children: [Dom.element(icons.Trash2, {
                    size: 14
                  }), tr('حذف رؤیا', 'Delete dream')]
                })]
              });
            }
          })]
        }, dream.id))
      })]
    }), Dom.element("div", {
      className: "dream-group completed-dream-group",
      children: [Dom.element("h4", {
        children: [tr('رؤیاهایی که زندگی کردیم', 'Dreams we lived'), " ", Dom.element("span", {
          children: data.dreams.filter(d => d.done).length
        })]
      }), data.dreams.filter(d => d.done).length === 0 ? Dom.element("p", {
        className: "muted dream-empty",
        children: tr('هنوز رؤیایی به این بخش نیامده؛ به‌زودی پر از خاطره می‌شود.', 'This page is waiting for your little victories.')
      }) : Dom.element("div", {
        className: "entry-list",
        children: data.dreams.filter(d => d.done).map(dream => Dom.element("div", {
          id: 'activity-dream-' + dream.id,
          className: "dream-entry dream-completed",
          children: [Dom.element("input", {
            type: "checkbox",
            "aria-label": tr('بازگرداندن به رؤیاهای پیش رو', 'Move back to upcoming dreams'),
            checked: true,
            onClick: event => {
              event.stopPropagation();
              setDreamDone(dream.id, event.currentTarget.checked);
            }
          }), Dom.element("span", {
            className: "dream-text",
            children: dream.title
          }), Dom.element("small", {
            className: "dream-achieved",
            children: tr('زندگی‌اش کردیم 💗', 'We lived it 💗')
          }), dream.doneAt && Dom.element("time", {
            children: [tr('روزی که زندگی‌اش کردیم: ', 'The day we lived it: '), _helpers.persianDate(new Date(dream.doneAt), {
              year: 'numeric',
              month: 'short',
              day: 'numeric'
            })]
          }), Dom.element(_OverflowMenu.default, {
            id: 'dream-done-' + dream.id,
            label: tr('امکانات رؤیا', 'Dream actions'),
            wrapClassName: "dream-actions dream-menu-wrap",
            buttonClassName: "dream-icon-action dream-menu-trigger",
            iconSize: 17,
            children: close => Dom.element(Dom.group, {
              children: [Dom.element("button", {
                onClick: () => {
                  startDreamEdit(dream);
                  close();
                },
                children: [Dom.element(icons.Pencil, {
                  size: 14
                }), tr('ویرایش رؤیا', 'Edit dream')]
              }), Dom.element("button", {
                className: "delete-action",
                onClick: () => {
                  close();
                  if (window.confirm(`رؤیای «${dream.title}» حذف شود؟`)) deleteDream(dream.id);
                },
                children: [Dom.element(icons.Trash2, {
                  size: 14
                }), tr('حذف رؤیا', 'Delete dream')]
              })]
            })
          }), editingDreamId === dream.id && Dom.element("div", {
            className: "dream-edit-inline",
            children: [Dom.element("input", {
              value: editingDreamTitle,
              onChange: e => setEditingDreamTitle(e.target.value),
              onKeyDown: e => {
                if (e.key === 'Enter') saveDreamEdit(dream.id);
              }
            }), Dom.element(_DualDatePicker.default, {
              label: tr('تاریخ زندگی‌کردنش (اختیاری)', 'Date we lived it (optional)'),
              value: editingDreamDate,
              onChange: iso => setEditingDreamDate(iso || '')
            }), Dom.element("button", {
              onClick: () => saveDreamEdit(dream.id),
              children: Dom.element(icons.Heart, {
                size: 15
              })
            }), Dom.element("button", {
              onClick: () => setEditingDreamId(null),
              children: Dom.element(icons.X, {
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
