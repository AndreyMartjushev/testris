// Lightweight Yandex Games SDK adapter with graceful fallback.
// Works in local dev without SDK present; becomes no-op.

type YG = any
declare global { interface Window { YaGames?: { init: () => Promise<YG> } } }

let ysdk: YG | null = null
let readyCalled = false

export async function initYandexSDK(): Promise<YG | null> {
  if (ysdk) return ysdk
  // Load SDK script only if not loaded already
  if (!('YaGames' in window)) {
    await loadScript('https://yandex.ru/games/sdk/v2')
  }
  if (!window.YaGames) return null
  ysdk = await window.YaGames.init()
  return ysdk
}

export async function setLoadingProgress(pct: number) {
  if (!ysdk) return
  try { ysdk.features?.LoadingAPI?.setProgress?.(Math.max(0, Math.min(100, pct))) } catch {}
}

export async function ready() {
  if (!ysdk || readyCalled) return
  try { ysdk.features?.LoadingAPI?.ready?.(); readyCalled = true } catch {}
}

export async function showFullscreenAd() {
  if (!ysdk) return
  try { await ysdk.adv?.showFullscreenAdv?.({}); } catch {}
}

export async function showRewardedAd(): Promise<boolean> {
  if (!ysdk) return false
  try {
    await ysdk.adv?.showRewardedVideo?.({});
    return true
  } catch { return false }
}

export async function saveState<T>(key: string, state: T) {
  if (!ysdk) return
  try { const storage = await ysdk.getStorage(); await storage.setItem(key, JSON.stringify(state)) } catch {}
}

export async function loadState<T>(key: string): Promise<T | null> {
  if (!ysdk) return null
  try { const storage = await ysdk.getStorage(); const raw = await storage.getItem(key); return raw ? JSON.parse(raw) as T : null } catch { return null }
}

function loadScript(src: string) {
  return new Promise<void>((resolve, reject) => {
    const s = document.createElement('script')
    s.src = src
    s.async = true
    s.onload = () => resolve()
    s.onerror = reject
    document.head.appendChild(s)
  })
}

