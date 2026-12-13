import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [
    react(),
    {
      // The 1.2MB stylesheet must not block first paint (or the rescue
      // screen) if its fetch hangs through an old service worker.
      name: 'async-app-css',
      transformIndexHtml(html) {
        return html.replace(
          /<link rel="stylesheet" crossorigin href="([^"]+)">/,
          '<link rel="preload" as="style" crossorigin data-love-app-css href="$1" onload="this.onload=null;this.rel=\'stylesheet\';window.__loveCssReady=true;if(window.__loveMaybeReveal)window.__loveMaybeReveal()">',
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
