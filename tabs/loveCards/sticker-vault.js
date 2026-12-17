Kimia.define("tabs/loveCards/sticker-vault", (exports, get, session) => {
"use strict";
const { STICKERS } = get("tabs/loveCards/sticker-manifest")
const { isKimiaArtId, isBothArtId, isRaminArtId } = get("tabs/loveCards/sticker-card-art")
const { STICKER_MAX_EDGE, STICKER_QUALITY_LADDER, STICKER_TARGET_BYTES } = get("tabs/loveCards/sticker-photo")
const MAX_IMAGE_BYTES = 8 * 1024 * 1024;
const knownIds = new Set(STICKERS.map(s => s.id));
const CATEGORIES = new Set(['greeting', 'romantic', 'fun', 'support', 'date', 'music']);
const OWNERS = new Set(['Kimia', 'Ramin', 'both']);

/** Map an imported file name to a stable sticker id when possible. */
const RAMIN_FILE_IDS = {
  'ramin-01-thumbs-up': 'ramin-thumbs-up',
  'ramin-02-arms-crossed': 'ramin-arms-crossed',
  'ramin-03-thinking-yellow': 'ramin-thinking-yellow',
  'ramin-04-barbecue': 'ramin-barbecue',
  'ramin-05-video-call': 'ramin-video-call',
  'ramin-06-coffee-lake': 'ramin-coffee-lake',
  'ramin-07-hello-hearts': 'ramin-hello-hearts',
  'ramin-08-laughing': 'ramin-laughing',
  'ramin-09-thinking-red': 'ramin-thinking-red',
  'ramin-10-heart': 'ramin-heart',
  'ramin-11-laughing-2': 'ramin-laughing-2',
  'ramin-12-peace': 'ramin-peace'
};
function stickerIdFromFileName(name) {
  const stem = name.split('/').pop().replace(/\.[a-z0-9]+$/i, '').toLowerCase().replace(/[\s_]+/g, '-').replace(/-\(\d+\)$/, '').replace(/-+$/, '');
  if (RAMIN_FILE_IDS[stem]) return RAMIN_FILE_IDS[stem];
  if (isKimiaArtId(stem) || isRaminArtId(stem) || isBothArtId(stem)) return stem;
  if (knownIds.has(stem)) return stem;
  const unnumbered = stem.replace(/^(kimia|ramin|both)-\d+-/, '$1-');
  if (RAMIN_FILE_IDS[unnumbered]) return RAMIN_FILE_IDS[unnumbered];
  if (knownIds.has(unnumbered)) return unnumbered;
  const slug = stem.replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  return slug ? `custom-${slug}` : `custom-${crypto.randomUUID().slice(0, 8)}`;
}
async function stickerHash(blob) {
  const digest = await crypto.subtle.digest('SHA-256', await blob.arrayBuffer());
  return [...new Uint8Array(digest)].map(byte => byte.toString(16).padStart(2, '0')).join('');
}

/* --- Slimming: trim transparent margins, cap the long edge, WebP. --- */

/** Alpha bounding box (with a small padding) of a decoded image. */
function alphaCrop(bitmap) {
  const full = {
    x: 0,
    y: 0,
    width: bitmap.width,
    height: bitmap.height
  };
  try {
    const probeEdge = 512;
    const scale = Math.min(1, probeEdge / Math.max(bitmap.width, bitmap.height));
    const w = Math.max(1, Math.round(bitmap.width * scale));
    const h = Math.max(1, Math.round(bitmap.height * scale));
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d', {
      willReadFrequently: true
    });
    if (!ctx) return full;
    ctx.drawImage(bitmap, 0, 0, w, h);
    const data = ctx.getImageData(0, 0, w, h).data;
    let minX = w,
      minY = h,
      maxX = -1,
      maxY = -1;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (data[(y * w + x) * 4 + 3] > 8) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }
    if (maxX < 0) return full;
    // Fully opaque (e.g. a JPEG photo): nothing to trim.
    if (minX === 0 && minY === 0 && maxX === w - 1 && maxY === h - 1) return full;
    const pad = Math.max(2, Math.round(Math.max(w, h) * 0.02));
    minX = Math.max(0, minX - pad);
    minY = Math.max(0, minY - pad);
    maxX = Math.min(w - 1, maxX + pad);
    maxY = Math.min(h - 1, maxY + pad);
    const inv = 1 / scale;
    return {
      x: Math.floor(minX * inv),
      y: Math.floor(minY * inv),
      width: Math.min(bitmap.width, Math.ceil((maxX - minX + 1) * inv)),
      height: Math.min(bitmap.height, Math.ceil((maxY - minY + 1) * inv))
    };
  } catch {
    return full;
  }
}
function encodeCanvas(canvas, mime, quality) {
  return new Promise(resolve => canvas.toBlob(resolve, mime, quality));
}

