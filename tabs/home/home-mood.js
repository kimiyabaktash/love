Kimia.define("tabs/home/home-mood", (exports, get, session) => {
"use strict";
const { moodLabelsOf, localDateKey } = get("lib/state-normalize")
const { blankUnifiedFields, hasUnifiedFields, mergeUnifiedFields, unifiedFieldsFromCareLog, unifiedFieldsFromRecord } = get("tabs/mood/mood-unified")

// 1.1.0.37 — home «حال دل ما» card data (Kimiya models 1+2): today's two
// hearts for the home screen. Pure: records in, plain card data out.
// Privacy mirrors the mood tab exactly: Kimiya's energy/needs reach Ramin
// only through the shared record / careShare.log published under her
// shareMood consent; on her own phone her private care log is merged in.
const homeMoodCards = ({ records, profile, careShare, privateLog, todayKey }) => {
  const todayOf = owner => (records || [])
    .filter(m => m && m.owner === owner && localDateKey(new Date(m.createdAt)) === todayKey)
    .sort((a, b) => String(b.updatedAt || b.createdAt).localeCompare(String(a.updatedAt || a.createdAt)))[0];
  const legacyOf = owner => {
    if (owner !== 'Kimia') return blankUnifiedFields();
    if (profile === 'Kimia') return privateLog && privateLog.date === todayKey ? unifiedFieldsFromCareLog(privateLog) : blankUnifiedFields();
    return careShare && careShare.shareMood && careShare.log && careShare.log.date === todayKey
      ? unifiedFieldsFromCareLog(careShare.log)
      : blankUnifiedFields();
  };
  const cardOf = owner => {
    const today = todayOf(owner);
    const legacy = legacyOf(owner);
    const fields = mergeUnifiedFields(today ? unifiedFieldsFromRecord(today) : blankUnifiedFields(), legacy);
    const labels = today ? moodLabelsOf(today) : [];
    const feelings = [...labels, ...fields.careFeelings.filter(f => !labels.includes(f))];
    return {
      owner,
      isToday: !!today || hasUnifiedFields(legacy),
      labels,
      feelings,
      energyLevel: fields.energyLevel || 0,
      needs: [...fields.needs, fields.wish].filter(Boolean)
    };
  };
  return { Kimia: cardOf('Kimia'), Ramin: cardOf('Ramin') };
};

Object.assign(exports, { homeMoodCards })
})
