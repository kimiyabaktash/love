// Mood contract shared by the mood tab and the home summary. A check-in may hold several feelings; its score is their average.
export const MOOD_OPTIONS = [
  ['in-love', 'عاشق و دلگرم', 5, '🥰'], ['happy', 'شاد و سبک', 5, '😊'], ['calm', 'آرام', 4, '😌'],
  ['grateful', 'قدردان', 4, '🙏'], ['tired', 'خسته', 2, '😴'], ['missing', 'دلتنگ', 2, '🥺'],
  ['anxious', 'نگران', 1, '😟'], ['sad', 'دل‌گرفته', 1, '😢']]

export const optionById = id => MOOD_OPTIONS.find(o => o[0] === id)

export function scoreOf(feelings) {
  const scores = (feelings || []).map(id => optionById(id)?.[2]).filter(Number.isFinite)
  return scores.length ? Math.round((scores.reduce((a, b) => a + b, 0) / scores.length) * 10) / 10 : null
}

export function latestBy(records, who) {
  return records.filter(r => r.author === who).sort((x, y) => y.createdAt.localeCompare(x.createdAt))[0] || null
}

export function weeklyAverage(records, now = new Date()) {
  const since = now.getTime() - 7 * 86400000
  const recent = records.filter(r => Date.parse(r.createdAt) >= since && Number.isFinite(r.score))
  return recent.length ? Math.round(recent.reduce((a, r) => a + r.score, 0) / recent.length * 10) / 10 : null
}
