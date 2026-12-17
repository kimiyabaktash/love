Kimia.define("tabs/letters/together", (exports, get, session) => {
"use strict";
const { default: OverflowMenu } = get("components/OverflowMenu")
const { Trash2 } = get("icons")

// 1.0.347.0 — held proposals 12, 13 (11 «کنار هم، حتی در سکوت» was
// removed in 1.0.348.0 at Kimiya's request; old silentMoments records are
// dropped in normalization/sync-merge and never shown again).
// 12 «پاکت‌های دلتنگی ما» in نامه و دلنوشته — sealed until opened; opening
//    one adds a star to آسمان عشق.
// 13 «آسمان امشب ما» was removed in 1.0.355.0 at Kimiya's request
//    («این آبیه حذف بشه»); its longing stars now show in the
//    «ماه و ستاره‌های ما» card (SkyLove), packet data untouched.
// Records are keyed arrays in the shared state, so the existing record
// merge syncs them; an offline partner sees them on the next sync.
const partnerOf = p => p === 'Kimia' ? 'Ramin' : 'Kimia';
const nameOf = (p, fa) => p === 'Kimia' ? fa ? (globalThis.Couple?.woman??'زن') : (globalThis.Couple?.woman??'Woman') : fa ? (globalThis.Couple?.man??'مرد') : (globalThis.Couple?.man??'Man');
const heartOf = p => p === 'Kimia' ? '🩷' : '🩵';
const whenText = (iso, fa) => new Intl.DateTimeFormat(fa ? 'fa-IR' : 'en-CA', {
  day: 'numeric',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23'
}).format(new Date(iso));
function LongingEnvelopes({
  data,
  profile,
  language,
  update
}) {
  var _data$longingEnvelope;
  const fa = language === 'fa';
  const tr = (a, b) => fa ? a : b;
  const [formOpen, setFormOpen] = ViewState.state(false);
  const [title, setTitle] = ViewState.state('');
  const [body, setBody] = ViewState.state('');
  const [notice, setNotice] = ViewState.state('');
  const [expandedId, setExpandedId] = ViewState.state(null);
  const envelopes = ((_data$longingEnvelope = data.longingEnvelopes) !== null && _data$longingEnvelope !== void 0 ? _data$longingEnvelope : []).slice().sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const partner = partnerOf(profile);
  const seal = () => {
    if (!title.trim() || !body.trim()) return;
    update(old => {
      var _old$longingEnvelopes;
      return {
        ...old,
        longingEnvelopes: [{
          id: crypto.randomUUID(),
          title: title.trim().slice(0, 120),
          body: body.trim().slice(0, 2000),
          author: profile,
          createdAt: new Date().toISOString()
        }, ...((_old$longingEnvelopes = old.longingEnvelopes) !== null && _old$longingEnvelopes !== void 0 ? _old$longingEnvelopes : [])]
      };
    });
    setTitle('');
    setBody('');
    setFormOpen(false);
    setNotice(tr('پاکتت مهر شد 💌 وقتی دلش تنگ شد، بازش می‌کند و یک ستاره به آسمان عشق اضافه می‌شود ⭐', 'Your envelope is sealed 💌 When they miss you and open it, a star joins the Sky of Love ⭐'));
  };
  const open = envelope => {
    update(old => {
      var _old$longingEnvelopes2;
      return {
        ...old,
        longingEnvelopes: ((_old$longingEnvelopes2 = old.longingEnvelopes) !== null && _old$longingEnvelopes2 !== void 0 ? _old$longingEnvelopes2 : []).map(e => e.id === envelope.id && !e.openedAt ? {
          ...e,
          openedAt: new Date().toISOString(),
          openedBy: profile
        } : e)
      };
    });
    setExpandedId(envelope.id);
  };
  const remove = envelope => {
    if (!window.confirm(tr('این پاکت دلتنگی حذف شود؟', 'Delete this longing envelope?'))) return;
    update(old => {
      var _old$longingEnvelopes3;
      return {
        ...old,
        longingEnvelopes: ((_old$longingEnvelopes3 = old.longingEnvelopes) !== null && _old$longingEnvelopes3 !== void 0 ? _old$longingEnvelopes3 : []).filter(e => e.id !== envelope.id)
      };
    });
  };

  // 1.0.354.0 — compact صندوق دلتنگی (Model 3): one short sentence, sealed
  // packets stay sealed, opened ones collapse to a single ⭐ line that
  // expands on tap. No oversized opened card, no long explanation.
  return Dom.element("section", {
    className: "tg-envelopes tg-envelopes-compact",
    "aria-label": tr('صندوق دلتنگی', 'Longing mailbox'),
    children: [Dom.element("p", {
      className: "tg-sub",
      children: tr('پاکت بسته می‌ماند تا لحظه‌ی دلتنگی؛ باز که شد، ستاره‌اش به آسمان عشق می‌رود ⭐', 'Sealed until the missing-you moment; once opened, its star joins the Sky of Love ⭐')
    }), Dom.element("button", {
      type: "button",
      className: "primary-button tg-seal-button",
      onClick: () => setFormOpen(v => !v),
      children: ["\uD83D\uDC8C ", tr('یک پاکت برای ' + nameOf(partner, fa) + ' مهر کنم', 'Seal an envelope for ' + nameOf(partner, fa))]
    }), formOpen && Dom.element("div", {
      className: "tg-form",
      children: [Dom.element("label", {
        children: [tr('عنوان پاکت', 'Envelope title'), Dom.element("input", {
          value: title,
          onChange: e => setTitle(e.target.value),
          maxLength: 120,
          placeholder: tr('مثلاً: وقتی دلتنگ آغوشم شدی…', 'e.g. When you miss my hug…')
        })]
      }), Dom.element("label", {
        children: [tr('متن داخل پاکت', 'Message inside'), Dom.element("textarea", {
          value: body,
          onChange: e => setBody(e.target.value),
          maxLength: 2000,
          rows: 4,
          placeholder: tr('حرف دلت را همین‌جا بنویس…', 'Write from your heart…')
        })]
      }), Dom.element("div", {
        className: "tg-form-actions",
        children: [Dom.element("button", {
          type: "button",
          className: "primary-button",
          disabled: !title.trim() || !body.trim(),
          onClick: seal,
          children: tr('مهر کردن پاکت 💌', 'Seal the envelope 💌')
        }), Dom.element("button", {
          type: "button",
          className: "soft-button",
          onClick: () => setFormOpen(false),
          children: tr('بستن', 'Close')
        })]
      })]
    }), notice && Dom.element("p", {
      className: "tg-notice",
      role: "status",
      children: notice
    }), envelopes.length === 0 ? Dom.element("p", {
      className: "tg-empty",
      children: tr('هنوز پاکتی مهر نشده؛ اولین پاکت دلتنگی را تو بنویس 💌', 'No envelope sealed yet; write the first one 💌')
    }) : Dom.element("div", {
      className: "tg-envelope-list",
      children: envelopes.map(e => {
        const mine = e.author === profile;
        const opened = !!e.openedAt;
        const expanded = expandedId === e.id;
        if (opened) return Dom.element("article", {
          className: 'tg-envelope tg-envelope-line ' + (e.author === 'Kimia' ? 'is-kimia' : 'is-ramin'),
          children: [Dom.element("button", {
            type: "button",
            className: "tg-envelope-line-button",
            "aria-expanded": expanded,
            onClick: () => setExpandedId(expanded ? null : e.id),
            children: [Dom.element("span", {
              "aria-hidden": "true",
              children: "\u2B50"
            }), Dom.element("span", {
              className: "tg-envelope-line-title",
              children: e.title
            }), Dom.element("small", {
              children: [heartOf(e.author), " ", nameOf(e.author, fa), " \xB7 ", whenText(e.openedAt, fa)]
            })]
          }), expanded && Dom.element(Dom.group, {
            children: [Dom.element("p", {
              className: "tg-envelope-body",
              children: e.body
            }), Dom.element("small", {
              className: "tg-envelope-star",
              children: ["\u2B50 ", tr('ستاره‌اش در آسمان عشق است', 'Its star is in the Sky of Love')]
            }), mine && Dom.element(OverflowMenu, {
              id: 'envelope-' + e.id,
              label: tr('گزینه‌های این پاکت', 'Envelope options'),
              wrapClassName: "tg-menu",
              buttonClassName: "tg-menu-button",
              iconSize: 16,
              children: close => Dom.element("button", {
                type: "button",
                role: "menuitem",
                className: "danger",
                onClick: () => {
                  close();
                  remove(e);
                },
                children: [Dom.element(Trash2, {
                  size: 15
                }), tr('حذف', 'Delete')]
              })
            })]
          })]
        }, e.id);
        return Dom.element("article", {
          className: 'tg-envelope tg-envelope-sealed ' + (e.author === 'Kimia' ? 'is-kimia' : 'is-ramin'),
          children: [Dom.element("div", {
            className: "tg-envelope-head",
            children: [Dom.element("span", {
              "aria-hidden": "true",
              children: "\u2709\uFE0F"
            }), Dom.element("div", {
              children: [Dom.element("b", {
                children: e.title
              }), Dom.element("small", {
                children: [heartOf(e.author), " ", tr('از', 'From'), " ", nameOf(e.author, fa), " \xB7 ", whenText(e.createdAt, fa)]
              })]
            }), mine && Dom.element(OverflowMenu, {
              id: 'envelope-' + e.id,
              label: tr('گزینه‌های این پاکت', 'Envelope options'),
              wrapClassName: "tg-menu",
              buttonClassName: "tg-menu-button",
              iconSize: 16,
              children: close => Dom.element("button", {
                type: "button",
                role: "menuitem",
                className: "danger",
                onClick: () => {
                  close();
                  remove(e);
                },
                children: [Dom.element(Trash2, {
                  size: 15
                }), tr('حذف', 'Delete')]
              })
            })]
          }), mine ? Dom.element("p", {
            className: "tg-sealed-note",
            children: tr('مهر شده، منتظر باز شدن 💌', 'Sealed, waiting to be opened 💌')
          }) : Dom.element("button", {
            type: "button",
            className: "primary-button tg-open-button",
            onClick: () => open(e),
            children: ["\uD83D\uDC8C ", tr('دلم تنگ شده؛ بازش می‌کنم', 'I miss them; open it')]
          })]
        }, e.id);
      })
    })]
  });
}

Object.assign(exports, { LongingEnvelopes })
})
