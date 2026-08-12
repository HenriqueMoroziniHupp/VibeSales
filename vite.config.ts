import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

function nativePwa() {
  return {
    name: 'native-pwa',
    apply: 'build',
    generateBundle(_: unknown, bundle: Record<string, { type: string; fileName: string }>) {
      const precache = Object.values(bundle)
        .filter((entry) => entry.type === 'chunk' || entry.fileName.endsWith('.css'))
        .map((entry) => entry.fileName)

      this.emitFile({
        type: 'asset',
        fileName: 'sw.js',
        source: `/* VibeSales offline shell — generated at build time */
const CACHE_NAME = 'vibesales-shell-v${Date.now()}'
const APP_SHELL = ${JSON.stringify(precache)}
const OFFLINE_URL = './offline.html'

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll([...APP_SHELL, './', OFFLINE_URL])))
  self.skipWaiting()
})

self.addEventListener('activate', (event) => {
  event.waitUntil(caches.keys().then((keys) => Promise.all(keys
    .filter((key) => key !== CACHE_NAME)
    .map((key) => caches.delete(key)))))
  self.clients.claim()
})

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return
  const requestUrl = new URL(event.request.url)
  if (requestUrl.origin !== self.location.origin) return

  if (event.request.mode === 'navigate') {
    event.respondWith(fetch(event.request)
      .then((response) => {
        const copy = response.clone()
        caches.open(CACHE_NAME).then((cache) => cache.put('./', copy))
        return response
      })
      .catch(() => caches.match('./').then((cached) => cached || caches.match(OFFLINE_URL))))
    return
  }

  event.respondWith(caches.match(event.request).then((cached) => {
    if (cached) return cached
    return fetch(event.request).then((response) => {
      if (!response || response.status !== 200 || response.type === 'opaque') return response
      const copy = response.clone()
      caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy))
      return response
    })
  }))
})`,
      })
    },
  }
}

export default defineConfig({
  plugins: [vue(), nativePwa()],
  // relative base so the built app also works when opened from any subpath
  base: './',
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
})
