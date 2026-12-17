// Preserve original section IDs independently of display names.
export const routes = new Map([
  ['home', 'خانه‌ی عشق'], ['sky', 'آسمان عشق'], ['mood', 'حال دل ما'],
  ['memories', 'خاطرات ما'], ['fun', 'بازی و سرگرمی'], ['dreams', 'رؤیاهای ما'],
  ['love', 'هدیه‌های عاشقانه'], ['music', 'کتابخانه‌ی عشق'], ['dates', 'تقویم ما'],
  ['money', 'حساب مشترک ما'], ['shared', 'نامه و دلنوشته'], ['settings', 'تنظیمات'],
  ['activity', 'تازه‌های ما']
])

const features = {mood:'mood', memories:'memories', fun:'fun', dreams:'dreams',
  love:'loveCards', music:'music', dates:'calendar', money:'money',
  shared:'letters', activity:'activity', settings:'settings'}
export const loaders = new Map([
  ...Object.entries(features).map(([route,name])=>[route,()=>Kimia.screen(name)]),
  ['home', () => import('../tabs/home/screen.js').then(m => ({default: m.HomeTab}))],
  ['sky', () => import('../tabs/sky/screen.js').then(m => ({default: m.SkyLove}))]
])
