Kimia.define("tabs/settings/sticker-settings", (exports, get, session) => {
"use strict";

// 1.1.0.55 — adding stickers lives only in Settings (Kimiya:
// «افزودن استیکر بره توی بخش تنظیمات»). The same one-page flow as
// before: choose sheets together, three ready choices per sheet
// (owner / kind / outfit name, prefilled), then «ذخیره همه». The
// shared album in Love Gifts only shows/chooses sets now. Set
// numbers are per owner («ست ۱ کیمیا…» / «ست ۱ رامین…»).
// 1.1.0.56 — the set list here is two separate sections too
// («ست‌های کیمیا» / «ست‌های رامین»), never one mixed list.
// 1.1.0.57 — Kimiya: «بخش ستهای استیکرها که اضافه میکنیم داخل یک
// دکمه بره شلوغ و کشیده نباشه» + «توی بخش هدیه ها لازم نیست باشه»:
// sets live only here in Settings, adding sits behind one compact
// «افزودن ست استیکر» button, closed by default, and edit/delete
// moved here into each set's ⋮ menu.
// 1.1.0.58 — Kimiya clarified «جمع بشه» meant the «ست‌های کیمیا» /
// «ست‌های رامین» sections themselves: each sits behind its own
// compact button («ست‌های کیمیا • ۵ ست»), closed by default, and
// only that person's sets open on tap. Rows are tighter too.
const { Trash2, Pencil } = get("icons")
const { default: OverflowMenu } = get("components/OverflowMenu")
const { default: StickerSheetCell } = get("components/StickerSheetCell")
const { default: SheetMetaForm } = get("components/SheetMetaForm")
const { defaultSheetMeta, sheetsByCreation, groupSheetsByOwner, sheetDisplayName, sheetCells, withBuiltinSheets } = get("lib/sticker-sheets")

// Same compression pattern as memory photos, sized for a 3×6 sheet.
async function compressSheet(file) {
  if (!file.type.startsWith('image/')) throw new Error('فقط فایل تصویری انتخاب کن.');
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 1080 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const context = canvas.getContext('2d');
  if (!context) { bitmap.close(); throw new Error('تبدیل تصویر در این مرورگر ممکن نشد.'); }
  context.fillStyle = '#fff';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const toBlob = q => new Promise((resolve, reject) =>
    canvas.toBlob(v => v ? resolve(v) : reject(new Error('تبدیل تصویر ناموفق بود.')), 'image/jpeg', q));
  let blob = await toBlob(0.8);
  if (blob.size > 420 * 1024) blob = await toBlob(0.62);
  if (blob.size > 900 * 1024) throw new Error('حجم شیت پس از فشرده‌سازی هنوز زیاد است؛ عکس کوچک‌تری انتخاب کن.');
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('خواندن تصویر ناموفق بود.'));
    reader.readAsDataURL(blob);
  });
}

