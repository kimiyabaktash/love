// v1: read-only projections. Sync and back up original records in the owning
// features (sky, love, activity, mood, memories), never copies of these cards.
// Pairs follow readHome().people. Seven scores oldest first, null = no entry.
// Media service owns blob URLs and releases them on abort.
const text = x => typeof x === 'string' && x.trim().length > 0
const pair = check => items => Array.isArray(items) && items.length === 2 &&
  items.every(item => item === null || check(item))
const list = (limit, check) => items => Array.isArray(items) &&
  items.length <= limit && items.every(check)

const schema = {
  sky: pair(x => text(x.city) && text(x.zone) &&
    new Intl.DateTimeFormat('fa', { timeZone: x.zone }).resolvedOptions().timeZone),
  love: pair(x => text(x.symbol) && text(x.message)),
  activity: list(3, x => text(x.title) && Number.isInteger(x.person) && [0, 1].includes(x.person)),
  mood: pair(x => text(x.label) && Array.isArray(x.week) && x.week.length === 7 &&
    x.week.every(n => n === null || (Number.isInteger(n) && n >= 1 && n <= 5))),
  memories: list(4, x => text(x.title) && (x.url === null ||
    (text(x.url) && new URL(x.url).protocol === 'blob:')))
}

export async function readPreview(source, key, signal) {
  if (!Object.hasOwn(schema, key)) throw Error('Unknown preview')
  const value = await source.readPreview(key, signal)
  if (!schema[key](value)) throw Error('Invalid preview: ' + key)
  return value
}

export function sample(key) {
  const fixtures = {
    sky: [{ city: 'اصفهان', zone: 'Asia/Tehran' }, { city: 'رجاینا', zone: 'America/Regina' }],
    love: [{ symbol: '🌷', message: 'به یادت بودم' }, { symbol: '💌', message: 'دلم برات تنگ شده' }],
    activity: [{ person: 0, title: 'یک عکس به آلبوم اضافه کرد' },
      { person: 1, title: 'یک استیکر فرستاد' }],
    mood: [{ label: 'آرام', week: [3, 4, null, 3, 5, 4, 4] },
      { label: 'خوشحال', week: [4, 3, 4, 2, 4, 3, 5] }],
    memories: ['غروب', 'کوهستان', 'ساحل', 'شب پرستاره'].map(title => ({ title, url: null }))
  }
  return fixtures[key]
}
