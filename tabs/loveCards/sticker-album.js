Kimia.define("tabs/loveCards/sticker-album", (exports, get, session) => {
"use strict";

// 1.1.0.46 — «آلبوم مشترک استیکرها» (Kimiya: like the memories album,
// both partners see every set, no vault/pack steps). Adding is one
// page: choose sheets together, three ready choices per sheet
// (owner / kind / outfit name, prefilled), then «ذخیره همه».
const { Trash2, Pencil } = get("icons")
const { default: OverflowMenu } = get("components/OverflowMenu")
const { default: StickerSheetCell } = get("components/StickerSheetCell")
const { SHEET_CELLS, defaultSheetMeta } = get("lib/sticker-sheets")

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

function StickerAlbum({ data, setData, profile, tr, setSection, setSyncNotice }) {
  const sheets = data.stickerSheets || [];
  const [pending, setPending] = ViewState.state([]);
  const [busy, setBusy] = ViewState.state(false);
  const [notice, setNotice] = ViewState.state('');
  const [openId, setOpenId] = ViewState.state(null);
  const [editing, setEditing] = ViewState.state(null);
  const [picked, setPicked] = ViewState.state(null);
  const [caption, setCaption] = ViewState.state('');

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
      setPending(images.map((image, i) => ({
        key: crypto.randomUUID(), image, ...defaultSheetMeta(i, profile, sheets.length)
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
    const records = pending.map(item => ({
      id: crypto.randomUUID(), owner: item.owner, kind: item.kind,
      name: item.name.trim() || tr('ست استیکر', 'Sticker set'),
      image: item.image, createdAt: now, updatedAt: now
    }));
    setData(old => ({ ...old, stickerSheets: [...(old.stickerSheets || []), ...records] }));
    setPending([]);
    setOpenId(records[0].id);
    setNotice(tr('ست‌ها در آلبوم مشترک ذخیره شدند 💗 برای رسیدن به گوشی همدلت همگام‌سازی کن.', 'Sets saved in the shared album 💗 Sync to reach your partner’s phone.'));
  };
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
    if (!window.confirm(tr('ست «' + sheet.name + '» از آلبوم مشترک هر دو نفر حذف شود؟', 'Delete set “' + sheet.name + '” from both partners’ album?'))) return;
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
    setSyncNotice(tr('فانوس دلتنگی ثبت شد؛ برای رسیدن به گوشی طرف مقابل همگام‌سازی کن 🏮', 'Lantern card saved; sync to deliver it 🏮'));
    setSection('home');
  };

  const choiceRow = (value, options, onPick, label) => Dom.element("div", {
    className: "sheet-choice-row", role: "group", "aria-label": label,
    children: options.map(option => Dom.element("button", {
      type: "button", "aria-pressed": value === option.id,
      className: "sheet-choice" + (value === option.id ? " is-active" : ""),
      onClick: () => onPick(option.id),
      children: option.label
    }, option.id))
  });
  const metaForm = (item, patch) => Dom.element("div", {
    className: "sheet-meta-form",
    children: [
      choiceRow(item.owner, [
        { id: 'Kimia', label: '💗 ' + nameOf('Kimia') },
        { id: 'Ramin', label: '💙 ' + nameOf('Ramin') }
      ], owner => patch({ owner }), tr('صاحب ست', 'Set owner')),
      choiceRow(item.kind, [
        { id: 'mood', label: tr('حس‌ها', 'Feelings') },
        { id: 'romantic', label: tr('عاشقانه', 'Romantic') }
      ], kind => patch({ kind }), tr('نوع ست', 'Set kind')),
      Dom.element("input", {
        type: "text", value: item.name, maxLength: 60,
        "aria-label": tr('نام لباس', 'Outfit name'),
        placeholder: tr('نام لباس، مثلاً کلاه صورتی', 'Outfit name, e.g. Pink cap'),
        onChange: e => patch({ name: e.target.value.slice(0, 60) })
      })
    ]
  });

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
                    Dom.element("strong", { children: sheet.name }),
                    Dom.element("small", { children: kindLabel(sheet.kind) + ' · ' + tr('۱۸ استیکر', '18 stickers') })
                  ]
                }),
                Dom.element("span", { className: "sheet-card-chevron", "aria-hidden": "true", children: open ? '▴' : '▾' })
              ]
            }),
            Dom.element(OverflowMenu, {
              id: 'sheet-' + sheet.id,
              label: tr('گزینه‌های ست ', 'Options for set ') + sheet.name,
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
            metaForm(editing, patch => setEditing(old => ({ ...old, ...patch }))),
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
            "aria-label": sheet.name + ' · ' + tr('استیکر ', 'Sticker ') + (cell + 1),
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
              children: tr('💗 فرستادن', '💗 Send')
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
          Dom.element("strong", { children: tr('💗 آلبوم مشترک استیکرها', '💗 Our shared sticker album') }),
          Dom.element("span", { children: tr('هر دو نفر همه ست‌ها را می‌بینید، مثل آلبوم خاطرات.', 'You both see every set, like the memories album.') })
        ]
      }),
      Dom.element("label", {
        className: "sheet-add-button" + (busy ? " is-busy" : ""),
        children: [
          busy ? tr('در حال آماده‌سازی…', 'Preparing…') : tr('＋ افزودن ست استیکر', '＋ Add sticker set'),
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
              metaForm(item, patch => patchPending(item.key, patch))
            ]
          }, item.key)),
          Dom.element("div", {
            className: "sheet-form-actions",
            children: [
              Dom.element("button", { type: "button", className: "sheet-save sheet-save-all", onClick: saveAll, children: tr('ذخیره همه 💗', 'Save all 💗') }),
              Dom.element("button", { type: "button", className: "sheet-cancel", onClick: () => setPending([]), children: tr('لغو', 'Cancel') })
            ]
          })
        ]
      }),
      notice && Dom.element("p", { className: "sheet-notice", role: "status", children: notice }),
      sheets.length === 0 && pending.length === 0 && Dom.element("p", {
        className: "sheet-empty",
        children: tr('هنوز ستی نیست؛ با «افزودن ست استیکر» شیت‌هایتان را بگذارید تا ایستگاه حس با چهره خودتان شود 🌸', 'No sets yet; add your sheets so the feelings station wears your own faces 🌸')
      }),
      ...['Kimia', 'Ramin'].map(owner => {
        const own = sheets.filter(sheet => sheet.owner === owner);
        if (!own.length) return null;
        return Dom.element("section", {
          className: "sheet-group sheet-group-" + owner.toLowerCase(),
          "aria-label": tr('ست‌های ', 'Sets of ') + nameOf(owner),
          children: [
            Dom.element("h5", { children: (owner === 'Kimia' ? '💗 ' : '💙 ') + tr('ست‌های ', 'Sets of ') + nameOf(owner) }),
            ...own.map(sheetCard)
          ]
        }, owner);
      })
    ]
  });
}

Object.assign(exports, { default: StickerAlbum })
})
