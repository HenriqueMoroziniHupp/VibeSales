import { AiError, isAbortError } from './errors'
import type { GenerateRequest } from './prompts'

export type ChromeAiAvailability = 'available' | 'downloadable' | 'downloading' | 'unavailable'

interface LanguageModelSession {
  promptStreaming(input: string, options?: { signal?: AbortSignal }): AsyncIterable<string>
  destroy(): void
}

interface LanguageModelApi {
  availability?(): Promise<string>
  capabilities?(): Promise<{ available: string }>
  create(options?: Record<string, unknown>): Promise<LanguageModelSession>
}

/** Localiza a Prompt API do Chrome (formato atual `LanguageModel` ou legado `window.ai`). */
function getLanguageModel(): LanguageModelApi | null {
  const g = globalThis as Record<string, unknown>
  if (g.LanguageModel) return g.LanguageModel as LanguageModelApi
  const ai = g.ai as { languageModel?: LanguageModelApi } | undefined
  return ai?.languageModel ?? null
}

export function isChromeAiSupported(): boolean {
  return getLanguageModel() !== null
}

export async function chromeAiAvailability(): Promise<ChromeAiAvailability> {
  const lm = getLanguageModel()
  if (!lm) return 'unavailable'
  try {
    if (typeof lm.availability === 'function') {
      const value = await lm.availability()
      if (value === 'available' || value === 'readily') return 'available'
      if (value === 'downloadable' || value === 'after-download') return 'downloadable'
      if (value === 'downloading') return 'downloading'
      return 'unavailable'
    }
    if (typeof lm.capabilities === 'function') {
      const caps = await lm.capabilities()
      if (caps.available === 'readily') return 'available'
      if (caps.available === 'after-download') return 'downloadable'
      return 'unavailable'
    }
  } catch {
    return 'unavailable'
  }
  return 'unavailable'
}

export const CHROME_AI_UNAVAILABLE_MESSAGE =
  'A IA integrada (Gemini Nano) está disponível apenas no Google Chrome para desktop (versão 128+). ' +
  'Use o Chrome ou configure o OpenRouter nas Configurações.'

export interface ChromeAiOptions {
  signal?: AbortSignal
  /** Progresso do download do modelo (0 a 1) */
  onDownloadProgress?: (progress: number) => void
}

export async function* streamChromeAi(
  request: GenerateRequest,
  options: ChromeAiOptions = {},
): AsyncGenerator<string> {
  const lm = getLanguageModel()
  if (!lm) throw new AiError(CHROME_AI_UNAVAILABLE_MESSAGE)

  const initialPrompts = [
    { role: 'system', content: request.system },
    ...request.history.map((turn) => ({ role: turn.role, content: turn.content })),
  ]

  let session: LanguageModelSession
  try {
    session = await lm.create({
      initialPrompts,
      signal: options.signal,
      monitor(m: EventTarget) {
        m.addEventListener('downloadprogress', (event) => {
          const progress = (event as ProgressEvent).loaded
          options.onDownloadProgress?.(typeof progress === 'number' ? progress : 0)
        })
      },
    })
  } catch (error) {
    if (isAbortError(error)) throw error
    throw new AiError(
      'Não foi possível iniciar a IA do Chrome. Verifique se o Gemini Nano está habilitado em chrome://flags (Prompt API for Gemini Nano) ou use o OpenRouter.',
    )
  }

  try {
    const stream = session.promptStreaming(request.prompt, { signal: options.signal })
    // Versões antigas do Chrome emitem o texto acumulado; as novas emitem deltas. Normaliza para deltas.
    let accumulated = ''
    for await (const chunk of stream) {
      let delta: string
      if (accumulated.length > 0 && chunk.startsWith(accumulated)) {
        delta = chunk.slice(accumulated.length)
        accumulated = chunk
      } else {
        delta = chunk
        accumulated += chunk
      }
      if (delta) yield delta
    }
  } catch (error) {
    if (isAbortError(error)) throw error
    throw new AiError('A IA do Chrome falhou ao gerar a resposta. Tente novamente ou use o OpenRouter.')
  } finally {
    session.destroy()
  }
}
