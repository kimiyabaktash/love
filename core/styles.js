// Keep link positions fixed to preserve the original cascade on every navigation.
const active = new Map()
export function loadStyles(section) {
  if (active.has(section)) return active.get(section)
  const links = document.querySelectorAll('link[data-tab="'+section+'"]')
  const task = Promise.all(Array.from(links, link => new Promise((resolve,reject) => {
    if (link.sheet) return resolve()
    link.onload = resolve
    link.onerror = () => { active.delete(section); link.removeAttribute('href'); reject(Error('Stylesheet unavailable')) }
    link.href = link.dataset.href
  })))
  active.set(section,task)
  return task
}
