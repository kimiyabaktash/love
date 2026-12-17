import { mountCards } from './cards.js'
import { HAFEZ_FALS, dailyHafezIndex } from './poems.js'
import { favoritesFor } from './contract.js'

function element(tag, text) {
  const node = document.createElement(tag)
  node.textContent = text
  return node
}

function showSaved(container, ids) {
  container.replaceChildren()
  if (!ids.length) container.append(element('p', 'هنوز فالی نشان نکرده‌اید.'))
  for (const id of ids) {
    const item = element('details', '')
    item.append(element('summary', HAFEZ_FALS[id].fa.split('\n')[0]),
      element('blockquote', HAFEZ_FALS[id].fa), element('p', HAFEZ_FALS[id].reflectionFa))
    container.append(item)
  }
}

export async function mount(root, data, signal) {
  const favorites = favoritesFor(data.favorites, HAFEZ_FALS.length)
  const [home, saved] = await Promise.all([data.readHome(), favorites.list()])
  if (signal.aborted) return
  const id = dailyHafezIndex(new Date())
  const poem = HAFEZ_FALS[id]
  root.className = 'home'
  const style = document.createElement('link')
  style.rel = 'stylesheet'
  style.href = new URL('./home.css', import.meta.url).href
  root.append(style, document.querySelector('#home-template').content.cloneNode(true))
  const find = selector => root.querySelector(selector)
  find('blockquote').textContent = poem.fa
  find('.reflection').textContent = poem.reflectionFa
  if (home.since) {
    const format = new Intl.DateTimeFormat('fa-IR', { dateStyle: 'long', timeZone: 'UTC' })
    find('.since').textContent = 'کنار هم از ' + format.format(new Date(home.since))
  }
  const button = find('button')
  const ids = new Set(saved)
  function refresh() {
    button.textContent = ids.has(id) ? '♥ حذف نشان امروز' : '♡ نشان کردن فال'
    find('.total').textContent = ids.size.toLocaleString('fa')
    showSaved(find('.saved'), ids)
  }
  refresh()
  mountCards(root, data, home.people, signal)
  button.addEventListener('click', async () => {
    const next = !ids.has(id)
    button.disabled = true
    const status = find('[role=status]')
    try {
      await favorites.set(id, next)
      if (signal.aborted) return
      if (next) ids.add(id)
      else ids.delete(id)
      refresh()
      status.textContent = next ? 'فال امروز نشان شد.' : 'نشان حذف شد.'
    } catch {
      status.textContent = 'تغییر ثبت نشد. دوباره تلاش کنید.'
    } finally {
      button.disabled = false
    }
  }, { signal })
}
