Kimia.define("lib/sync-merge", (exports, get, session) => {
"use strict";
const { mergePresence } = get("lib/presence")

// Conflict-free merge of two copies of the shared state.
//
// Rules (nothing is ever dropped just because it is missing on one side):
// - Every record that exists on either phone is kept.
// - A record is removed only if it has an explicit delete mark (tombstone)
//   that is newer than its last edit. Tombstones are written only when the
//   user deletes something (see stampChanges).
// - When both phones have the same record, the more recently edited copy wins.
//   Without edit times (older data) this phone's copy is kept.

// silentMoments: removed feature (1.0.348.0) — never merge/resurrect old records.
const SKIP = new Set(['syncMeta', 'lastSyncedAt', 'quizResponses', 'silentMoments']);
const LEGACY_TOMBSTONES = {
  dreams: 'deletedDreamIds',
  memories: 'deletedMemoryIds',
  events: 'deletedEventIds',
  music: 'deletedMusicIds',
  albums: 'deletedAlbumIds'
};
function isKeyedArray(value) {
  return Array.isArray(value) && value.every(item => item !== null && typeof item === 'object' && typeof item.id === 'string');
}
const isStringArray = value => Array.isArray(value) && value.every(item => typeof item === 'string');
const recordSection = (a, b) => (Array.isArray(a) || Array.isArray(b)) && isKeyedArray(a !== null && a !== void 0 ? a : []) && isKeyedArray(b !== null && b !== void 0 ? b : []);
function mergeNested(a = {}, b = {}) {
  const out = {};
  for (const source of [a, b]) for (const [section, ids] of Object.entries(source !== null && source !== void 0 ? source : {})) {
    var _out$section;
    const target = out[section] = (_out$section = out[section]) !== null && _out$section !== void 0 ? _out$section : {};
    for (const [id, time] of Object.entries(ids !== null && ids !== void 0 ? ids : {})) if (typeof time === 'number' && !(target[id] >= time)) target[id] = time;
  }
  return out;
}
function mergeFlat(a = {}, b = {}) {
  const out = {
    ...a
  };
  for (const [key, time] of Object.entries(b !== null && b !== void 0 ? b : {})) if (typeof time === 'number' && !(out[key] >= time)) out[key] = time;
  return out;
}

// Keep this phone's order; slot records only the other phone has next to their neighbours there.
function mergeOrder(localIds, remoteIds) {
  const result = [...localIds];
  const present = new Set(result);
  let insertAt = 0;
  for (const id of remoteIds) {
    if (present.has(id)) {
      insertAt = result.indexOf(id) + 1;
      continue;
    }
    result.splice(insertAt, 0, id);
    present.add(id);
    insertAt++;
  }
  return result;
}
function mergeRecords(section, local, remote, lm, rm, deleted, legacy) {
  var _lm$modified$section, _lm$modified, _rm$modified$section, _rm$modified, _deleted$section;
  const lMap = new Map(local.map(item => [item.id, item]));
  const rMap = new Map(remote.map(item => [item.id, item]));
  const lMod = (_lm$modified$section = (_lm$modified = lm.modified) === null || _lm$modified === void 0 ? void 0 : _lm$modified[section]) !== null && _lm$modified$section !== void 0 ? _lm$modified$section : {};
  const rMod = (_rm$modified$section = (_rm$modified = rm.modified) === null || _rm$modified === void 0 ? void 0 : _rm$modified[section]) !== null && _rm$modified$section !== void 0 ? _rm$modified$section : {};
  const dead = (_deleted$section = deleted[section]) !== null && _deleted$section !== void 0 ? _deleted$section : {};
  const out = [];
  for (const id of mergeOrder(local.map(item => item.id), remote.map(item => item.id))) {
    const l = lMap.get(id),
      r = rMap.get(id);
    const lt = lMod[id],
      rt = rMod[id];
    const item = l && r && rt !== undefined && (lt === undefined || rt > lt) ? r : l !== null && l !== void 0 ? l : r;
    const editedAt = Math.max(lt !== null && lt !== void 0 ? lt : 0, rt !== null && rt !== void 0 ? rt : 0);
    if (!item) continue;
    // Old-style delete lists apply only to records never edited since this version.
    if (legacy.has(id) && editedAt === 0) continue;
    if (dead[id] !== undefined && dead[id] >= editedAt) continue;
    out.push(item);
  }
  return out;
}
function mergeQuiz(local = {}, remote = {}, remoteNewer) {
  const out = {};
  for (const source of remoteNewer ? [local, remote] : [remote, local]) {
    for (const [pack, questions] of Object.entries(source !== null && source !== void 0 ? source : {})) {
      var _out$pack;
      out[pack] = (_out$pack = out[pack]) !== null && _out$pack !== void 0 ? _out$pack : {};
      for (const [question, answers] of Object.entries(questions !== null && questions !== void 0 ? questions : {})) {
        var _out$pack$question;
        out[pack][question] = {
          ...((_out$pack$question = out[pack][question]) !== null && _out$pack$question !== void 0 ? _out$pack$question : {}),
          ...answers
        };
      }
    }
  }
  return out;
}
// 1.1.0.36 editable mood chip options: each partner owns their lists, so
// merge per person by updatedAt instead of whole-object last-writer-wins.
function mergeMoodOptions(local, remote) {
  if (!local || typeof local !== 'object') return remote;
  if (!remote || typeof remote !== 'object') return local;
  const out = { ...local };
  for (const who of ['Kimia', 'Ramin']) {
    const a = local[who], b = remote[who];
    if (b && (!a || String(b.updatedAt || '') > String(a.updatedAt || ''))) out[who] = b;
  }
  return out;
}
function mergeStates(local, remote) {
  var _local$syncMeta, _remote$syncMeta, _rm$fields$quizRespon, _rm$fields2, _lm$fields$quizRespon, _lm$fields2;
  if (!remote || typeof remote !== 'object') return local;
  const L = local;
  const R = remote;
  const lm = (_local$syncMeta = local.syncMeta) !== null && _local$syncMeta !== void 0 ? _local$syncMeta : {};
  const rm = (_remote$syncMeta = remote.syncMeta) !== null && _remote$syncMeta !== void 0 ? _remote$syncMeta : {};
  const meta = {
    modified: mergeNested(lm.modified, rm.modified),
    deleted: mergeNested(lm.deleted, rm.deleted),
    fields: mergeFlat(lm.fields, rm.fields)
  };
  const out = {};
  for (const key of new Set([...Object.keys(L), ...Object.keys(R)])) {
    if (SKIP.has(key)) continue;
    const a = L[key],
      b = R[key];
    if (recordSection(a, b)) {
      var _meta$deleted;
      const legacyKey = LEGACY_TOMBSTONES[key];
      const legacy = new Set(legacyKey ? [...(isStringArray(L[legacyKey]) ? L[legacyKey] : []), ...(isStringArray(R[legacyKey]) ? R[legacyKey] : [])] : []);
      out[key] = mergeRecords(key, a !== null && a !== void 0 ? a : [], b !== null && b !== void 0 ? b : [], lm, rm, (_meta$deleted = meta.deleted) !== null && _meta$deleted !== void 0 ? _meta$deleted : {}, legacy);
    } else if ((a === undefined || isStringArray(a)) && (b === undefined || isStringArray(b))) {
      out[key] = [...new Set([...(a !== null && a !== void 0 ? a : []), ...(b !== null && b !== void 0 ? b : [])])];
    } else {
      var _lm$fields$key, _lm$fields, _rm$fields$key, _rm$fields;
      const lt = (_lm$fields$key = (_lm$fields = lm.fields) === null || _lm$fields === void 0 ? void 0 : _lm$fields[key]) !== null && _lm$fields$key !== void 0 ? _lm$fields$key : 0,
        rt = (_rm$fields$key = (_rm$fields = rm.fields) === null || _rm$fields === void 0 ? void 0 : _rm$fields[key]) !== null && _rm$fields$key !== void 0 ? _rm$fields$key : 0;
      out[key] = b !== undefined && (a === undefined || rt > lt) ? b : a;
    }
  }
  if (local.moodOptions || remote.moodOptions) out.moodOptions = mergeMoodOptions(local.moodOptions, remote.moodOptions);
  const presence = mergePresence(local.presence, remote.presence);
  if (Object.keys(presence).length) out.presence = presence;
  if (local.quizResponses || remote.quizResponses) out.quizResponses = mergeQuiz(local.quizResponses, remote.quizResponses, ((_rm$fields$quizRespon = (_rm$fields2 = rm.fields) === null || _rm$fields2 === void 0 ? void 0 : _rm$fields2.quizResponses) !== null && _rm$fields$quizRespon !== void 0 ? _rm$fields$quizRespon : 0) > ((_lm$fields$quizRespon = (_lm$fields2 = lm.fields) === null || _lm$fields2 === void 0 ? void 0 : _lm$fields2.quizResponses) !== null && _lm$fields$quizRespon !== void 0 ? _lm$fields$quizRespon : 0));
  out.syncMeta = meta;
  return out;
}
const json = value => JSON.stringify(value);

// Record what the user changed on this phone: edit times for added/edited
// records and delete marks for removed ones. Call for every local edit.
function stampChanges(prev, next, now = Date.now()) {
  var _ref, _next$syncMeta, _base$modified, _base$deleted, _base$fields;
  if (prev === next) return next;
  const P = prev;
  const N = next;
  const base = (_ref = (_next$syncMeta = next.syncMeta) !== null && _next$syncMeta !== void 0 ? _next$syncMeta : prev.syncMeta) !== null && _ref !== void 0 ? _ref : {};
  const modified = {
    ...((_base$modified = base.modified) !== null && _base$modified !== void 0 ? _base$modified : {})
  };
  const deleted = {
    ...((_base$deleted = base.deleted) !== null && _base$deleted !== void 0 ? _base$deleted : {})
  };
  const fields = {
    ...((_base$fields = base.fields) !== null && _base$fields !== void 0 ? _base$fields : {})
  };
  let changed = false;
  for (const key of new Set([...Object.keys(P), ...Object.keys(N)])) {
    if (key === 'syncMeta' || key === 'lastSyncedAt' || key === 'presence') continue; // presence never stamps as a user edit
    const a = P[key],
      b = N[key];
    if (a === b) continue;
    if (recordSection(a, b)) {
      const before = new Map((a !== null && a !== void 0 ? a : []).map(item => [item.id, item]));
      const after = new Set((b !== null && b !== void 0 ? b : []).map(item => item.id));
      before.forEach((_, id) => {
        if (!after.has(id)) {
          var _deleted$key;
          deleted[key] = {
            ...((_deleted$key = deleted[key]) !== null && _deleted$key !== void 0 ? _deleted$key : {}),
            [id]: now
          };
          changed = true;
        }
      });
      for (const item of b !== null && b !== void 0 ? b : []) {
        const old = before.get(item.id);
        if (!old || old !== item && json(old) !== json(item)) {
          var _modified$key;
          modified[key] = {
            ...((_modified$key = modified[key]) !== null && _modified$key !== void 0 ? _modified$key : {}),
            [item.id]: now
          };
          changed = true;
        }
      }
    } else if (json(a) !== json(b)) {
      fields[key] = now;
      changed = true;
    }
  }
  return changed ? {
    ...next,
    syncMeta: {
      modified,
      deleted,
      fields
    }
  } : next;
}

// Restoring a backup adds its records back (even ones deleted since) and never removes anything.
function restoreBackup(current, backup, now = Date.now()) {
  const B = backup;
  const C = current;
  const modified = {};
  for (const [key, value] of Object.entries(B)) {
    if (SKIP.has(key) || !isKeyedArray(value)) continue;
    const have = new Set(isKeyedArray(C[key]) ? C[key].map(item => item.id) : []);
    for (const item of value) {
      var _modified$key2;
      if (!have.has(item.id)) modified[key] = {
        ...((_modified$key2 = modified[key]) !== null && _modified$key2 !== void 0 ? _modified$key2 : {}),
        [item.id]: now
      };
    }
  }
  const backupSide = {
    ...B,
    syncMeta: {
      modified
    }
  };
  const currentSide = {
    ...C
  };
  for (const [key, legacyKey] of Object.entries(LEGACY_TOMBSTONES)) {
    delete backupSide[legacyKey];
    const restored = modified[key];
    if (restored && isStringArray(currentSide[legacyKey])) currentSide[legacyKey] = currentSide[legacyKey].filter(id => !(id in restored));
  }
  return mergeStates(currentSide, backupSide);
}

Object.assign(exports, { isKeyedArray, mergeStates, stampChanges, restoreBackup })
})
