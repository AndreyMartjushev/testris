import React from 'react'
import { createRoot } from 'react-dom/client'
import App from './app/App'
import { initYandexSDK, ready, setLoadingProgress } from './platform/yandex/sdk'

createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
)

// Simple boot preloader: shows short progress and notifies Yandex SDK when ready
;(async () => {
  const overlay = document.createElement('div')
  overlay.style.position = 'fixed'
  overlay.style.inset = '0'
  overlay.style.display = 'flex'
  overlay.style.alignItems = 'center'
  overlay.style.justifyContent = 'center'
  overlay.style.background = 'rgba(7,11,20,0.85)'
  overlay.style.zIndex = '9999'

  const barWrap = document.createElement('div')
  barWrap.style.width = 'min(80%, 420px)'
  barWrap.style.height = '10px'
  barWrap.style.borderRadius = '999px'
  barWrap.style.background = 'rgba(255,255,255,0.12)'
  const bar = document.createElement('div')
  bar.style.height = '100%'
  bar.style.width = '0%'
  bar.style.borderRadius = '999px'
  bar.style.background = 'linear-gradient(90deg,#ffd9c7,#cfe1ff)'
  bar.style.transition = 'width 160ms ease'
  barWrap.appendChild(bar)
  overlay.appendChild(barWrap)
  document.body.appendChild(overlay)

  let pct = 0
  const tick = async () => {
    pct = Math.min(100, pct + 15)
    bar.style.width = pct + '%'
    try { await setLoadingProgress(pct) } catch {}
    if (pct < 100) {
      setTimeout(tick, 80)
    }
  }

  try { await initYandexSDK() } catch {}
  tick()

  // Ensure finish and hide overlay after short delay
  setTimeout(async () => {
    try { await setLoadingProgress(100) } catch {}
    try { await ready() } catch {}
    overlay.remove()
  }, 900)
})()
