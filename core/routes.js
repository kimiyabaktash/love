// Stable section ids, display names, header art, and lazy loaders.
export const routes = [
  { id: 'home', title: 'خانه‌ی عشق', icon: '🏡', art: 'home-love-header.webp', load: () => import('../tabs/home/home.js') },
  { id: 'sky', title: 'آسمان عشق', icon: '🌙', art: 'header-sky.webp', load: () => import('../tabs/sky/sky.js') },
  { id: 'mood', title: 'حال دل ما', icon: '💗', art: 'header-mood.webp', load: () => import('../tabs/mood/mood.js') },
  { id: 'memories', title: 'خاطرات ما', icon: '📷', art: 'food-love-header.webp', load: () => import('../tabs/memories/memories.js') },
  { id: 'fun', title: 'بازی و سرگرمی', icon: '🎲', art: 'header-fun.webp', load: () => import('../tabs/fun/fun.js') },
  { id: 'dreams', title: 'رؤیاهای ما', icon: '✨', art: 'header-dreams.webp', load: () => import('../tabs/dreams/dreams.js') },
  { id: 'love', title: 'هدیه‌های عاشقانه', icon: '🎁', art: 'header-gifts.webp', load: () => import('../tabs/love/love.js') },
  { id: 'music', title: 'کتابخانه‌ی عشق', icon: '🎵', art: 'header-library.webp', load: () => import('../tabs/music/music.js') },
  { id: 'dates', title: 'تقویم ما', icon: '📅', art: 'header-calendar.webp', load: () => import('../tabs/dates/dates.js') },
  { id: 'money', title: 'حساب مشترک ما', icon: '👛', art: 'header-money.webp', load: () => import('../tabs/money/money.js') },
  { id: 'shared', title: 'نامه و دلنوشته', icon: '💌', art: 'header-letters.webp', load: () => import('../tabs/letters/letters.js') },
  { id: 'activity', title: 'تازه‌های ما', icon: '🔔', art: 'header-activity.webp', load: () => import('../tabs/activity/activity.js') },
  { id: 'settings', title: 'تنظیمات', icon: '⚙️', art: 'header-settings.webp', load: () => import('../tabs/settings/settings.js') }
]

export const routeById = id => routes.find(r => r.id === id) || routes[0]
