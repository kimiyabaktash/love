Kimia.define("tabs/calendar/daily-tasks", (exports, get, session) => {
"use strict";
const { default: OverflowMenu } = get("components/OverflowMenu")
const { Pencil, Trash2 } = get("icons")

// 1.0.341.0 — daily to-do lists, kept in their own module so App.tsx only
// wires them in. 1.0.344.0 — home keeps only a small summary card low on
// the page; the full lists live in the calendar as the main place.
// Records live in the shared state as keyed arrays (dailyTasks), so the
// existing record merge syncs them between the two phones with tombstone
// deletes. 1.0.357.0 — Kimiya removed the meals feature: no meals UI and
// no meal reminders anywhere; the old mealRecords/mealTimeSettings data
// stays untouched in the model/sync so the other phone keeps working.
// 1.0.360.0 — layout only (Kimiya's model 2): the old white section bar
// is gone; «کارهای روزانه» is a segment next to «برنامه‌های این روز»
// under «ثبت برنامه‌ی تازه», so the card renders headerless there and
// reports its counts up for the segment label. List inside unchanged.
const dateKeyOf = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const addDaysKey = (key, days) => {
  const d = new Date(key + 'T12:00:00');
  d.setDate(d.getDate() + days);
  return dateKeyOf(d);
};

// Tasks shown for a day: that day's own tasks, plus — only for today —
// unfinished tasks from earlier days carried over (same record, never
// duplicated; checking or deleting acts on the original).
function tasksForDate(tasks, date, today) {
  const list = (tasks !== null && tasks !== void 0 ? tasks : []).filter(t => t.date === date || date === today && !t.done && t.date < today);
  return [...list].sort((a, b) => {
    var _b$important, _a$important;
    return Number(a.done) - Number(b.done) || Number((_b$important = b.important) !== null && _b$important !== void 0 ? _b$important : false) - Number((_a$important = a.important) !== null && _a$important !== void 0 ? _a$important : false) || a.date.localeCompare(b.date) || a.createdAt.localeCompare(b.createdAt);
  });
}
const carryLabel = (task, today, language) => {
  if (task.date >= today) return '';
  if (task.date === addDaysKey(today, -1)) return language === 'fa' ? 'از دیروز' : 'from yesterday';
  return language === 'fa' ? 'از قبل مانده' : 'carried over';
};
const OWNERS = [{
  owner: 'Ramin',
  fa: (globalThis.Couple?.man??'مرد'),
  en: globalThis.Couple?.man??'Man',
  heart: '🩵'
}, {
  owner: 'Kimia',
  fa: (globalThis.Couple?.woman??'زن'),
  en: globalThis.Couple?.woman??'Woman',
  heart: '🩷'
}, {
  owner: 'both',
  fa: 'مشترک',
  en: 'Shared',
  heart: '💗'
}];
const faNum = (n, language) => language === 'fa' ? n.toLocaleString('fa-IR') : String(n);
function DailyTasksCard({
  data,
  profile,
  language,
  update,
  variant,
  date,
  onOpen,
  expanded,
  onExpandedChange,
  hideHeader,
  onCountsChange
}) {
  const fa = language === 'fa';
  const tr = (a, b) => fa ? a : b;
  const [now, setNow] = ViewState.state(() => new Date());
  ViewState.watch(() => {
    const t = window.setInterval(() => setNow(new Date()), 30000);
    return () => window.clearInterval(t);
  }, []);
  const today = dateKeyOf(now);
  const day = variant === 'calendar' && date ? date : today;
  const [owner, setOwner] = ViewState.state(profile);
  const [draft, setDraft] = ViewState.state('');
  const [important, setImportant] = ViewState.state(false);
  const [editingId, setEditingId] = ViewState.state('');
  const [editingText, setEditingText] = ViewState.state('');
  const [openLocal, setOpenLocal] = ViewState.state(false);
  const [showDone, setShowDone] = ViewState.state(false);
  const sectionOpen = hideHeader ? true : expanded !== null && expanded !== void 0 ? expanded : openLocal;
  const toggleSection = () => {
    const next = !sectionOpen;
    setOpenLocal(next);
    onExpandedChange === null || onExpandedChange === void 0 || onExpandedChange(next);
  };
  const dayTasks = ViewState.memo(() => tasksForDate(data.dailyTasks, day, today), [data.dailyTasks, day, today]);
  const visible = dayTasks.filter(t => t.owner === owner);
  const openTasks = visible.filter(t => !t.done);
  const doneTasks = visible.filter(t => t.done);
  const doneCount = doneTasks.length;
  // Same counting basis as the old section bar: the selected person's
  // list for the selected day. Reported up for the segment label.
  ViewState.watch(() => {
    onCountsChange === null || onCountsChange === void 0 || onCountsChange(doneCount, visible.length);
  }, [doneCount, visible.length, onCountsChange]);
  const addTask = () => {
    const text = draft.trim().slice(0, 160);
    if (!text) return;
    const task = {
      id: crypto.randomUUID(),
      text,
      owner,
      date: day,
      done: false,
      important: important || undefined,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    update(s => {
      var _s$dailyTasks;
      return {
        ...s,
        dailyTasks: [...((_s$dailyTasks = s.dailyTasks) !== null && _s$dailyTasks !== void 0 ? _s$dailyTasks : []), task]
      };
    });
    setDraft('');
    setImportant(false);
  };
  const patchTask = (id, patch) => update(s => {
    var _s$dailyTasks2;
    return {
      ...s,
      dailyTasks: ((_s$dailyTasks2 = s.dailyTasks) !== null && _s$dailyTasks2 !== void 0 ? _s$dailyTasks2 : []).map(t => t.id === id ? {
        ...t,
        ...patch,
        updatedAt: new Date().toISOString()
      } : t)
    };
  });
  const deleteTask = id => update(s => {
    var _s$dailyTasks3;
    return {
      ...s,
      dailyTasks: ((_s$dailyTasks3 = s.dailyTasks) !== null && _s$dailyTasks3 !== void 0 ? _s$dailyTasks3 : []).filter(t => t.id !== id)
    };
  });

  // 1.0.357.0 — Model 1 paper-notebook list (Kimiya's choice): clean
  // notebook rows, round tick, ⋮ in the row corner with edit/star/delete.
  const taskRow = task => {
    const carry = carryLabel(task, today, language);
    return Dom.element("li", {
      className: 'dt-task' + (task.done ? ' is-done' : ''),
      children: [Dom.element("button", {
        type: "button",
        className: "dt-check",
        "aria-pressed": task.done,
        "aria-label": task.done ? tr('انجام‌نشده کن', 'Mark not done') : tr('انجام شد', 'Mark done'),
        onClick: () => patchTask(task.id, {
          done: !task.done,
          doneAt: task.done ? undefined : new Date().toISOString()
        }),
        children: task.done ? '✓' : ''
      }), editingId === task.id ? Dom.element("span", {
        className: "dt-edit",
        children: [Dom.element("input", {
          value: editingText,
          autoFocus: true,
          maxLength: 160,
          "aria-label": tr('ویرایش کار', 'Edit task'),
          onChange: e => setEditingText(e.target.value),
          onKeyDown: e => {
            if (e.key === 'Enter' && editingText.trim()) {
              patchTask(task.id, {
                text: editingText.trim().slice(0, 160)
              });
              setEditingId('');
            }
          }
        }), Dom.element("button", {
          type: "button",
          onClick: () => {
            if (editingText.trim()) patchTask(task.id, {
              text: editingText.trim().slice(0, 160)
            });
            setEditingId('');
          },
          children: tr('ذخیره', 'Save')
        })]
      }) : Dom.element("span", {
        className: "dt-task-text",
        children: [task.important && Dom.element("span", {
          className: "dt-important",
          title: tr('مهم', 'Important'),
          children: "\u2605 "
        }), task.text, carry && !task.done && Dom.element("small", {
          className: "dt-carry",
          children: carry
        })]
      }), Dom.element(OverflowMenu, {
        id: 'task-' + task.id,
        label: tr('گزینه‌های این کار', 'Task options'),
        wrapClassName: "dt-menu",
        buttonClassName: "dt-icon-button",
        iconSize: 16,
        children: close => Dom.element(Dom.group, {
          children: [Dom.element("button", {
            type: "button",
            role: "menuitem",
            onClick: () => {
              close();
              setEditingId(task.id);
              setEditingText(task.text);
            },
            children: [Dom.element(Pencil, {
              size: 15
            }), tr('ویرایش', 'Edit')]
          }), Dom.element("button", {
            type: "button",
            role: "menuitem",
            onClick: () => {
              close();
              patchTask(task.id, {
                important: task.important ? undefined : true
              });
            },
            children: ["\u2605 ", task.important ? tr('برداشتن ستاره', 'Remove star') : tr('مهمش کن', 'Mark important')]
          }), Dom.element("button", {
            type: "button",
            role: "menuitem",
            className: "danger",
            onClick: () => {
              close();
              if (window.confirm(tr('این کار حذف شود؟', 'Delete this task?'))) deleteTask(task.id);
            },
            children: [Dom.element(Trash2, {
              size: 15
            }), tr('حذف', 'Delete')]
          })]
        })
      })]
    }, task.id);
  };
  if (variant === 'home') {
    const allToday = tasksForDate(data.dailyTasks, today, today);
    const allDone = allToday.filter(t => t.done).length;
    const remaining = allToday.length - allDone;
    return Dom.element("button", {
      type: "button",
      className: "dt-card dt-home-summary",
      onClick: onOpen,
      "aria-label": tr('کارهای امروز؛ دیدن کامل در تقویم', "Today's tasks; open in calendar"),
      children: [Dom.element("span", {
        className: "dt-head",
        children: [Dom.element("strong", {
          children: ["\uD83D\uDCDD ", tr('کارهای امروز', "Today's tasks")]
        }), Dom.element("span", {
          className: "dt-progress",
          children: tr(`${faNum(allDone, language)} از ${faNum(allToday.length, language)} انجام شد`, `${allDone} of ${allToday.length} done`)
        })]
      }), Dom.element("span", {
        className: "dt-summary-line",
        children: allToday.length === 0 ? tr('امروز کاری ثبت نشده 🌿', 'No tasks today 🌿') : remaining === 0 ? tr('همه‌ی کارهای امروز انجام شد 🎉', 'All tasks done today 🎉') : tr(`${faNum(remaining, language)} کار مانده`, `${remaining} tasks left`)
      }), Dom.element("span", {
        className: "dt-summary-line dt-summary-partner",
        children: Dom.element("span", {
          className: "dt-summary-open",
          children: tr('اصلش در تقویم ›', 'Open in calendar ›')
        })
      })]
    });
  }
  return Dom.element("section", {
    className: 'dt-card dt-' + variant,
    "aria-label": tr('کارهای روزانه', 'Daily tasks'),
    children: [!hideHeader && Dom.element("button", {
      type: "button",
      className: "dt-section-toggle",
      "aria-expanded": sectionOpen,
      onClick: toggleSection,
      children: [Dom.element("strong", {
        children: tr('کارهای روزانه', 'Daily tasks')
      }), Dom.element("span", {
        className: "dt-progress",
        children: tr(`${faNum(doneCount, language)} از ${faNum(visible.length, language)} انجام شد`, `${doneCount} of ${visible.length} done`)
      }), Dom.element("span", {
        className: "dt-section-chevron",
        "aria-hidden": "true",
        children: sectionOpen ? '⌃' : '⌄'
      })]
    }), sectionOpen && Dom.element(Dom.group, {
      children: [Dom.element("div", {
        className: "dt-owners",
        role: "tablist",
        "aria-label": tr('فهرست کارها', 'Task list'),
        children: OWNERS.map(o => Dom.element("button", {
          type: "button",
          role: "tab",
          "aria-selected": owner === o.owner,
          className: 'dt-owner dt-owner-' + o.owner + (owner === o.owner ? ' active' : ''),
          onClick: () => setOwner(o.owner),
          children: [fa ? o.fa : o.en, " ", o.heart, Dom.element("small", {
            children: faNum(dayTasks.filter(t => t.owner === o.owner && !t.done).length, language)
          })]
        }, o.owner))
      }), Dom.element("div", {
        className: "dt-add",
        children: [Dom.element("input", {
          value: draft,
          onChange: e => setDraft(e.target.value),
          onKeyDown: e => {
            if (e.key === 'Enter') addTask();
          },
          placeholder: tr('کار تازه را بنویس…', 'Write a new task…'),
          "aria-label": tr('کار تازه', 'New task'),
          maxLength: 160
        }), Dom.element("button", {
          type: "button",
          className: 'dt-star' + (important ? ' active' : ''),
          "aria-pressed": important,
          "aria-label": tr('مهم', 'Important'),
          title: tr('مهم', 'Important'),
          onClick: () => setImportant(v => !v),
          children: "\u2605"
        }), Dom.element("button", {
          type: "button",
          className: "dt-add-button",
          onClick: addTask,
          disabled: !draft.trim(),
          children: tr('＋ افزودن', '＋ Add')
        })]
      }), openTasks.length ? Dom.element("ul", {
        className: "dt-list",
        children: openTasks.map(taskRow)
      }) : Dom.element("p", {
        className: "dt-empty",
        children: tr('کاری نیست 🌿', 'No tasks 🌿')
      }), doneTasks.length > 0 && Dom.element(Dom.group, {
        children: [Dom.element("button", {
          type: "button",
          className: "dt-done-toggle",
          "aria-expanded": showDone,
          onClick: () => setShowDone(v => !v),
          children: [tr(`انجام‌شده‌ها (${faNum(doneTasks.length, language)})`, `Done (${doneTasks.length})`), Dom.element("span", {
            "aria-hidden": "true",
            children: showDone ? '▴' : '▾'
          })]
        }), showDone && Dom.element("ul", {
          className: "dt-list dt-done-list",
          children: doneTasks.map(taskRow)
        })]
      })]
    })]
  });
}

Object.assign(exports, { dateKeyOf, addDaysKey, tasksForDate, carryLabel, default: DailyTasksCard })
})
