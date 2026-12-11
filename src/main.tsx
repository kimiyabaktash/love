import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './styles.css'
import './theme-ramin.css'
import './theme-shared.css'
import './calendar-overrides.css'
import './brand-overrides.css'
import './theme-system.css'
import './infinite-love-sections.css'
import './section-themes.css'
import './letters-postcard.css'
import './accessibility-overrides.css'
import './calendar-navigation-layout.css'
import './text-contrast.css'
import './letters-treasure.css'
import './hafez-card.css'
import './stickers.css'
import './icon-calendar.css'
import './letters-nav.css'
import './dreams-soft.css'
import './fun-wheel.css'
import './music-player.css'
import './bottom-nav.css'
import './calendar-header.css'
import './dual-time.css'
import './calendar-date-boxes.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js', { scope: './', updateViaCache: 'none' })
      .then((registration) => registration.update())
      .catch((error) => {
        console.error('Service worker registration failed:', error)
      })
  })
}