function StickerSettings({ data, setData, profile, tr, language }) {
  const sheets = withBuiltinSheets(data.stickerSheets);
  const [pending, setPending] = ViewState.state([]);
  const [busy, setBusy] = ViewState.state(false);
  const [notice, setNotice] = ViewState.state('');
  const [addOpen, setAddOpen] = ViewState.state(false);
  const [openGroups, setOpenGroups] = ViewState.state({});
  const [editing, setEditing] = ViewState.state(null);

  const nameOf = owner => owner === 'Kimia'
    ? (globalThis.Couple?.woman ?? tr('کیمیا', 'Kimia'))
    : (globalThis.Couple?.man ?? tr('رامین', 'Ramin'));
  const kindLabel = kind => kind === 'romantic' ? tr('عاشقانه', 'Romantic') : tr('حس‌ها', 'Feelings');

  const chooseFiles = async files => {
    const chosen = Array.from(files || []).slice(0, 12);
    if (!chosen.length) return;
    setBusy(true); setNotice('');
    try {
      const images = [];
      for (const file of chosen) images.push(await compressSheet(file));
      const ownCount = sheets.filter(sheet => sheet.owner === profile).length;
      setPending(images.map((image, i) => ({
        key: crypto.randomUUID(), image, ...defaultSheetMeta(i, profile, ownCount)
      })));
    } catch (error) {
      setNotice(error instanceof Error ? error.message : tr('خواندن شیت‌ها انجام نشد.', 'Could not read the sheets.'));
    } finally { setBusy(false); }
  };
  const patchPending = (key, patch) =>
    setPending(old => old.map(item => item.key === key ? { ...item, ...patch } : item));
  const saveAll = () => {
    if (!pending.length) return;
    const now = new Date().toISOString();
    const records = pending.map((item, i) => ({
      id: crypto.randomUUID(), owner: item.owner, kind: item.kind,
      name: item.name.trim() || tr('ست استیکر', 'Sticker set'),
      image: item.image,
      // Keep batch order inside one save so per-owner numbering
      // follows the order the sheets were chosen in.
      createdAt: new Date(Date.parse(now) + i).toISOString(),
      updatedAt: now
    }));
    setData(old => ({ ...old, stickerSheets: [...(old.stickerSheets || []), ...records] }));
    setPending([]); setAddOpen(false);
    setNotice(tr('ست‌ها ذخیره شدند؛ برای رسیدن به گوشی همدلت همگام‌سازی کن.', 'Sets saved; sync to reach your partner’s phone.'));
  };
  const closeAdd = () => { setPending([]); setAddOpen(false); };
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
    if (!window.confirm(tr('«' + displayName(sheet) + '» از ست‌های ' + nameOf(sheet.owner) + ' برای هر دو نفر حذف شود؟', 'Delete “' + displayName(sheet) + '” from ' + nameOf(sheet.owner) + '’s sets for both partners?'))) return;
    setData(old => ({ ...old, stickerSheets: (old.stickerSheets || []).filter(item => item.id !== sheet.id) }));
    if (editing && editing.id === sheet.id) setEditing(null);
  };

  return Dom.element("div", {
    className: "sticker-settings",
    children: [
      Dom.element("div", {
        className: "sticker-album-head",
        children: [
          Dom.element("span", { children: tr('ست‌ها فقط اینجایند و هر دو از همه استفاده می‌کنید.', 'Sets live only here, and you both use every set.') })
        ]
      }),
      Dom.element("button", {
        type: "button",
        className: "sheet-add-toggle" + (addOpen ? " is-open" : ""),
        "aria-expanded": addOpen,
        onClick: () => addOpen ? closeAdd() : setAddOpen(true),
        children: addOpen ? tr('بستن افزودن ست استیکر', 'Close adding a sticker set') : tr('افزودن ست استیکر', 'Add sticker set')
      }),
      addOpen && Dom.element("div", {
        className: "sheet-add-panel",
        children: [
          Dom.element("label", {
            className: "sheet-add-button sheet-add-choose" + (busy ? " is-busy" : ""),
            children: [
              busy ? tr('در حال آماده‌سازی…', 'Preparing…') : tr('انتخاب شیت‌ها', 'Choose sheets'),
              Dom.element("input", {
                type: "file", accept: "image/*", multiple: true, disabled: busy,
                onChange: e => { void chooseFiles(e.target.files); e.currentTarget.value = ''; }
              })
            ]
          }),
          pending.length > 0 && Dom.element("div", {
            className: "sheet-pending",
            children: [
              Dom.element("p", {
                className: "sheet-pending-hint",
                children: tr('برای هر شیت فقط صاحب، نوع و نام لباس را نگاه کن؛ بعد «ذخیره همه» را بزن.', 'Just check owner, kind and outfit name per sheet, then tap “Save all”.')
              }),
              ...pending.map(item => Dom.element("div", {
                className: "sheet-pending-row",
                children: [
                  Dom.element(StickerSheetCell, { sheet: item, cell: 0, className: "is-mood-ticket" }),
                  Dom.element(SheetMetaForm, {
                    item, tr, nameOf,
                    patch: patch => patchPending(item.key, patch)
                  })
                ]
              }, item.key)),
              Dom.element("div", {
                className: "sheet-form-actions",
                children: [
                  Dom.element("button", { type: "button", className: "sheet-save sheet-save-all", onClick: saveAll, children: tr('ذخیره همه', 'Save all') }),
                  Dom.element("button", { type: "button", className: "sheet-cancel", onClick: closeAdd, children: tr('لغو', 'Cancel') })
                ]
              })
            ]
          })
        ]
      }),
      notice && Dom.element("p", { className: "sheet-notice", role: "status", children: notice }),
      ...groupSheetsByOwner(sheetsByCreation(sheets)).map(({ owner, sheets: own }) => {
        const groupOpen = Boolean(openGroups[owner]);
        const count = language === 'fa' ? own.length.toLocaleString('fa-IR') : String(own.length);
        return Dom.element("section", {
          className: "sheet-group sheet-group-" + owner.toLowerCase() + (groupOpen ? " is-open" : ""),
          "aria-label": tr('ست‌های ', 'Sets of ') + nameOf(owner),
          children: [
            Dom.element("button", {
              type: "button",
              className: "sheet-group-toggle",
              "aria-expanded": groupOpen,
              onClick: () => setOpenGroups(old => ({ ...old, [owner]: !old[owner] })),
              children: [
                Dom.element("span", { children: tr('ست‌های ', 'Sets of ') + nameOf(owner) + ' • ' + count + tr(' ست', own.length === 1 ? ' set' : ' sets') }),
                Dom.element("span", { className: "sheet-group-chevron", "aria-hidden": "true", children: groupOpen ? '▾' : '▸' })
              ]
            }),
            ...(groupOpen && !own.length ? [Dom.element("p", {
              className: "sheet-empty sheet-group-empty",
              children: tr('هنوز ستی برای ' + nameOf(owner) + ' نیست؛ با «افزودن ست استیکر» همین‌جا شیتش را بگذارید تا ایستگاه حس با چهره خودش شود.', 'No sets for ' + nameOf(owner) + ' yet; add their sheet right here so the feelings station wears their own face.')
            })] : []),
            ...(groupOpen ? own : []).map(sheet => Dom.element("div", {
              className: "sheet-settings-row sheet-settings-row-" + owner.toLowerCase(),
              children: [
                Dom.element(StickerSheetCell, { sheet, cell: 0, className: "is-mood-ticket" }),
                Dom.element("span", {
                  className: "sheet-card-title",
                  children: [
                    Dom.element("strong", { children: sheetDisplayName(sheets, sheet, nameOf(owner), language) }),
                    Dom.element("small", { children: kindLabel(sheet.kind) + ' · ' +
                      (language === 'fa' ? sheetCells(sheet).toLocaleString('fa-IR') : sheetCells(sheet)) +
                      tr(' استیکر', ' stickers') + (sheet.builtin ? tr(' · داخل اپ', ' · in the app') : '') })
                  ]
                }),
                // Built-in sets ship with the app: no edit/delete here.
                !sheet.builtin && Dom.element(OverflowMenu, {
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
            }, sheet.id)),
            ...(groupOpen ? own : []).filter(sheet => editing && editing.id === sheet.id).map(sheet => Dom.element("div", {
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
            }, 'edit-' + sheet.id))
          ]
        }, owner);
      })
    ]
  });
}

Object.assign(exports, { default: StickerSettings })
})
