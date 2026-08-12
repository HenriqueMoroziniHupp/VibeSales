import { ref, watch } from 'vue'
import { defineStore } from 'pinia'
import type { AppSettings } from '@/types'
import { load, save } from '@/services/storage'
import { isChromeAiSupported } from '@/services/ai/chromeAi'

export const useSettingsStore = defineStore('settings', () => {
  const stored = load<AppSettings | null>('settings', null)

  const settings = ref<AppSettings>(
    stored ?? {
      provider: isChromeAiSupported() ? 'chrome' : 'openrouter',
      openRouterApiKey: '',
      openRouterModel: 'anthropic/claude-haiku-4.5',
    },
  )

  watch(settings, (value) => save('settings', value), { deep: true })

  return { settings }
})
