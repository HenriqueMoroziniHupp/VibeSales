import { readonly, shallowRef } from 'vue'
import type { GenerateRequest } from '@/services/ai'
import { AiError, generateStream, isAbortError } from '@/services/ai'
import { useSettingsStore } from '@/stores/settings'

/**
 * Estado de uma geração de IA em streaming (texto parcial, erro, progresso
 * de download do modelo do Chrome) com suporte a cancelamento.
 */
export function useAiGeneration() {
  const settingsStore = useSettingsStore()

  const isGenerating = shallowRef(false)
  const streamText = shallowRef('')
  const error = shallowRef<string | null>(null)
  const downloadProgress = shallowRef<number | null>(null)

  let controller: AbortController | null = null

  /**
   * Executa a geração e retorna o texto final.
   * Retorna o texto parcial se o usuário interromper, ou `null` se falhar/vazio.
   */
  async function run(request: GenerateRequest): Promise<string | null> {
    if (isGenerating.value) return null
    isGenerating.value = true
    streamText.value = ''
    error.value = null
    downloadProgress.value = null
    controller = new AbortController()

    try {
      const stream = generateStream(request, settingsStore.settings, {
        signal: controller.signal,
        onDownloadProgress(progress) {
          downloadProgress.value = progress >= 1 ? null : progress
        },
      })
      for await (const chunk of stream) {
        downloadProgress.value = null
        streamText.value += chunk
      }
      return streamText.value.trim() || null
    } catch (err) {
      if (isAbortError(err)) {
        // interrompido pelo usuário: aproveita o que já foi gerado
        return streamText.value.trim() || null
      }
      error.value = err instanceof AiError ? err.message : 'Erro inesperado ao gerar a mensagem.'
      return null
    } finally {
      isGenerating.value = false
      downloadProgress.value = null
      controller = null
    }
  }

  function stop(): void {
    controller?.abort()
  }

  function clearError(): void {
    error.value = null
  }

  return {
    isGenerating: readonly(isGenerating),
    streamText: readonly(streamText),
    error: readonly(error),
    downloadProgress: readonly(downloadProgress),
    run,
    stop,
    clearError,
  }
}
