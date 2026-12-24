Kimia.define("tabs/memories/album-covers", (exports, get, session) => {
"use strict";

exports.albumEndingOf = exports.albumCoverOf = exports.DEFAULT_ALBUM_COVER = exports.ALBUM_ENDINGS = exports.ALBUM_COVERS = void 0;
exports.loadAlbumCover = loadAlbumCover;
exports.loadAlbumEnding = loadAlbumEnding;
// Watercolor album covers: shared artwork.css supplies relative WebP URLs.
// Browsers request the images only when used by a background-image.
const ALBUM_COVERS = exports.ALBUM_COVERS = [{
  id: 'shiraz-garden',
  fa: 'باغ شیراز',
  en: 'Shiraz garden'
}, {
  id: 'journey',
  fa: 'سفر',
  en: 'Journey'
}, {
  id: 'tea',
  fa: 'چای دونفره',
  en: 'Tea for two'
}, {
  id: 'starry-night',
  fa: 'شب پرستاره',
  en: 'Starry night'
}, {
  id: 'spring',
  fa: 'بهار',
  en: 'Spring'
}, {
  id: 'autumn',
  fa: 'پاییز',
  en: 'Autumn'
}, {
  id: 'winter',
  fa: 'زمستان',
  en: 'Winter'
}, {
  id: 'music',
  fa: 'موسیقی سنتی',
  en: 'Traditional music'
}, {
  id: 'santur',
  fa: 'سنتور',
  en: 'Santur'
}, {
  id: 'qanun',
  fa: 'قانون',
  en: 'Qanun'
}, {
  id: 'tombak',
  fa: 'تنبک',
  en: 'Tombak'
}, {
  id: 'music-trio',
  fa: 'سنتور و قانون و تنبک',
  en: 'Santur, qanun and tombak'
}, {
  id: 'book-shiraz',
  fa: 'جلد باغ شیراز',
  en: 'Shiraz garden book'
}, {
  id: 'book-golomorgh',
  fa: 'جلد گل‌ومرغ',
  en: 'Golomorgh book'
}, {
  id: 'book-tea',
  fa: 'جلد چای دونفره',
  en: 'Tea for two book'
}, {
  id: 'book-letter',
  fa: 'جلد نامه و گل',
  en: 'Letter and flower book'
}, {
  id: 'book-music',
  fa: 'جلد سنتور و قانون',
  en: 'Santur and qanun book'
}, {
  id: 'book-journey-moon',
  fa: 'جلد سفر و ماه',
  en: 'Journey and moon book'
}, {
  id: 'book-yalda',
  fa: 'جلد انار و یلدا',
  en: 'Pomegranate and Yalda book'
}, {
  id: 'book-snow-house',
  fa: 'جلد خانه‌ی برفی',
  en: 'Snowy house book'
}, {
  id: 'scene-aurora',
  fa: 'شفق قطبی',
  en: 'Aurora'
}, {
  id: 'scene-isfahan-bridge',
  fa: 'پل اصفهان',
  en: 'Isfahan bridge'
}, {
  id: 'scene-haft-seen',
  fa: 'سفره هفت‌سین',
  en: 'Haft-Seen'
}, {
  id: 'scene-book-candle',
  fa: 'کتاب و شمع',
  en: 'Book and candle'
}, {
  id: 'scene-birthday',
  fa: 'تولد',
  en: 'Birthday'
}, {
  id: 'scene-sea-boat',
  fa: 'قایق و دریا',
  en: 'Boat and sea'
}, {
  id: 'scene-cottage',
  fa: 'خانه‌ی باغ',
  en: 'Garden cottage'
}, {
  id: 'scene-vase-lantern',
  fa: 'گلدان و فانوس',
  en: 'Vase and lantern'
}, {
  id: 'oval-aurora',
  fa: 'شفق قطبی قاب‌دار',
  en: 'Framed aurora'
}, {
  id: 'oval-isfahan-bridge',
  fa: 'پل اصفهان قاب‌دار',
  en: 'Framed Isfahan bridge'
}, {
  id: 'oval-haft-seen',
  fa: 'هفت‌سین قاب‌دار',
  en: 'Framed Haft-Seen'
}, {
  id: 'oval-book-candle',
  fa: 'کتاب و شمع قاب‌دار',
  en: 'Framed book and candle'
}, {
  id: 'oval-birthday',
  fa: 'تولد قاب‌دار',
  en: 'Framed birthday'
}, {
  id: 'oval-sea-boat',
  fa: 'قایق قاب‌دار',
  en: 'Framed boat'
}, {
  id: 'oval-cottage',
  fa: 'خانه‌ی باغ قاب‌دار',
  en: 'Framed cottage'
}, {
  id: 'oval-vase-lantern',
  fa: 'گلدان قاب‌دار',
  en: 'Framed vase'
}];
const DEFAULT_ALBUM_COVER = exports.DEFAULT_ALBUM_COVER = 'shiraz-garden';
const albumCoverOf = value => value === 'setar' || value === 'tar' || value === 'music-all' ? 'music-trio' : ALBUM_COVERS.some(c => c.id === value) ? value : DEFAULT_ALBUM_COVER;
exports.albumCoverOf = albumCoverOf;
// Scene/oval covers ship as base64 text like the weather scenes (binary
// files cannot ride the snapshot publish path); decode each into its CSS
// variable, keeping the gradient fallback until it arrives.
const loadingCovers = new Set();
function loadAlbumCover(id) {
  if (!/^(?:scene|oval)-/.test(id) || loadingCovers.has(id)) return;
  loadingCovers.add(id);
  (async () => {
    try {
      const res = await fetch(`./core/public/assets/cover-${id}.webp.b64.txt`, { cache: 'force-cache' });
      if (!res.ok) throw Error('Cover art unavailable');
      const bin = atob((await res.text()).trim());
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      const url = URL.createObjectURL(new Blob([bytes], { type: 'image/webp' }));
      document.documentElement.style.setProperty(`--cover-${id}`, `url(${url})`);
    } catch {
      loadingCovers.delete(id);
    }
  })();
}
const ALBUM_ENDINGS = exports.ALBUM_ENDINGS = [{
  id: 'back-cover',
  fa: 'پشت جلد',
  en: 'Back cover'
}, {
  id: 'golomorgh',
  fa: 'گل‌ومرغ',
  en: 'Gol-o-morgh'
}, {
  id: 'sunset-tea',
  fa: 'غروب و چای دونفره',
  en: 'Sunset tea for two'
}];
const albumEndingOf = value => ALBUM_ENDINGS.some(e => e.id === value) ? value : 'back-cover';
exports.albumEndingOf = albumEndingOf;
function loadAlbumEnding(_id) {}

})