/**
 * Slim one sticker image: trim transparent margins, at most 512px on
 * the long edge, WebP quality ladder targeting <=90KB. Animated GIFs
 * are kept untouched so their animation never breaks (small ones are
 * already light; a huge GIF stays as-is rather than becoming a still).
 * Throws on undecodable input so migration can leave a record intact.
 */
async function slimStickerImage(file) {
  if (!file.type.startsWith('image/')) throw new Error('not-image');
  if (file.size > MAX_IMAGE_BYTES) throw new Error('too-large');
  if (file.type === 'image/gif') return {
    blob: file,
    mime: file.type
  };
  const bitmap = await createImageBitmap(file);
  try {
    const crop = alphaCrop(bitmap);
    const trimmed = crop.width < bitmap.width || crop.height < bitmap.height;
    // Already slim and nothing to trim: keep the exact bytes.
    if (!trimmed && file.type === 'image/webp' && file.size <= STICKER_TARGET_BYTES && Math.max(bitmap.width, bitmap.height) <= STICKER_MAX_EDGE) {
      return {
        blob: file,
        mime: file.type
      };
    }
    let best = null;
    for (const edge of [STICKER_MAX_EDGE, 448, 384]) {
      const scale = Math.min(1, edge / Math.max(crop.width, crop.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(crop.width * scale));
      canvas.height = Math.max(1, Math.round(crop.height * scale));
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('canvas');
      ctx.drawImage(bitmap, crop.x, crop.y, crop.width, crop.height, 0, 0, canvas.width, canvas.height);
      for (const quality of STICKER_QUALITY_LADDER) {
        const blob = await encodeCanvas(canvas, 'image/webp', quality);
        if (!blob || blob.type !== 'image/webp') break;
        if (!best || blob.size < best.blob.size) best = {
          blob,
          mime: 'image/webp'
        };
        if (blob.size <= STICKER_TARGET_BYTES) return best;
        if (edge !== STICKER_MAX_EDGE && quality <= 0.58) break;
      }
      if (best && edge === 384) break;
      // No WebP encoder (older Safari): PNG at shrinking edges.
      if (!best) {
        const png = await encodeCanvas(canvas, 'image/png');
        if (png) {
          best = {
            blob: png,
            mime: 'image/png'
          };
          if (png.size <= STICKER_TARGET_BYTES) return best;
        }
      }
    }
    if (best && best.blob.size < file.size) return best;
    if (!trimmed && Math.max(bitmap.width, bitmap.height) <= STICKER_MAX_EDGE) {
      return {
        blob: file,
        mime: file.type
      };
    }
    return best !== null && best !== void 0 ? best : {
      blob: file,
      mime: file.type
    };
  } finally {
    bitmap.close();
  }
}
const images = new Map();
const pending = new Set();
async function getStickerImage(id) {
  if(images.has(id))return images.get(id)
  if(typeof indexedDB==='undefined')return undefined
  const item=await window.KimiaLocal.read('sticker:id:'+id)
  if(item)images.set(id,item)
  return item
}
async function markStickerUploadPending(hash) {
  pending.add(hash);
}
async function prepareSticker(file,owner,entry={}) {
  const id=entry.id||stickerIdFromFileName(file.name);
  if(!/^[A-Za-z0-9_-]{1,150}$/.test(id))throw Error('Invalid sticker id');
  if(!['image/webp','image/png','image/jpeg','image/gif'].includes(file.type))throw Error('Invalid image type');
  const {
    blob,
    mime
  } = await slimStickerImage(file);
  const hash = await stickerHash(blob);
  const existing=await getStickerImage(id);
  if(existing&&existing.hash!==hash&&!window.confirm('تصویر دیگری با این شناسه در کتابخانه وجود دارد. جایگزین شود؟'))return null;
  const text=(v,fallback)=>typeof v==='string'?v.slice(0,500):fallback;
  const own=OWNERS.has(entry.owner)?entry.owner:owner;
  const custom=!knownIds.has(id)&&!isKimiaArtId(id)&&!isRaminArtId(id)&&!isBothArtId(id)?{id,owner:own,category:CATEGORIES.has(entry.category)?entry.category:'romantic',emoji:text(entry.emoji,'💗'),labelFa:text(entry.labelFa,'تصویر من'),labelEn:text(entry.labelEn,'My image'),captionFa:text(entry.captionFa,''),captionEn:text(entry.captionEn,'')}:undefined;
  const item={id,owner:own,blob,mime,hash,size:blob.size,custom,...(custom||{})}
  await window.KimiaLocal.write('sticker:hash:'+hash,item)
  await window.KimiaLocal.write('sticker:id:'+id,item)
  images.set(id,item)
  return item
}
async function forgetSticker(id) {
  await window.KimiaLocal.remove('sticker:id:'+id)
  images.delete(id)
}

Object.assign(exports, { stickerIdFromFileName, stickerHash, slimStickerImage, getStickerImage, markStickerUploadPending, prepareSticker, forgetSticker })
})
