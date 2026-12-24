Kimia.define("tabs/memories/album-covers", (exports, get, session) => {
"use strict";

exports.albumCoverOf = exports.DEFAULT_ALBUM_COVER = exports.ALBUM_COVERS = void 0;
exports.loadAlbumCover = loadAlbumCover;
exports.loadAlbumCoverFront = loadAlbumCoverFront;
// Kimiya's album sets: 8 full scenes + 7 oval watercolor frames (the
// framed-aurora oval was removed at her request in 1.1.0.131; an album
// still on it falls back to the first set via albumCoverOf below), plus
// her 12 three-part sets (1.1.0.82) whose oval panel, photo frame and
// full-scene panel are three separate panels of one design. Since
// 1.1.0.129 the full scene is the cover and the oval panel the ending
// (Kimiya's swap); one set choice sets cover, ending and frame together.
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
}, {
  id: 'set-pomegranate',
  fa: 'انار پاییزی',
  en: 'Autumn pomegranate'
}, {
  id: 'set-blossom',
  fa: 'شکوفه بهاری',
  en: 'Spring blossom'
}, {
  id: 'set-mountain-road',
  fa: 'جاده کوهستان',
  en: 'Mountain road'
}, {
  id: 'set-birds-roses',
  fa: 'پرنده و رز',
  en: 'Birds and roses'
}, {
  id: 'set-qanun-rose',
  fa: 'قانون و رز',
  en: 'Qanun and rose'
}, {
  id: 'set-tea-window',
  fa: 'پنجره و چای',
  en: 'Tea window'
}, {
  id: 'set-persian-garden',
  fa: 'باغ ایرانی',
  en: 'Persian garden'
}, {
  id: 'set-santur-rose',
  fa: 'سنتور و رز',
  en: 'Santur and rose'
}, {
  id: 'set-tombak-rose',
  fa: 'تمبک و رز',
  en: 'Tombak and rose'
}, {
  id: 'set-winter-village',
  fa: 'دهکده برفی',
  en: 'Winter village'
}, {
  id: 'set-garden-pond',
  fa: 'حوض باغ ایرانی',
  en: 'Persian garden pond'
}, {
  id: 'set-love-letters',
  fa: 'نامه‌های عاشقانه',
  en: 'Love letters'
}];
const DEFAULT_ALBUM_COVER = exports.DEFAULT_ALBUM_COVER = 'scene-aurora';
// 1.1.0.80 — Kimiya: only her 16 new sets remain; an album that still
// carries an old cover design moves to the first new set automatically.
const albumCoverOf = value => ALBUM_COVERS.some(c => c.id === value) ? value : DEFAULT_ALBUM_COVER;
exports.albumCoverOf = albumCoverOf;
// Covers ship as base64 text like the weather scenes (binary files
// cannot ride the snapshot publish path); decode each into its CSS
// variable, keeping the gradient fallback until it arrives. Three-part
// sets load their front, frame and back panels separately.
const loadingCovers = new Set();
function loadCoverArt(key) {
  if (loadingCovers.has(key)) return;
  loadingCovers.add(key);
  (async () => {
    try {
      const res = await fetch(`./core/public/assets/cover-${key}.webp.b64.txt`, { cache: 'force-cache' });
      if (!res.ok) throw Error('Cover art unavailable');
      const bin = atob((await res.text()).trim());
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      const url = URL.createObjectURL(new Blob([bytes], { type: 'image/webp' }));
      document.documentElement.style.setProperty(`--cover-${key}`, `url(${url})`);
    } catch {
      loadingCovers.delete(key);
    }
  })();
}
// Gallery tiles show the cover: for three-part sets that is the
// full-scene back panel since 1.1.0.129 (Kimiya swapped cover and
// ending); frame/front load when the set is actually chosen, so
// opening Memories stays light.
function loadAlbumCoverFront(id) {
  if (/^set-/.test(id)) loadCoverArt(`${id}-back`);
  else if (/^(?:scene|oval)-/.test(id)) loadCoverArt(id);
}
function loadAlbumCover(id) {
  if (/^set-/.test(id)) ['front', 'frame', 'back'].forEach(part => loadCoverArt(`${id}-${part}`));
  else if (/^(?:scene|oval)-/.test(id)) {
    loadCoverArt(id);
    // Scene and oval sets share the theme's frame panel (Kimiya's frame
    // sheet) around their photos.
    loadCoverArt(`scene-${id.replace(/^(?:scene|oval)-/, '')}-frame`);
  }
}

})
