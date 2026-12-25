// Envelope designs a letter can pick, newest first. Each picture is the file
// core/public/assets/envelope-<id>.webp. Letters saved with a retired design
// fall back in letters.js.
Kimia.define("tabs/letters/envelope-models", (exports, get) => {
const { assetUrl } = get("lib/art")
const MODELS = [
  { id: 'model-40', fa: 'سرمه‌ای و طلایی', en: 'Navy and gold' },
  { id: 'model-41', fa: 'سبز و رز', en: 'Mint and roses' },
  { id: 'model-42', fa: 'یاسی و نقره‌ای', en: 'Lilac and silver' },
  { id: 'model-43', fa: 'یاسی با پاپیون', en: 'Lilac bow' },
  { id: 'model-44', fa: 'سبز با پاپیون', en: 'Mint bow' },
  { id: 'model-45', fa: 'صورتی و آهنگ', en: 'Pink melody' },
  { id: 'model-46', fa: 'آبی با پاپیون', en: 'Blue bow' },
  { id: 'model-47', fa: 'صورتی با پاپیون', en: 'Pink bow' },
  { id: 'model-48', fa: 'نارنجی و پرتقال', en: 'Orange blossom' },
  { id: 'model-49', fa: 'بنفش و رز', en: 'Purple roses' },
  { id: 'model-50', fa: 'فیروزه‌ای ایرانی', en: 'Persian turquoise' },
  { id: 'model-51', fa: 'کرمی و پروانه', en: 'Cream butterflies' },
  { id: 'model-52', fa: 'سرخابی و رز', en: 'Magenta roses' },
  { id: 'model-53', fa: 'کرمی کاشی‌کاری', en: 'Cream mosaic' },
  { id: 'model-54', fa: 'آبی ایرانی', en: 'Persian blue' },
  { id: 'model-55', fa: 'قرمز و رز', en: 'Red roses' },
  { id: 'model-56', fa: 'شکوفه گیلاس', en: 'Cherry blossom' },
  { id: 'model-57', fa: 'اسطوخودوس', en: 'Lavender' },
  { id: 'model-58', fa: 'کرمی و مروارید', en: 'Cream pearls' },
  { id: 'model-59', fa: 'صورتی قلب‌دار', en: 'Pink hearts' },
  { id: 'model-60', fa: 'بنفش و ماه', en: 'Purple moon' },
  { id: 'model-61', fa: 'شفق و ماه صورتی', en: 'Pink aurora moon' },
  { id: 'model-62', fa: 'سنتور و چای آبی', en: 'Blue santur tea' },
  { id: 'model-63', fa: 'صورتی مهر طلایی', en: 'Pink gold seal' },
  { id: 'model-25', fa: 'خانه برفی', en: 'Snowy cottage' },
  { id: 'model-26', fa: 'سفر و شفق', en: 'Journey aurora' },
  { id: 'model-27', fa: 'پاییز و خرمالو', en: 'Autumn persimmon' },
  { id: 'model-28', fa: 'سازهای ما', en: 'Our instruments' },
  { id: 'model-29', fa: 'یلدا و انار', en: 'Yalda pomegranate' },
  { id: 'model-30', fa: 'یاسی و کتاب', en: 'Lilac book' },
  { id: 'model-31', fa: 'باغ فیروزه‌ای', en: 'Turquoise garden' },
  { id: 'model-32', fa: 'چای و باقلوا', en: 'Tea and baklava' },
  { id: 'model-33', fa: 'قانون صورتی', en: 'Pink qanun' },
  { id: 'model-34', fa: 'سنتور آبی', en: 'Blue santur' },
  { id: 'model-35', fa: 'شفق و ماه', en: 'Aurora moon' },
  { id: 'model-36', fa: 'دف صورتی', en: 'Pink daf' },
  { id: 'model-37', fa: 'شکوفه و پروانه', en: 'Blossom butterfly' },
  { id: 'model-38', fa: 'پرنده‌های عاشق', en: 'Love birds' },
  { id: 'model-39', fa: 'دریا و قایق', en: 'Sea and boat' }
]
exports.ENVELOPE_MODELS = MODELS.map(model => ({ ...model, src: assetUrl('envelope-' + model.id) }))
exports.envelopeModelById = id => exports.ENVELOPE_MODELS.find(model => model.id === id)
})
