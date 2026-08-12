import type { Conversation } from '@/types'

export interface ConversationStats {
  total: number
  active: number
  won: number
  lost: number
  revenue: number
  /** Taxa de conversão sobre conversas encerradas (ganhas + perdidas) */
  winRate: number | null
}

export function computeStats(conversations: Conversation[]): ConversationStats {
  let active = 0
  let won = 0
  let lost = 0
  let revenue = 0
  for (const conv of conversations) {
    if (conv.status === 'active') active++
    else if (conv.status === 'won') {
      won++
      revenue += conv.saleValue ?? 0
    } else lost++
  }
  const closed = won + lost
  return {
    total: conversations.length,
    active,
    won,
    lost,
    revenue,
    winRate: closed > 0 ? won / closed : null,
  }
}
