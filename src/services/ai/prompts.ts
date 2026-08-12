import type { Conversation, Product, Seller } from '@/types'
import { channelMeta } from '@/utils/channels'

export interface ChatTurn {
  role: 'user' | 'assistant'
  content: string
}

/** Requisição pronta para qualquer provedor de IA. */
export interface GenerateRequest {
  system: string
  /** Histórico da conversa (vendedor = assistant, cliente = user) */
  history: ChatTurn[]
  /** Última instrução/mensagem que dispara a geração */
  prompt: string
}

export function buildSystemPrompt(
  conversation: Conversation,
  product: Product,
  seller: Seller,
): string {
  const channel = channelMeta(conversation.channel).label
  const parts: string[] = []

  parts.push(
    `Você é ${seller.name}, uma pessoa real vendendo um produto digital em uma conversa de ${channel}. Ninguém pode perceber que você é uma IA.`,
  )

  parts.push(`## Sua persona\n${seller.persona.trim()}`)

  const productLines = [`Nome: ${product.name}`]
  if (product.tagline.trim()) productLines.push(`Resumo: ${product.tagline.trim()}`)
  if (product.context.trim()) productLines.push(product.context.trim())
  if (product.price.trim()) productLines.push(`Preço: ${product.price.trim()}`)
  if (product.url.trim()) productLines.push(`Link do produto: ${product.url.trim()}`)
  parts.push(`## Produto que você vende\n${productLines.join('\n')}`)

  const clientLines: string[] = []
  if (conversation.clientName.trim()) clientLines.push(`Nome/identificação: ${conversation.clientName.trim()}`)
  if (conversation.clientContext.trim()) clientLines.push(conversation.clientContext.trim())
  if (clientLines.length > 0) parts.push(`## Sobre o cliente\n${clientLines.join('\n')}`)

  parts.push(
    [
      '## Regras',
      `- Escreva como uma pessoa real no ${channel}: mensagem curta e natural, no tamanho típico desse canal.`,
      '- Responda sempre em português brasileiro, a menos que o cliente escreva em outro idioma.',
      '- Seu objetivo é avançar a venda: despertar interesse, responder dúvidas, contornar objeções e conduzir ao fechamento, sem ser insistente ou apelativo.',
      '- Nunca invente preços, prazos, números ou funcionalidades que não estejam na descrição do produto.',
      '- Não use formatação como markdown, listas ou títulos. Apenas o texto puro da mensagem.',
      '- Responda somente com a próxima mensagem do vendedor: sem aspas, sem explicações, sem assinatura.',
    ].join('\n'),
  )

  return parts.join('\n\n')
}

/** Converte o histórico em turnos user/assistant, mesclando mensagens consecutivas do mesmo autor. */
export function buildHistory(conversation: Conversation): ChatTurn[] {
  const turns: ChatTurn[] = []
  for (const message of conversation.messages) {
    const role = message.author === 'seller' ? 'assistant' : 'user'
    const last = turns[turns.length - 1]
    if (last && last.role === role) {
      last.content += `\n\n${message.content}`
    } else {
      turns.push({ role, content: message.content })
    }
  }
  return turns
}

/** Primeira mensagem de abordagem, gerada a partir do contexto do cliente. */
export function buildInitialMessageRequest(
  conversation: Conversation,
  product: Product,
  seller: Seller,
  guidance = '',
): GenerateRequest {
  const channel = channelMeta(conversation.channel).label
  let prompt =
    `Escreva a primeira mensagem de abordagem para esse cliente no ${channel}. ` +
    'Personalize com base no contexto do cliente, mostre que você conhece o negócio dele, desperte curiosidade e abra a conversa. ' +
    'Curta, natural e sem parecer propaganda.'
  if (guidance.trim()) prompt += `\n\nOrientação extra do usuário: ${guidance.trim()}`

  return {
    system: buildSystemPrompt(conversation, product, seller),
    history: [],
    prompt,
  }
}

/** Próxima resposta do vendedor com base no histórico completo. */
export function buildReplyRequest(
  conversation: Conversation,
  product: Product,
  seller: Seller,
  guidance = '',
): GenerateRequest {
  const history = buildHistory(conversation)
  const last = history[history.length - 1]

  let prompt: string
  if (last && last.role === 'user') {
    history.pop()
    prompt = last.content
  } else {
    // Cliente ainda não respondeu: gera um follow-up educado
    prompt =
      '[O cliente ainda não respondeu à última mensagem. Escreva um follow-up curto e leve para retomar a conversa, sem pressionar.]'
  }

  if (guidance.trim()) {
    prompt += `\n\n[Orientação interna do usuário para a sua resposta, não mencione isto: ${guidance.trim()}]`
  }

  return {
    system: buildSystemPrompt(conversation, product, seller),
    history,
    prompt,
  }
}
