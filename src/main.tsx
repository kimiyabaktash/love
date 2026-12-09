import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './styles.css'
import './theme-ramin.css'
import './theme-shared.css'
import './calendar-overrides.css'
import './brand-overrides.css'
import './infinite-love-sections.css'
import './theme-system.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    // Resolve from the actual page URL so this works both at the domain root
    // and inside a GitHub Pages repository subfolder (for example /love/).
    const appBase = new URL('./', document.baseURI)
    const workerUrl = new URL('service-worker.js?v=1.0.117.0', appBase)
    navigator.serviceWorker.register(workerUrl, {
      updateViaCache: 'none',
    }).then((registration) => registration.update()).catch((error) => {
      console.error('Service worker registration failed:', error)
    })
  })
}
