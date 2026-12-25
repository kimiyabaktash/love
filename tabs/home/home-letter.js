// The home card shows the latest letter as its own envelope (or its photo);
// tapping it opens the letter.
Kimia.define("tabs/home/home-letter", (exports, get, session) => {
const { assetUrl } = get("lib/art")
const HOME_ENVELOPE_ART = assetUrl('envelope-model-63')
function latestLetter(data, now = new Date()) {
  const letters = (data && data.letters) || [];
  const unlocked = letters.filter(item => {
    const unlock = item.unlockAt || (item.unlockDate ? item.unlockDate + 'T00:00:00' : null);
    return !unlock || new Date(unlock).getTime() <= now.getTime();
  });
  return unlocked.slice().sort((a, b) =>
    String(b.createdAt || b.date || '').localeCompare(String(a.createdAt || a.date || '')))[0] || null;
}
// Only the one envelope on the card is fetched, never the whole letters
// artwork, so the home page opens fast. A letter saved with a retired design
// (before model-25) shows the default envelope.
const envelopeArt = modelId =>
  /^model-(2[5-9]|[3-5]\d|6[0-3])$/.test(modelId || '') ? assetUrl('envelope-' + modelId) : HOME_ENVELOPE_ART
function HomeLetterCard(props) {
  const { data, tr, language, setSection, relativeActivityTime } = props;
  const letter = latestLetter(data);
  const artSrc = (letter && letter.photo) || envelopeArt(letter && letter.envelopeModel);
  const nameOf = owner => owner === 'Kimia'
    ? (globalThis.Couple?.woman ?? tr('زن', 'Woman'))
    : (globalThis.Couple?.man ?? tr('مرد', 'Man'));
  const open = () => {
    if (letter) session.setItem('jump', JSON.stringify({
      kind: 'letter', id: 'activity-letter-' + letter.id, openLetter: letter.id,
      mailbox: letter.author === 'Ramin' ? 'ramin' : 'kimia'
    }));
    setSection('shared');
  };
  return Dom.element("section", {
    className: "home-letter-card",
    "aria-label": tr('آخرین نامه ما', 'Our latest letter'),
    children: Dom.element("button", {
      type: "button",
      className: "home-letter-envelope",
      onClick: open,
      "aria-label": letter
        ? tr('باز کردن آخرین نامه: ', 'Open the latest letter: ') + letter.title
        : tr('نوشتن اولین نامه', 'Write the first letter'),
      children: [
        Dom.element("span", {
          className: "home-letter-head",
          children: letter ? [
            Dom.element("strong", { children: tr('آخرین نامه ما 🩷', 'Our latest letter 🩷') }),
            Dom.element("small", { children: nameOf(letter.author === 'Ramin' ? 'Ramin' : 'Kimia') + '، ' + relativeActivityTime(letter.createdAt || letter.date, language) })
          ] : [
            Dom.element("strong", { children: tr('آخرین نامه ما 🩷', 'Our latest letter 🩷') }),
            Dom.element("small", { children: tr('هنوز نامه‌ای میان ما نیست؛ اولین نامه را بنویس تا پاکتش اینجا بنشیند.', 'No letter between you yet; write the first and its envelope will sit here.') })
          ]
        }),
        Dom.element("img", {
          className: "home-letter-art", src: artSrc, alt: "",
          "aria-hidden": "true", loading: "lazy", decoding: "async", draggable: false
        })
      ]
    })
  });
}
exports.HOME_ENVELOPE_ART = HOME_ENVELOPE_ART;
exports.latestLetter = latestLetter;
exports.HomeLetterCard = HomeLetterCard;
})
