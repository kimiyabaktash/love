// The eighteen letter sheets. A sheet's artwork is fetched only when the
// letters tab needs it.
Kimia.define("tabs/letters/sheet-models", (exports, get) => {
const { loadArt } = get("lib/art")
const SHEET_MODELS = [
  { id: 'art-rose-moon', fa: 'رز و ماه', en: 'Rose and moon' },
  { id: 'art-turquoise-birds', fa: 'فیروزه و پرنده', en: 'Turquoise birds' },
  { id: 'art-lilac-rose', fa: 'یاس و رز سرخابی', en: 'Lilac magenta rose' },
  { id: 'art-blue-santur', fa: 'سنتور و چای آبی', en: 'Blue santur tea' },
  { id: 'art-persian-garden', fa: 'باغ و حوض ایرانی', en: 'Persian garden pond' },
  { id: 'art-peach-tea', fa: 'هلویی و چای', en: 'Peach tea' },
  { id: 'art-lilac-book', fa: 'یاسی و کتاب', en: 'Lilac book' },
  { id: 'art-pomegranate', fa: 'انار و شمع', en: 'Pomegranate candle' },
  { id: 'art-winter-cottage', fa: 'کلبه برفی', en: 'Snowy cottage' },
  { id: 'art-aurora-flight', fa: 'شفق و پرواز', en: 'Aurora flight' },
  { id: 'art-sea-boat', fa: 'دریا و قایق', en: 'Sea and boat' },
  { id: 'art-cherry-butterfly', fa: 'شکوفه و پروانه', en: 'Cherry butterfly' },
  { id: 'art-autumn', fa: 'پاییز و خرمالو', en: 'Autumn persimmon' },
  { id: 'art-golomorgh', fa: 'گل و مرغ', en: 'Gol-o-morgh' },
  { id: 'art-pink-daf', fa: 'دف صورتی', en: 'Pink daf' },
  { id: 'art-mint-bow', fa: 'سبز و پاپیون', en: 'Mint bow' },
  { id: 'art-blue-lilac-bow', fa: 'آبی یاسی و پاپیون', en: 'Blue lilac bow' },
  { id: 'art-magenta-music', fa: 'سرخابی و آهنگ', en: 'Magenta music' }
];
function loadSheetArt(id) {
  if (SHEET_MODELS.some(x => x.id === id)) loadArt('--sheet-' + id, 'sheet-' + id.slice(4));
}
function sheetModelOf(id) {
  return SHEET_MODELS.some(x => x.id === id) ? id : SHEET_MODELS[0].id;
}
exports.SHEET_MODELS = SHEET_MODELS;
exports.loadSheetArt = loadSheetArt;
exports.loadAllSheetArt = () => SHEET_MODELS.forEach(m => loadSheetArt(m.id));
exports.sheetModelOf = sheetModelOf;
})
