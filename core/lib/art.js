// Artwork files in core/public/assets/. The service worker keeps every file it
// has once seen, so artwork stays available offline.
Kimia.define("lib/art", exports => {
const assetUrl = name => './core/public/assets/' + name + '.webp'

const loading = new Map()

// Sets a CSS variable to an artwork file once the picture has really arrived;
// until then (or if it fails) the stylesheet's own fallback stays visible.
function loadArt(variable, name) {
  if (typeof document === 'undefined') return Promise.resolve(false)
  if (!loading.has(variable)) loading.set(variable, new Promise(resolve => {
    const image = new Image()
    image.onload = () => {
      const url = new URL(assetUrl(name), document.baseURI).href
      document.documentElement.style.setProperty(variable, 'url("' + url + '")')
      resolve(true)
    }
    image.onerror = () => {
      loading.delete(variable)
      resolve(false)
    }
    image.src = assetUrl(name)
  }))
  return loading.get(variable)
}

Object.assign(exports, { assetUrl, loadArt })
})
