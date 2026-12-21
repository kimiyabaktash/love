Kimia.define("tabs/loveCards/sticker-album", (exports, get, session) => {
"use strict";

// 1.1.0.46 — «آلبوم مشترک استیکرها» (Kimiya: like the memories album,
// both partners see every set, no vault/pack steps).
// 1.1.0.55 — adding sets moved to Settings only (Kimiya); this album
// shows/chooses sets, edit/delete stay in ⋮, and set numbers are per
// owner («ست ۱ کیمیا…» / «ست ۱ رامین…»).
// 1.1.0.56 — Kimiya's sets and Ramin's sets are two separate, clear
// sections («ست‌های کیمیا» pink / «ست‌های رامین» blue), never one
// mixed list; both partners still see and use both sections.
const { Trash2, Pencil } = get("icons")
const { default: OverflowMenu } = get("components/OverflowMenu")
const { default: StickerSheetCell } = get("components/StickerSheetCell")
const { default: SheetMetaForm } = get("components/SheetMetaForm")
const { SHEET_CELLS, sheetsByCreation, groupSheetsByOwner, sheetDisplayName } = get("lib/sticker-sheets")

function StickerAlbum({ data, setData, profile, tr, language, setSection, setSyncNotice }) {
  const sheets = data.stickerSheets || [];
  const [openId, setOpenId] = ViewState.state(null);
  const [editing, setEditing] = ViewState.state(null);
  const [picked, setPicked] = ViewState.state(null);
  const [caption, setCaption] = ViewState.state('');

  const nameOf = owner => owner === 'Kimia'
    ? (globalThis.Couple?.woman ?? tr('کیمیا', 'Kimia'))
    : (globalThis.Couple?.man ?? tr('رامین', 'Ramin'));
  const kindLabel = kind => kind === 'romantic' ? tr('عاشقانه', 'Romantic') : tr('حس‌ها', 'Feelings');
  const displayName = sheet => sheetDisplayName(sheets, sheet, nameOf(sheet.owner), language);

  const saveEdit = () => {
    if (!editing) return;
    setData(old => ({
      ...old,
      stickerSheets: (old.stickerSheets || []).map(sheet => sheet.id === editing.id
        ? { ...sheet, owner: editing.owner, kind: editing.kind, name: editing.name.trim() || sheet.name, updatedAt: new Date().toISOString() }
        : sheet)
    }));
    setEditing(null);
  };
  const deleteSheet = sheet => {
    if (!window.confirm(tr('«' + displayName(sheet) + '» از آلبوم مشترک هر دو نفر حذف شود؟', 'Delete “' + displayName(sheet) + '” from both partners’ album?'))) return;
    setData(old => ({ ...old, stickerSheets: (old.stickerSheets || []).filter(s => s.id !== sheet.id) }));
    if (openId === sheet.id) setOpenId(null);
    if (picked && picked.sheetId === sheet.id) setPicked(null);
  };
  const sendPicked = sheet => {
    if (!picked || !caption.trim()) return;
    const send = {
      id: crypto.randomUUID(),
      stickerId: 'sheet:' + sheet.id + ':' + picked.cell,
      caption: caption.trim(), author: profile, gift: false,
      owner: sheet.owner, sheetId: sheet.id, cell: picked.cell,
      lantern: true,
      createdAt: new Date().toISOString()
    };
    setData(old => ({ ...old, stickerSends: [send, ...(old.stickerSends || [])] }));
    setPicked(null); setCaption('');
    setSyncNotice(tr('فانوس دلتنگی ثبت شد؛ برای رسیدن به گوشی طرف مقابل همگام‌سازی کن', 'Lantern card saved; sync to deliver it'));
    setSection('home');
  };

  const sheetCard = sheet => {
    const open = openId === sheet.id;
    return Dom.element("article", {
      className: "sheet-card sheet-card-" + sheet.owner.toLowerCase(),
      children: [
        Dom.element("div", {
          className: "sheet-card-head",
          children: [
            Dom.element("button", {
              type: "button", className: "sheet-card-main", "aria-expanded": open,
              onClick: () => { setOpenId(open ? null : sheet.id); setPicked(null); },
              children: [
                Dom.element(StickerSheetCell, { sheet, cell: 0, className: "is-mood-ticket" }),
                Dom.element("span", {
                  className: "sheet-card-title",
                  children: [
                    Dom.element("strong", { children: displayName(sheet) }),
                    Dom.element("small", { children: kindLabel(sheet.kind) + ' · ' + tr('۱۸ استیکر', '18 stickers') })
                  ]
                }),
                Dom.element("span", { className: "sheet-card-chevron", "aria-hidden": "true", children: open ? '▴' : '▾' })
              ]
            }),
            Dom.element(OverflowMenu, {
              id: 'sheet-' + sheet.id,
              label: tr('گزینه‌های ', 'Options for ') + displayName(sheet),
              wrapClassName: "sheet-card-menu-wrap",
              buttonClassName: "sheet-card-menu-button",
              iconSize: 17,
              children: close => Dom.element(Dom.group, {
                children: [
                  Dom.element("button", {
                    type: "button", role: "menuitem",
                    onClick: () => { close(); setEditing({ id: sheet.id, owner: sheet.owner, kind: sheet.kind, name: sheet.name }); },
                    children: [Dom.element(Pencil, { size: 15 }), tr('ویرایش', 'Edit')]
                  }),
                  Dom.element("button", {
                    type: "button", role: "menuitem", className: "danger",
                    onClick: () => { close(); deleteSheet(sheet); },
                    children: [Dom.element(Trash2, { size: 15 }), tr('حذف', 'Delete')]
                  })
                ]
              })
            })
          ]
        }),
        editing && editing.id === sheet.id && Dom.element("div", {
          className: "sheet-edit-panel",
          children: [
            Dom.element(SheetMetaForm, {
              item: editing, tr, nameOf,
              patch: patch => setEditing(old => ({ ...old, ...patch }))
            }),
            Dom.element("div", {
              className: "sheet-form-actions",
              children: [
                Dom.element("button", { type: "button", className: "sheet-save", onClick: saveEdit, children: tr('ذخیره', 'Save') }),
                Dom.element("button", { type: "button", className: "sheet-cancel", onClick: () => setEditing(null), children: tr('لغو', 'Cancel') })
              ]
            })
          ]
        }),
        open && Dom.element("div", {
          className: "sheet-grid",
          children: Array.from({ length: SHEET_CELLS }, (_, cell) => Dom.element("button", {
            type: "button",
            className: "sheet-grid-cell" + (picked && picked.sheetId === sheet.id && picked.cell === cell ? " is-picked" : ""),
            "aria-pressed": !!(picked && picked.sheetId === sheet.id && picked.cell === cell),
            "aria-label": displayName(sheet) + ' · ' + tr('استیکر ', 'Sticker ') + (cell + 1),
            onClick: () => setPicked({ sheetId: sheet.id, cell }),
            children: Dom.element(StickerSheetCell, { sheet, cell, className: "is-album" })
          }, cell))
        }),
        open && picked && picked.sheetId === sheet.id && Dom.element("div", {
          className: "sheet-send-row",
          children: [
            Dom.element(StickerSheetCell, { sheet, cell: picked.cell, className: "is-mood-ticket" }),
            Dom.element("input", {
              type: "text", value: caption, maxLength: 140,
              "aria-label": tr('جمله زیر استیکر', 'Words under the sticker'),
              placeholder: tr('جمله‌ات رو زیر استیکر بنویس…', 'Write your words under the sticker…'),
              onChange: e => setCaption(e.target.value.slice(0, 140))
            }),
            Dom.element("button", {
              type: "button", className: "sheet-save", disabled: !caption.trim(),
              onClick: () => sendPicked(sheet),
              children: tr('فرستادن', 'Send')
            })
          ]
        })
      ]
    }, sheet.id);
  };

  return Dom.element("div", {
    className: "sticker-album",
    children: [
      Dom.element("div", {
        className: "sticker-album-head",
        children: [
          Dom.element("strong", { children: tr('آلبوم مشترک استیکرها', 'Our shared sticker album') }),
          Dom.element("span", { children: tr('هر دو نفر همه ست‌ها را می‌بینید، مثل آلبوم خاطرات. افزودن ست تازه در تنظیمات است.', 'You both see every set, like the memories album. Adding a new set lives in Settings.') })
        ]
      }),
      ...groupSheetsByOwner(sheetsByCreation(sheets)).map(({ owner, sheets: own }) =>
        Dom.element("section", {
          className: "sheet-group sheet-group-" + owner.toLowerCase(),
          "aria-label": tr('ست‌های ', 'Sets of ') + nameOf(owner),
          children: [
            Dom.element("h5", { children: tr('ست‌های ', 'Sets of ') + nameOf(owner) }),
            ...(own.length
              ? own.map(sheetCard)
              : [Dom.element("div", {
                className: "sheet-empty sheet-group-empty",
                children: [
                  Dom.element("p", { children: tr('هنوز ستی برای ' + nameOf(owner) + ' نیست؛ افزودن ست در تنظیمات، بخش «استیکرها» است.', 'No sets for ' + nameOf(owner) + ' yet; adding sets lives in Settings, under Stickers.') }),
                  Dom.element("button", {
                    type: "button", className: "sheet-save",
                    onClick: () => setSection('settings'),
                    children: tr('رفتن به تنظیمات', 'Go to Settings')
                  })
                ]
              })])
          ]
        }, owner))
    ]
  });
}

Object.assign(exports, { default: StickerAlbum })
})
