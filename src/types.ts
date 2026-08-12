export type Channel =
  | 'whatsapp'
  | 'instagram'
  | 'facebook'
  | 'linkedin'
  | 'email'
  | 'telegram'
  | 'outro'

export interface Product {
  id: string
  name: string
  /** Resumo curto exibido nos cards */
  tagline: string
  /** Contexto detalhado usado pela IA (o "system prompt" do produto) */
  context: string
  price: string
  url: string
  createdAt: number
}

export interface Seller {
  id: string
  name: string
  emoji: string
  /** Cor pastel do avatar */
  color: string
  /** Persona: instruções de comportamento usadas pela IA */
  persona: string
  createdAt: number
}

export type ConversationStatus = 'active' | 'won' | 'lost'

export type MessageAuthor = 'seller' | 'client'

export interface Message {
  id: string
  author: MessageAuthor
  content: string
  aiGenerated: boolean
  createdAt: number
}

export interface Conversation {
  id: string
  productId: string
  sellerId: string
  channel: Channel
  clientName: string
  /** Contexto do cliente informado pelo usuário (ex.: "restaurante em frente à praia") */
  clientContext: string
  status: ConversationStatus
  /** Valor da venda em R$ quando status = won */
  saleValue: number | null
  messages: Message[]
  createdAt: number
  updatedAt: number
}

export type AiProvider = 'chrome' | 'openrouter'

export interface AppSettings {
  provider: AiProvider
  openRouterApiKey: string
  openRouterModel: string
}
