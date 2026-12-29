// Quiz comparison and wheel spin.
export const PRESET_QUESTIONS = ['بهترین روز مشترکمان کدام بود؟', 'اگر فردا آزاد بودیم کجا می‌رفتیم؟', 'غذای مورد علاقه‌ی من چیست؟', 'کدام آهنگ ما را یاد هم می‌اندازد؟']

export function compare(record) {
  const a = (record.answerA || '').trim(), b = (record.answerB || '').trim()
  if (!a || !b) return 'waiting'
  return a.toLowerCase() === b.toLowerCase() ? 'match' : 'different'
}

export function spin(items, random = Math.random) {
  return items.length ? items[Math.floor(random() * items.length)] : null
}
