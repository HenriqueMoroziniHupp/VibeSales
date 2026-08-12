import type { AppSettings } from '@/types'
import type { GenerateRequest } from './prompts'
import { streamChromeAi } from './chromeAi'
import { streamOpenRouter } from './openrouter'

export { AiError, isAbortError } from './errors'
export type { GenerateRequest, ChatTurn } from './prompts'

export interface GenerateOptions {
  signal?: AbortSignal
  onDownloadProgress?: (progress: number) => void
}

/** Gera texto em streaming usando o provedor configurado. */
export function generateStream(
  request: GenerateRequest,
  settings: AppSettings,
  options: GenerateOptions = {},
): AsyncGenerator<string> {
  if (settings.provider === 'chrome') {
    return streamChromeAi(request, {
      signal: options.signal,
      onDownloadProgress: options.onDownloadProgress,
    })
  }
  return streamOpenRouter(request, {
    apiKey: settings.openRouterApiKey,
    model: settings.openRouterModel,
    signal: options.signal,
  })
}

/** Faz uma geração mínima para validar a configuração do provedor. */
export async function testProvider(settings: AppSettings): Promise<void> {
  const request: GenerateRequest = {
    system: 'Você é um assistente de teste. Responda exatamente o que for pedido.',
    history: [],
    prompt: 'Responda apenas com a palavra: ok',
  }
  let received = false
  for await (const chunk of generateStream(request, settings)) {
    if (chunk.trim()) {
      received = true
      break
    }
  }
  if (!received) throw new Error('O provedor não retornou resposta.')
}
