import { AiError, isAbortError } from './errors'
import type { GenerateRequest } from './prompts'

const OPENROUTER_URL = 'https://openrouter.ai/api/v1/chat/completions'

export interface OpenRouterOptions {
  apiKey: string
  model: string
  signal?: AbortSignal
}

function friendlyHttpError(status: number, apiMessage: string | null): AiError {
  if (status === 401) return new AiError('Chave de API do OpenRouter inválida. Confira a chave nas Configurações.')
  if (status === 402) return new AiError('Sua conta do OpenRouter está sem créditos.')
  if (status === 404) return new AiError('Modelo não encontrado no OpenRouter. Confira o nome do modelo nas Configurações.')
  if (status === 429) return new AiError('Limite de requisições atingido no OpenRouter. Aguarde um pouco e tente novamente.')
  return new AiError(apiMessage ?? `Erro do OpenRouter (HTTP ${status}). Tente novamente.`)
}

export async function* streamOpenRouter(
  request: GenerateRequest,
  options: OpenRouterOptions,
): AsyncGenerator<string> {
  if (!options.apiKey.trim()) {
    throw new AiError('Configure sua chave de API do OpenRouter nas Configurações.')
  }
  if (!options.model.trim()) {
    throw new AiError('Configure o modelo do OpenRouter nas Configurações.')
  }

  const messages = [
    { role: 'system', content: request.system },
    ...request.history,
    { role: 'user', content: request.prompt },
  ]

  let response: Response
  try {
    response = await fetch(OPENROUTER_URL, {
      method: 'POST',
      signal: options.signal,
      headers: {
        Authorization: `Bearer ${options.apiKey.trim()}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'https://vibesales.app',
        'X-Title': 'VibeSales',
      },
      body: JSON.stringify({
        model: options.model.trim(),
        messages,
        stream: true,
      }),
    })
  } catch (error) {
    if (isAbortError(error)) throw error
    throw new AiError('Não foi possível conectar ao OpenRouter. Verifique sua conexão com a internet.')
  }

  if (!response.ok) {
    let apiMessage: string | null = null
    try {
      const body = (await response.json()) as { error?: { message?: string } }
      apiMessage = body.error?.message ?? null
    } catch {
      // corpo não-JSON — usa mensagem genérica
    }
    throw friendlyHttpError(response.status, apiMessage)
  }

  const reader = response.body?.getReader()
  if (!reader) throw new AiError('Resposta inválida do OpenRouter.')

  const decoder = new TextDecoder()
  let buffer = ''
  try {
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      buffer += decoder.decode(value, { stream: true })
      const lines = buffer.split('\n')
      buffer = lines.pop() ?? ''
      for (const line of lines) {
        const trimmed = line.trim()
        if (!trimmed.startsWith('data:')) continue
        const data = trimmed.slice(5).trim()
        if (data === '[DONE]') return
        try {
          const json = JSON.parse(data) as {
            choices?: { delta?: { content?: string } }[]
          }
          const delta = json.choices?.[0]?.delta?.content
          if (delta) yield delta
        } catch {
          // linha parcial/keep-alive — ignora
        }
      }
    }
  } finally {
    reader.releaseLock()
  }
}
