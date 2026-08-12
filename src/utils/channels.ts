import type { Channel, ConversationStatus } from '@/types'

export interface ChannelMeta {
  value: Channel
  label: string
  /** Cor do texto do badge */
  color: string
  /** Cor de fundo do badge */
  bg: string
}

export const CHANNELS: ChannelMeta[] = [
  { value: 'whatsapp', label: 'WhatsApp', color: '#15803d', bg: '#f0fdf4' },
  { value: 'instagram', label: 'Instagram', color: '#be185d', bg: '#fdf2f8' },
  { value: 'facebook', label: 'Facebook', color: '#1d4ed8', bg: '#eff6ff' },
  { value: 'linkedin', label: 'LinkedIn', color: '#0e7490', bg: '#ecfeff' },
  { value: 'email', label: 'E-mail', color: '#a16207', bg: '#fefce8' },
  { value: 'telegram', label: 'Telegram', color: '#0369a1', bg: '#f0f9ff' },
  { value: 'outro', label: 'Outro', color: '#57534e', bg: '#f5f5f4' },
]

export function channelMeta(channel: Channel): ChannelMeta {
  return CHANNELS.find((c) => c.value === channel) ?? CHANNELS[CHANNELS.length - 1]!
}

export interface StatusMeta {
  value: ConversationStatus
  label: string
  color: string
  bg: string
  dot: string
}

export const STATUSES: StatusMeta[] = [
  { value: 'active', label: 'Em andamento', color: '#1d4ed8', bg: '#eff6ff', dot: '#3b82f6' },
  { value: 'won', label: 'Venda fechada', color: '#047857', bg: '#ecfdf5', dot: '#10b981' },
  { value: 'lost', label: 'Perdida', color: '#be123c', bg: '#fff1f2', dot: '#f43f5e' },
]

export function statusMeta(status: ConversationStatus): StatusMeta {
  return STATUSES.find((s) => s.value === status) ?? STATUSES[0]!
}
