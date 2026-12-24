Kimia.define("tabs/memories/album-covers", (exports, get, session) => {
"use strict";

exports.albumCoverOf = exports.DEFAULT_ALBUM_COVER = exports.ALBUM_COVERS = void 0;
exports.loadAlbumCover = loadAlbumCover;
// Kimiya's 16 album sets: 8 full scenes + 8 oval watercolor frames.
// One set choice sets the front cover, the back/ending and the photo
// frame together.
const ALBUM_COVERS = exports.ALBUM_COVERS = [{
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
const DEFAULT_ALBUM_COVER = exports.DEFAULT_ALBUM_COVER = 'scene-aurora';
// 1.1.0.80 — Kimiya: only her 16 new sets remain; an album that still
// carries an old cover design moves to the first new set automatically.
const albumCoverOf = value => ALBUM_COVERS.some(c => c.id === value) ? value : DEFAULT_ALBUM_COVER;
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

})
