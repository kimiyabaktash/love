Kimia.define("tabs/loveCards/sticker-card-art", (exports, get, session) => {
"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.DEFAULT_RAMIN_ART_PREFERENCE = exports.DEFAULT_KIMIA_ART_PREFERENCE = void 0;
exports.availableKimiaArtSets = availableKimiaArtSets;
exports.availableRaminArtSets = availableRaminArtSets;
exports.availableRaminArtStyles = availableRaminArtStyles;
exports.isBothArtId = isBothArtId;
exports.isKimiaArtId = isKimiaArtId;
exports.isPrivateStickerArtId = isPrivateStickerArtId;
exports.isRaminArtId = isRaminArtId;
exports.kimiaArtDescriptors = kimiaArtDescriptors;
exports.normalizeKimiaArtPreference = normalizeKimiaArtPreference;
exports.normalizeRaminArtPreference = normalizeRaminArtPreference;
exports.ownerToArtPerson = ownerToArtPerson;
exports.parseBothArtId = parseBothArtId;
exports.parseKimiaArtId = parseKimiaArtId;
exports.parseRaminArtId = parseRaminArtId;
exports.resolveBothArtId = resolveBothArtId;
exports.resolveKimiaArtId = resolveKimiaArtId;
exports.resolveRaminArtId = resolveRaminArtId;
exports.resolveStickerCardArtId = resolveStickerCardArtId;
exports.stickerCardArtPerson = stickerCardArtPerson;
exports.stickerCardMood = stickerCardMood;
/* Private cartoon artwork resolution for love cards.
 *
 * The images themselves are never bundled in this public repository.
 * This module only understands the stable ids of artwork that a phone
 * has imported into its private vault (for example
 * kimia-p3-03-hello-faithful) and chooses the matching mood for a card.
 * Emoji remains the fallback until that private artwork is imported. */

const DEFAULT_KIMIA_ART_PREFERENCE = exports.DEFAULT_KIMIA_ART_PREFERENCE = {
  set: 3,
  style: 'faithful'
};
const MOODS = new Set(['smile', 'hello', 'kiss', 'hug', 'heart', 'laugh', 'missing', 'sleepy', 'sulk']);

/* Set 1 was prepared before the faithful/chibi suffix became explicit:
 * 00 is the faithful smile, 01-05 are the chibi hello/smile/kiss/hug/heart,
 * 06-09 are the faithful laugh/missing/sulk/sleepy, and 10-16 complete
 * the remaining faithful/chibi pairs. Set 2 starts with a faithful smile
 * (00-cartoon) and a chibi smile (01-chibi); the rest carry their style. */
function inferredStyle(set, index, mood) {
  if (set === 1) {
    if (index === 0) return 'faithful';
    if (index >= 1 && index <= 5) return 'chibi';
    if (index >= 6 && index <= 9) return 'faithful';
  }
  if (set === 2 && index === 0) return 'faithful';
  if (set === 2 && index === 1) return 'chibi';
  return mood === 'sulk' ? 'faithful' : 'faithful';
}
function parseKimiaArtId(id) {
  const match = id.toLowerCase().match(/^kimia-p([1-9]\d*)-(\d{2})-(.+)$/);
  if (!match) return null;
  const set = Number(match[1]);
  const index = Number(match[2]);
  let rest = match[3];
  let style = null;
  if (rest.endsWith('-faithful')) {
    style = 'faithful';
    rest = rest.slice(0, -'-faithful'.length);
  }
  if (rest.endsWith('-chibi')) {
    style = 'chibi';
    rest = rest.slice(0, -'-chibi'.length);
  }
  const moodName = rest === 'cartoon' || rest === 'chibi' ? 'smile' : rest === 'heart-hands' ? 'heart' : rest;
  if (!MOODS.has(moodName)) return null;
  const mood = moodName;
  return {
    id,
    set,
    mood,
    style: style !== null && style !== void 0 ? style : inferredStyle(set, index, mood)
  };
}
function isKimiaArtId(id) {
  return parseKimiaArtId(id) !== null;
}

/** Artwork records are not standalone cards; they decorate existing cards. */
function isPrivateStickerArtId(id) {
  return isKimiaArtId(id) || /^ramin-p[1-9]\d*-\d{2}-/.test(id.toLowerCase()) || /^both-p[1-9]\d*-\d{2}-/.test(id.toLowerCase());
}
function kimiaArtDescriptors(ids) {
  const byId = new Map();
  for (const id of ids) {
    const descriptor = parseKimiaArtId(id);
    if (descriptor) byId.set(id, descriptor);
  }
  return [...byId.values()];
}
function availableKimiaArtSets(ids) {
  return [...new Set(kimiaArtDescriptors(ids).map(art => art.set))].sort((a, b) => a - b);
}
function normalizeKimiaArtPreference(value, availableSets = []) {
  var _availableSets$;
  const style = (value === null || value === void 0 ? void 0 : value.style) === 'chibi' ? 'chibi' : 'faithful';
  const requestedSet = Number(value === null || value === void 0 ? void 0 : value.set);
  if (Number.isInteger(requestedSet) && requestedSet > 0 && (!availableSets.length || availableSets.includes(requestedSet))) {
    return {
      set: requestedSet,
      style
    };
  }
  if (availableSets.includes(DEFAULT_KIMIA_ART_PREFERENCE.set)) {
    return {
      set: DEFAULT_KIMIA_ART_PREFERENCE.set,
      style
    };
  }
  return {
    set: (_availableSets$ = availableSets[0]) !== null && _availableSets$ !== void 0 ? _availableSets$ : DEFAULT_KIMIA_ART_PREFERENCE.set,
    style
  };
}
const CARD_MOODS = {
  'ramin-hello-hearts': 'hello',
  'kimia-salam': 'hello',
  'ramin-deltang': 'missing',
  'kimia-deltang': 'missing',
  'ramin-heart': 'heart',
  'kimia-heart': 'heart',
  'both-infinity': 'heart',
  'ramin-laughing': 'laugh',
  'kimia-khande': 'laugh',
  'ramin-thumbs-up': 'smile',
  'ramin-peace': 'hug',
  'kimia-support': 'hug',
  'both-proud': 'smile',
  'both-coffee': 'smile',
  'both-dinner': 'smile',
  'both-video-call': 'hello',
  'ramin-arms-crossed': 'sulk',
  'ramin-thinking': 'missing',
  'ramin-thinking-yellow': 'missing',
  'ramin-thinking-red': 'missing',
  'ramin-barbecue': 'smile',
  'ramin-video-call': 'hello',
  'ramin-coffee-lake': 'smile',
  'ramin-laughing-2': 'laugh',
  'both-video-date': 'hello',
  'both-film-together': 'smile',
  'both-sleep-call': 'sleepy',
  'both-online-game': 'laugh',
  'both-song-together': 'heart',
  'both-memories-share': 'smile',
  'both-virtual-kiss': 'kiss',
  'both-countdown-call': 'missing',
  'both-good-morning': 'hello',
  'both-good-night': 'sleepy',
  'both-voice-note': 'kiss',
  'both-poem-aloud': 'smile',
  'both-plan-trip': 'hello',
  'both-tea-sweets': 'smile',
  'ramin-santur': 'smile',
  'both-chaharmezrab-kimia': 'heart',
  'both-payvar-music': 'smile',
  'both-poetry-calligraphy': 'smile',
  'both-abgoosht': 'smile',
  'both-future-coop': 'heart',
  'both-kawasaki-dream': 'hello',
  'both-dance-video': 'laugh',
  'kimia-qanun': 'heart',
  'kimia-tombak': 'laugh',
  'both-qanun-santur': 'heart',
  'both-tombak-santur': 'laugh',
  'both-dance-traditional': 'laugh',
  'both-play-together': 'smile',
  'both-teach-rhythm': 'laugh'
};
function stickerCardMood(card) {
  if (card.mood && MOODS.has(card.mood)) return card.mood;
  const mapped = CARD_MOODS[card.id];
  if (mapped) return mapped;
  if (card.category === 'greeting') return 'hello';
  if (card.category === 'fun') return 'laugh';
  if (card.category === 'support') return 'hug';
  if (card.category === 'music') return 'laugh';
  if (card.category === 'date') return 'smile';
  return 'heart';
}

/* Pink cards depict Kimia and blue cards depict Ramin. A shared (both)
 * card follows the sender, so Kimia's own artwork appears on shared cards
 * she sends and Ramin's artwork appears on shared cards he sends. */
function stickerCardArtPerson(card, sender) {
  if (card.owner === 'Kimia') return 'Kimia';
  if (card.owner === 'Ramin') return 'Ramin';
  return sender;
}
const MOOD_FALLBACKS = {
  smile: ['smile', 'hello', 'heart'],
  hello: ['hello', 'smile', 'heart'],
  kiss: ['kiss', 'heart', 'smile'],
  hug: ['hug', 'heart', 'smile'],
  heart: ['heart', 'kiss', 'smile'],
  laugh: ['laugh', 'smile', 'hello'],
  missing: ['missing', 'heart', 'hug', 'smile'],
  sleepy: ['sleepy', 'smile', 'heart'],
  sulk: ['sulk', 'missing', 'smile']
};
function resolveKimiaArtId(mood, ids, preference = DEFAULT_KIMIA_ART_PREFERENCE) {
  const art = kimiaArtDescriptors(ids);
  if (!art.length) return null;
  const normalized = normalizeKimiaArtPreference(preference, availableKimiaArtSets(art.map(item => item.id)));
  const otherStyle = normalized.style === 'faithful' ? 'chibi' : 'faithful';
  const setOrder = [normalized.set, ...availableKimiaArtSets(art.map(item => item.id)).filter(set => set !== normalized.set)];
  for (const wantedMood of MOOD_FALLBACKS[mood]) {
    for (const set of setOrder) {
      const exact = art.find(item => item.set === set && item.mood === wantedMood && item.style === normalized.style);
      if (exact) return exact.id;
      const other = art.find(item => item.set === set && item.mood === wantedMood && item.style === otherStyle);
      if (other) return other.id;
    }
  }
  return null;
}
const RAMIN_MOOD_ART = {
  smile: ['ramin-hello-hearts', 'ramin-thumbs-up', 'ramin-heart'],
  hello: ['ramin-hello-hearts', 'ramin-video-call', 'ramin-thumbs-up'],
  kiss: ['ramin-heart', 'ramin-hello-hearts'],
  hug: ['ramin-peace', 'ramin-heart'],
  heart: ['ramin-heart', 'ramin-hello-hearts'],
  laugh: ['ramin-laughing', 'ramin-laughing-2', 'ramin-hello-hearts'],
  missing: ['ramin-heart', 'ramin-thinking', 'ramin-thinking-red', 'ramin-thinking-yellow'],
  sleepy: ['ramin-peace', 'ramin-heart'],
  sulk: ['ramin-arms-crossed', 'ramin-heart']
};
function resolveStickerCardArtId(card, sender, ids, preference = DEFAULT_KIMIA_ART_PREFERENCE, raminPreference = DEFAULT_RAMIN_ART_PREFERENCE) {
  const available = new Set(ids);
  const person = stickerCardArtPerson(card, sender);
  const mood = stickerCardMood(card);
  // Shared cards prefer future couple artwork when it exists; until
  // Kimia and Ramin create it, they fall through to the sender's art.
  if (card.owner === 'both') {
    const coupleArt = resolveBothArtId(mood, available);
    if (coupleArt) return coupleArt;
  }
  if (person === 'Kimia') {
    var _resolveKimiaArtId;
    return (_resolveKimiaArtId = resolveKimiaArtId(mood, available, preference)) !== null && _resolveKimiaArtId !== void 0 ? _resolveKimiaArtId : available.has(card.id) ? card.id : null;
  }
  if (available.has(card.id)) return card.id;
  return resolveRaminArtId(mood, available, raminPreference);
}
function ownerToArtPerson(owner, sender) {
  return stickerCardArtPerson({
    owner
  }, sender);
}

/* Ramin artwork sets: the prepared legacy pack is set 1 / faithful.
 * Future packs named ramin-p<set>-<nn>-<mood>-<style> get their own
 * set/style choice, mirroring Kimia's picker. */

const DEFAULT_RAMIN_ART_PREFERENCE = exports.DEFAULT_RAMIN_ART_PREFERENCE = {
  set: 1,
  style: 'faithful'
};
function parseRaminArtId(id) {
  const match = id.toLowerCase().match(/^ramin-p([1-9]\d*)-(\d{2})-(.+)$/);
  if (!match) return null;
  let rest = match[3];
  let style = 'faithful';
  if (rest.endsWith('-faithful')) rest = rest.slice(0, -'-faithful'.length);else if (rest.endsWith('-chibi')) {
    style = 'chibi';
    rest = rest.slice(0, -'-chibi'.length);
  }
  const moodName = rest === 'heart-hands' ? 'heart' : rest;
  if (!MOODS.has(moodName)) return null;
  return {
    id,
    set: Number(match[1]),
    mood: moodName,
    style
  };
}
function isRaminArtId(id) {
  return parseRaminArtId(id) !== null;
}
function availableRaminArtSets(ids) {
  const sets = new Set();
  for (const id of ids) {
    const parsed = parseRaminArtId(id);
    if (parsed) sets.add(parsed.set);else if (id.startsWith('ramin-')) sets.add(1);
  }
  return [...sets].sort((a, b) => a - b);
}
function availableRaminArtStyles(ids) {
  const styles = new Set();
  for (const id of ids) {
    const parsed = parseRaminArtId(id);
    if (parsed) styles.add(parsed.style);else if (id.startsWith('ramin-')) styles.add('faithful');
  }
  return [...styles];
}
function normalizeRaminArtPreference(value, availableSets = []) {
  var _availableSets$2;
  const style = (value === null || value === void 0 ? void 0 : value.style) === 'chibi' ? 'chibi' : 'faithful';
  const requestedSet = Number(value === null || value === void 0 ? void 0 : value.set);
  if (Number.isInteger(requestedSet) && requestedSet > 0 && (!availableSets.length || availableSets.includes(requestedSet))) {
    return {
      set: requestedSet,
      style
    };
  }
  return {
    set: (_availableSets$2 = availableSets[0]) !== null && _availableSets$2 !== void 0 ? _availableSets$2 : DEFAULT_RAMIN_ART_PREFERENCE.set,
    style
  };
}
function resolveRaminArtId(mood, ids, preference = DEFAULT_RAMIN_ART_PREFERENCE) {
  const available = new Set(ids);
  const parsed = [...available].map(parseRaminArtId).filter(item => Boolean(item));
  if (parsed.length) {
    const sets = availableRaminArtSets(available);
    const normalized = normalizeRaminArtPreference(preference, sets);
    const otherStyle = normalized.style === 'faithful' ? 'chibi' : 'faithful';
    const setOrder = [normalized.set, ...sets.filter(set => set !== normalized.set)];
    for (const wantedMood of MOOD_FALLBACKS[mood]) {
      for (const set of setOrder) {
        const exact = parsed.find(item => item.set === set && item.mood === wantedMood && item.style === normalized.style);
        if (exact) return exact.id;
        const other = parsed.find(item => item.set === set && item.mood === wantedMood && item.style === otherStyle);
        if (other) return other.id;
      }
    }
  }
  for (const candidate of RAMIN_MOOD_ART[mood]) {
    if (available.has(candidate)) return candidate;
  }
  return null;
}

/* Future couple artwork for shared cards (Kimia + Ramin together).
 * Kimia asked to create these later, so no such image exists yet and
 * none is generated now. The mapping is ready: a future private pack
 * named both-p<set>-<nn>-<mood>-<style> will automatically take over
 * shared cards; until then shared cards use the sender's artwork. */

function parseBothArtId(id) {
  const match = id.toLowerCase().match(/^both-p([1-9]\d*)-(\d{2})-(.+)$/);
  if (!match) return null;
  let rest = match[3];
  let style = 'faithful';
  if (rest.endsWith('-faithful')) rest = rest.slice(0, -'-faithful'.length);else if (rest.endsWith('-chibi')) {
    style = 'chibi';
    rest = rest.slice(0, -'-chibi'.length);
  }
  const moodName = rest === 'heart-hands' ? 'heart' : rest;
  if (!MOODS.has(moodName)) return null;
  return {
    id,
    set: Number(match[1]),
    mood: moodName,
    style
  };
}
function isBothArtId(id) {
  return parseBothArtId(id) !== null;
}
function resolveBothArtId(mood, ids) {
  const parsed = [...ids].map(parseBothArtId).filter(item => Boolean(item));
  for (const wantedMood of MOOD_FALLBACKS[mood]) {
    const exact = parsed.find(item => item.mood === wantedMood);
    if (exact) return exact.id;
  }
  return null;
}

})
