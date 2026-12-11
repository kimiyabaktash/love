import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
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
