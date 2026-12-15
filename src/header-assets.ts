// Header banners ship as base64 text (binary files cannot ride the
// snapshot publish path, which left them 404 on Pages). They load after
// boot, home first, so first paint stays light on slow networks.
const HEADERS = ["home-love-header", "food-love-header", "header-activity", "header-calendar", "header-dreams", "header-fun", "header-future", "header-gifts", "header-know", "header-letters", "header-library", "header-money", "header-mood", "header-peace", "header-settings", "header-shopping", "header-sky", "header-special", "header-trips", "season-autumn", "season-spring", "season-summer", "season-winter"]
async function loadOne(name: string) {
  try {
    const res = await fetch(`./assets/${name}.webp.b64.txt`, { cache: 'force-cache' })
    if (!res.ok) return
    const b64 = (await res.text()).trim()
    const bin = atob(b64)
    const bytes = new Uint8Array(bin.length)
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i)
    const url = URL.createObjectURL(new Blob([bytes], { type: 'image/webp' }))
    document.documentElement.style.setProperty(`--hdr-${name}`, `url(${url})`)
  } catch { /* gradient fallback stays */ }
}
export function loadHeaderArt() {
  // Home first, then the rest six at a time: sequential loading left
  // later sections on plain gradients for a long while on slow links.
  const [first, ...rest] = HEADERS
  void loadOne(first)
  let i = 0
  const worker = async () => { while (i < rest.length) await loadOne(rest[i++]) }
  for (let k = 0; k < 6; k++) void worker()
}
