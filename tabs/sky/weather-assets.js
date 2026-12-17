// Watercolor weather scenes ship as base64 text like the header banners
// (binary files cannot ride the snapshot publish path). Only the scene a
// card actually shows is fetched, after boot, so first paint stays light;
// until it arrives (or if it fails) the phase gradient fallback shows.
const loading = new Map();
export function loadWeatherArt(key) {
  if (loading.has(key)) return;
  loading.set(key, (async () => {
    try {
      const res = await fetch(`./assets/weather-${key}.webp.b64.txt`, {
        cache: 'force-cache'
      });
      if (!res.ok) return;
      const b64 = (await res.text()).trim();
      const bin = atob(b64);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      const url = URL.createObjectURL(new Blob([bytes], {
        type: 'image/webp'
      }));
      document.documentElement.style.setProperty(`--wx-${key}`, `url(${url})`);
    } catch {
      loading.delete(key);
      setTimeout(() => loadWeatherArt(key), 4000);
    }
  })());
}
