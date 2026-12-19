// Keep link positions fixed to preserve the original cascade on every navigation.
const active = new Map()
export function loadStyles(section) {
  if (active.has(section)) return active.get(section)
  const links = document.querySelectorAll('link[data-tab="'+section+'"]')
  const task = Promise.all(Array.from(links, link => new Promise((resolve,reject) => {
    if (link.dataset.loaded) return resolve()
    link.dataset.retryable = '1'
    // Same reason as tab scripts: one failed stylesheet on a flaky
    // connection retries with backoff instead of blocking the section.
    const attempt = tries => {
      link.onload = () => { link.dataset.loaded = '1'; resolve() }
      link.onerror = () => {
        if (tries >= 5) { active.delete(section); link.removeAttribute('href'); reject(Error('Stylesheet unavailable')) }
        else setTimeout(() => attempt(tries+1), 500*2**tries)
      }
      link.href = link.dataset.href+(tries ? '?retry='+tries : '')
    }
    attempt(0)
  })))
  active.set(section,task)
  return task
}
