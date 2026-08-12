import { computed, onMounted, shallowRef } from 'vue'

const installPrompt = shallowRef<BeforeInstallPromptEvent | null>(null)
const isOnline = shallowRef(navigator.onLine)
const hasUpdate = shallowRef(false)
const isStandalone = shallowRef(
  window.matchMedia('(display-mode: standalone)').matches
  || (navigator as Navigator & { standalone?: boolean }).standalone === true,
)
const isIos = /iPad|iPhone|iPod/.test(navigator.userAgent)

let initialized = false
let hadServiceWorkerController = Boolean(navigator.serviceWorker?.controller)

function initializePwa() {
  if (initialized) return
  initialized = true

  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault()
    installPrompt.value = event as BeforeInstallPromptEvent
  })
  window.addEventListener('appinstalled', () => {
    installPrompt.value = null
    isStandalone.value = true
  })
  window.addEventListener('online', () => { isOnline.value = true })
  window.addEventListener('offline', () => { isOnline.value = false })

  navigator.serviceWorker?.addEventListener('controllerchange', () => {
    if (hadServiceWorkerController) hasUpdate.value = true
    hadServiceWorkerController = true
  })
}

export function usePwa() {
  onMounted(initializePwa)

  async function install() {
    if (!installPrompt.value) return
    await installPrompt.value.prompt()
    const result = await installPrompt.value.userChoice
    if (result.outcome === 'accepted') installPrompt.value = null
  }

  function refresh() {
    window.location.reload()
  }

  return {
    canInstall: computed(() => installPrompt.value !== null && !isStandalone.value),
    needsIosInstallGuide: computed(() => isIos && !isStandalone.value),
    hasUpdate,
    isOnline,
    isStandalone,
    install,
    refresh,
  }
}
