import { readPreview } from './previews.js'

function node(tag, value = '') {
  const item = document.createElement(tag)
  item.textContent = value
  return item
}

function sky(box, place, signal) {
  const clock = node('time')
  const formatter = new Intl.DateTimeFormat('fa-IR', {
    timeZone: place.zone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
  })
  const tick = () => {
    const now = new Date()
    clock.dateTime = now.toISOString()
    clock.textContent = formatter.format(now)
  }
  tick()
  const timer = setInterval(tick, 10000)
  signal.addEventListener('abort', () => clearInterval(timer), { once: true })
  box.append(node('span', place.city), clock)
}

function mood(box, entry) {
  const bars = node('div')
  bars.className = 'week'
  bars.setAttribute('role', 'img')
  const values = entry.week.map(n => n === null ? 'بدون ثبت' : n.toLocaleString('fa'))
  bars.setAttribute('aria-label', 'هفت روز تا امروز، از پنج: ' + values.join('، '))
  entry.week.forEach((value, i) => {
    const bar = node('i')
    bar.style.height = value === null ? '2px' : value * 20 + '%'
    bar.title = values[i]
    bars.append(bar)
  })
  box.append(node('span', entry.label), bars)
}

function love(box, sticker) {
  box.append(node('strong', sticker.symbol), node('span', sticker.message))
}

function album(box, photos) {
  for (const photo of photos) {
    const tile = node('figure')
    if (photo.url) {
      const image = node('img')
      image.alt = ''
      image.loading = 'lazy'
      image.onerror = () => image.replaceWith(node('span', 'تصویر باز نشد'))
      image.src = photo.url
      tile.append(image)
    } else {
      const art = node('div')
      art.className = 'sample-art'
      tile.append(art)
    }
    tile.append(node('figcaption', photo.title))
    box.append(tile)
  }
}

const paired = { sky, mood, love }

function fill(box, key, items, people, signal) {
  box.replaceChildren()
  if (!items.length) return box.append(node('p', 'هنوز چیزی ثبت نشده.'))
  if (key === 'memories') return album(box, items)
  if (key === 'activity') {
    for (const item of items) box.append(node('p', people[item.person] + ' ' + item.title))
    return
  }
  items.forEach((item, i) => {
    const person = node('div')
    person.append(node('b', people[i]))
    if (item) paired[key](person, item, signal)
    else person.append(node('span', 'هنوز ثبت نشده'))
    box.append(person)
  })
}

const titles = {
  sky: 'آسمان عشق', love: 'استیکرهای ما', activity: 'تازه‌های ما',
  mood: 'حال دل ما', memories: 'آلبوم خاطرات'
}

export function mountCards(root, data, people, signal) {
  for (const [key, title] of Object.entries(titles)) {
    const card = node('article')
    card.className = 'preview ' + key
    const link = node('a', title)
    link.href = '#' + key
    const heading = node('h2')
    heading.append(link)
    const body = node('div')
    body.className = 'entries'
    card.append(heading, body)
    if (key === 'mood') card.append(node('small', '۷ روز تا امروز · از راست به چپ · امتیاز از ۵'))
    root.append(card)

    async function load() {
      body.textContent = 'در حال دریافت…'
      try {
        const items = await readPreview(data, key, signal)
        if (!signal.aborted) fill(body, key, items, people, signal)
      } catch {
        if (signal.aborted) return
        const retry = node('button', 'تلاش دوباره')
        retry.onclick = load
        body.replaceChildren(node('p', 'این کارت باز نشد.'), retry)
      }
    }
    load()
  }
}
