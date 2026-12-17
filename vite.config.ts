import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// The entry names stay stable (assets/index.js / index.css) so a stale
// cached index.html never points at a deleted hashed file, but GitHub
// Pages serves them with Cache-Control: max-age=600. Versioning the URLs
// in the HTML makes every release a fresh HTTP/CDN cache key, so a fresh
// browser (or one whose service worker has not updated yet) cannot be
// handed the previous release's bundle from cache. The service worker
// strips the query and stores the shell under the canonical URL.
// Keep in sync with APP_VERSION in src/version.ts; verify-pwa.py fails
// the build if the HTML asset query and version.json disagree.
const appVersion = '1.0.338.0'

export default defineConfig({
  plugins: [
    // Dev server only: %BASE_URL% is already '/love/', so Vite would prefix it twice for the manifest link.
    { name: 'dev-manifest-base', apply: 'serve', transformIndexHtml: { order: 'post', handler: (html: string) => html.replace('/love/love/manifest.webmanifest', '/love/manifest.webmanifest') } },
    react(),
    {
      // The 1.2MB stylesheet must not block first paint (or the rescue
      // screen) if its fetch hangs through an old service worker.
      name: 'async-app-css',
      transformIndexHtml(html) {
        return html
          .replace(
            /<link rel="stylesheet" crossorigin href="([^"]+)">/,
            '<link rel="preload" as="style" crossorigin data-love-app-css href="$1" onload="this.onload=null;this.rel=\'stylesheet\';window.__loveCssReady=true;if(window.__loveMaybeReveal)window.__loveMaybeReveal()">',
          )
          .replace(
            /((?:src|href)="[^"]*assets\/index\.(?:js|css))"/g,
            `$1?v=${appVersion}"`,
          )
      },
    },
  ],
  base: '/love/',
  build: {
    // Stable entry names prevent a stale cached index.html (or a Pages
    // deployment caught mid-swap) from pointing at deleted hashed assets.
    // The service worker fetches these network-first with no-store.
    rollupOptions: {
      output: {
        entryFileNames: 'assets/index.js',
        chunkFileNames: 'assets/[name].js',
        assetFileNames: 'assets/[name][extname]',
      },
    },
  },
})
