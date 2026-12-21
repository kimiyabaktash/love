Kimia.define("components/SheetMetaForm", (exports, get, session) => {
"use strict";

// Owner / kind / outfit-name choices for one sticker sheet, shared by
// the settings add flow (1.1.0.55) and the album's ⋮ edit panel so
// the same three choices never drift apart.
function SheetMetaForm({ item, patch, tr, nameOf }) {
  const choiceRow = (value, options, onPick, label) => Dom.element("div", {
    className: "sheet-choice-row", role: "group", "aria-label": label,
    children: options.map(option => Dom.element("button", {
      type: "button", "aria-pressed": value === option.id,
      className: "sheet-choice" + (value === option.id ? " is-active" : ""),
      onClick: () => onPick(option.id),
      children: option.label
    }, option.id))
  });
  return Dom.element("div", {
    className: "sheet-meta-form",
    children: [
      choiceRow(item.owner, [
        { id: 'Kimia', label: nameOf('Kimia') },
        { id: 'Ramin', label: nameOf('Ramin') }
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
}

Object.assign(exports, { default: SheetMetaForm })
})
