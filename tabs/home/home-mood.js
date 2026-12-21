Kimia.define("tabs/home/home-mood", (exports, get, session) => {
"use strict";
const { moodLabelsOf, localDateKey } = get("lib/state-normalize")
const { summarizeEntries } = get("tabs/mood/sky-model")
const { blankUnifiedFields, hasUnifiedFields, mergeUnifiedFields, unifiedFieldsFromCareLog, unifiedFieldsFromRecord } = get("tabs/mood/mood-unified")

// 1.1.0.37 — home «حال دل ما» card data (Kimiya models 1+2): today's two
// hearts for the home screen. Pure: records in, plain card data out.
// Privacy mirrors the mood tab exactly: Kimiya's energy/needs reach Ramin
// only through the shared record / careShare.log published under her
// shareMood consent; on her own phone her private care log is merged in.
const homeMoodCards = ({ records, profile, careShare, privateLog, todayKey }) => {
  const legacyOf = owner => {
    if (owner !== 'Kimia') return blankUnifiedFields();
    if (profile === 'Kimia') return privateLog && privateLog.date === todayKey ? unifiedFieldsFromCareLog(privateLog) : blankUnifiedFields();
    return careShare && careShare.shareMood && careShare.log && careShare.log.date === todayKey
      ? unifiedFieldsFromCareLog(careShare.log)
      : blankUnifiedFields();
  };
  // 1.1.0.49: several check-ins a day. Kimiya's private per-entry fields
  // (energy/needs kept off the shared record without shareMood) merge
  // back by entry id only on a phone allowed to see them.
  const privateEntriesOf = () => {
    const log = profile === 'Kimia' ? privateLog : (careShare && careShare.shareMood ? careShare.log : null);
    return log && log.date === todayKey && Array.isArray(log.entries) ? log.entries : [];
  };
  const entriesOf = owner => {
    const privates = owner === 'Kimia' ? new Map(privateEntriesOf().map(e => [e.id, e])) : new Map();
    return (records || [])
      .filter(m => m && m.owner === owner && localDateKey(new Date(m.createdAt)) === todayKey)
      .map(m => {
        const priv = privates.get(m.id);
        if (!priv) return { ...m, labels: moodLabelsOf(m) };
        const fields = unifiedFieldsFromCareLog(priv);
        return {
          ...m,
          labels: moodLabelsOf(m),
          energyLevel: m.energyLevel || fields.energyLevel,
          needs: (m.needs && m.needs.length) ? m.needs : fields.needs,
          wish: m.wish || fields.wish
        };
      })
      .sort((a, b) => String(a.createdAt).localeCompare(String(b.createdAt)));
  };
  const cardOf = owner => {
    const entries = entriesOf(owner);
    const summary = summarizeEntries(entries);
    const today = summary.latest;
    const legacy = legacyOf(owner);
    const fields = mergeUnifiedFields(today ? unifiedFieldsFromRecord(today) : blankUnifiedFields(), legacy);
    const labels = today ? moodLabelsOf(today) : [];
    const feelings = [...labels, ...fields.careFeelings.filter(f => !labels.includes(f))];
    return {
      owner,
      isToday: !!today || hasUnifiedFields(legacy),
      labels,
      feelings,
      entries,
      count: summary.count,
      latestAt: today ? today.createdAt : '',
      dominantLabels: summary.dominantLabels,
      avgEnergy: summary.avgEnergy || fields.energyLevel || 0,
      energyLevel: fields.energyLevel || 0,
      needs: [...fields.needs, fields.wish].filter(Boolean),
      dayNeeds: summary.needs.length ? summary.needs : [...fields.needs, fields.wish].filter(Boolean)
    };
  };
  return { Kimia: cardOf('Kimia'), Ramin: cardOf('Ramin') };
};

Object.assign(exports, { homeMoodCards })
})
