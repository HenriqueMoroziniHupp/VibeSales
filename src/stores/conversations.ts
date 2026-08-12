import { computed, ref, watch } from 'vue'
import { defineStore } from 'pinia'
import type {
  Conversation,
  ConversationStatus,
  Message,
  MessageAuthor,
} from '@/types'
import { load, save } from '@/services/storage'
import { newId } from '@/utils/id'

export interface NewConversationData {
  productId: string
  sellerId: string
  channel: Conversation['channel']
  clientName: string
  clientContext: string
}

export const useConversationsStore = defineStore('conversations', () => {
  const conversations = ref<Conversation[]>(load('conversations', []))

  watch(conversations, (value) => save('conversations', value), { deep: true })

  const sorted = computed(() =>
    [...conversations.value].sort((a, b) => b.updatedAt - a.updatedAt),
  )

  function byId(id: string): Conversation | undefined {
    return conversations.value.find((c) => c.id === id)
  }

  function forProduct(productId: string): Conversation[] {
    return conversations.value.filter((c) => c.productId === productId)
  }

  function forSeller(sellerId: string): Conversation[] {
    return conversations.value.filter((c) => c.sellerId === sellerId)
  }

  function create(data: NewConversationData): Conversation {
    const now = Date.now()
    const conversation: Conversation = {
      ...data,
      id: newId(),
      status: 'active',
      saleValue: null,
      messages: [],
      createdAt: now,
      updatedAt: now,
    }
    conversations.value.unshift(conversation)
    return conversation
  }

  function remove(id: string): void {
    conversations.value = conversations.value.filter((c) => c.id !== id)
  }

  function setStatus(id: string, status: ConversationStatus, saleValue: number | null = null): void {
    const conv = byId(id)
    if (!conv) return
    conv.status = status
    conv.saleValue = status === 'won' ? saleValue : null
    conv.updatedAt = Date.now()
  }

  function addMessage(
    conversationId: string,
    author: MessageAuthor,
    content: string,
    aiGenerated = false,
  ): Message | undefined {
    const conv = byId(conversationId)
    if (!conv) return undefined
    const message: Message = {
      id: newId(),
      author,
      content,
      aiGenerated,
      createdAt: Date.now(),
    }
    conv.messages.push(message)
    conv.updatedAt = Date.now()
    return message
  }

  function updateMessage(conversationId: string, messageId: string, content: string): void {
    const conv = byId(conversationId)
    const message = conv?.messages.find((m) => m.id === messageId)
    if (conv && message) {
      message.content = content
      conv.updatedAt = Date.now()
    }
  }

  function removeMessage(conversationId: string, messageId: string): void {
    const conv = byId(conversationId)
    if (!conv) return
    conv.messages = conv.messages.filter((m) => m.id !== messageId)
    conv.updatedAt = Date.now()
  }

  return {
    conversations,
    sorted,
    byId,
    forProduct,
    forSeller,
    create,
    remove,
    setStatus,
    addMessage,
    updateMessage,
    removeMessage,
  }
})
