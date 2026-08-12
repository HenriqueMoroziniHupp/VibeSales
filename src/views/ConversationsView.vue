<script setup lang="ts">
import { computed, shallowRef } from 'vue'
import { useRouter } from 'vue-router'
import { MessagesSquare, Plus } from 'lucide-vue-next'
import type { ConversationStatus } from '@/types'
import type { NewConversationData } from '@/stores/conversations'
import { useConversationsStore } from '@/stores/conversations'
import { STATUSES } from '@/utils/channels'
import ConversationCard from '@/components/conversations/ConversationCard.vue'
import NewConversationModal from '@/components/conversations/NewConversationModal.vue'
import EmptyState from '@/components/ui/EmptyState.vue'

const router = useRouter()
const conversationsStore = useConversationsStore()

const modalOpen = shallowRef(false)
const filter = shallowRef<ConversationStatus | 'all'>('all')

const filters = [{ value: 'all' as const, label: 'Todas' }, ...STATUSES]

const filtered = computed(() =>
  filter.value === 'all'
    ? conversationsStore.sorted
    : conversationsStore.sorted.filter((c) => c.status === filter.value),
)

function createConversation(data: NewConversationData) {
  const conversation = conversationsStore.create(data)
  modalOpen.value = false
  router.push(`/conversas/${conversation.id}`)
}
</script>

<template>
  <div class="page">
    <header class="page-header">
      <div>
        <h1 class="page-title">Conversas</h1>
        <p class="page-subtitle">Gere mensagens com IA, copie e cole no canal do cliente.</p>
      </div>
      <button type="button" class="btn btn-primary" @click="modalOpen = true">
        <Plus :size="16" /> Nova conversa
      </button>
    </header>

    <div v-if="conversationsStore.conversations.length > 0" class="filter-row">
      <button
        v-for="option in filters"
        :key="option.value"
        type="button"
        class="filter-tab"
        :class="{ active: filter === option.value }"
        @click="filter = option.value"
      >
        {{ option.label }}
      </button>
    </div>

    <div v-if="filtered.length > 0" class="list">
      <ConversationCard
        v-for="conversation in filtered"
        :key="conversation.id"
        :conversation="conversation"
      />
    </div>

    <EmptyState
      v-else-if="conversationsStore.conversations.length > 0"
      title="Nada por aqui"
      description="Nenhuma conversa com esse status."
    />

    <EmptyState
      v-else
      title="Nenhuma conversa ainda"
      description="Crie uma conversa, descreva o cliente e deixe seu vendedor de IA escrever a abordagem perfeita."
    >
      <template #icon><MessagesSquare :size="20" /></template>
      <template #action>
        <button type="button" class="btn btn-primary" @click="modalOpen = true">
          <Plus :size="16" /> Iniciar primeira conversa
        </button>
      </template>
    </EmptyState>

    <NewConversationModal :open="modalOpen" @close="modalOpen = false" @create="createConversation" />
  </div>
</template>

<style scoped>
.filter-row {
  display: flex;
  gap: 4px;
  margin-bottom: 16px;
}

.filter-tab {
  padding: 6px 13px;
  border: none;
  border-radius: 999px;
  background: transparent;
  font-size: 13px;
  font-weight: 550;
  color: var(--ink-2);
  cursor: pointer;
  transition: background-color 0.12s, color 0.12s;
}

.filter-tab:hover {
  background: rgb(28 25 23 / 0.05);
}

.filter-tab.active {
  background: var(--primary);
  color: #fff;
}

.list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
</style>
