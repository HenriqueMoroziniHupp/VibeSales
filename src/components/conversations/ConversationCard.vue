<script setup lang="ts">
import { computed } from 'vue'
import type { Conversation } from '@/types'
import { useProductsStore } from '@/stores/products'
import { useSellersStore } from '@/stores/sellers'
import { timeAgo } from '@/utils/format'
import ChannelBadge from '@/components/ui/ChannelBadge.vue'
import StatusBadge from '@/components/ui/StatusBadge.vue'

const props = defineProps<{ conversation: Conversation }>()

const productsStore = useProductsStore()
const sellersStore = useSellersStore()

const product = computed(() => productsStore.byId(props.conversation.productId))
const seller = computed(() => sellersStore.byId(props.conversation.sellerId))

const clientLabel = computed(
  () => props.conversation.clientName.trim() || 'Cliente sem nome',
)

const lastMessage = computed(() => {
  const messages = props.conversation.messages
  return messages.length > 0 ? messages[messages.length - 1] : undefined
})

const preview = computed(() => {
  if (!lastMessage.value) return 'Sem mensagens ainda'
  const prefix = lastMessage.value.author === 'seller' ? 'Vendedor: ' : 'Cliente: '
  return prefix + lastMessage.value.content.replace(/\s+/g, ' ')
})
</script>

<template>
  <RouterLink :to="`/conversas/${conversation.id}`" class="card conv-card">
    <span v-if="seller" class="avatar" :style="{ background: seller.color }">{{ seller.emoji }}</span>
    <span v-else class="avatar avatar-missing">?</span>

    <div class="conv-body">
      <div class="conv-top">
        <span class="client-name">{{ clientLabel }}</span>
        <ChannelBadge :channel="conversation.channel" />
      </div>
      <p class="conv-meta">
        {{ product?.name ?? 'Produto excluído' }} · {{ seller?.name ?? 'Vendedor excluído' }}
      </p>
      <p class="conv-preview">{{ preview }}</p>
    </div>

    <div class="conv-side">
      <StatusBadge :status="conversation.status" />
      <span class="conv-time">{{ timeAgo(conversation.updatedAt) }}</span>
    </div>
  </RouterLink>
</template>

<style scoped>
.conv-card {
  display: flex;
  align-items: flex-start;
  gap: 13px;
  padding: 15px 17px;
  text-decoration: none;
  transition: border-color 0.15s, box-shadow 0.15s;
}

.conv-card:hover {
  border-color: var(--border-strong);
  box-shadow: var(--shadow-md);
}

.avatar {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 38px;
  height: 38px;
  flex-shrink: 0;
  border-radius: 11px;
  font-size: 18px;
}

.avatar-missing {
  background: var(--surface-2);
  color: var(--ink-3);
  font-weight: 600;
}

.conv-body {
  flex: 1;
  min-width: 0;
}

.conv-top {
  display: flex;
  align-items: center;
  gap: 8px;
}

.client-name {
  font-size: 14px;
  font-weight: 650;
}

.conv-meta {
  margin-top: 1px;
  font-size: 12px;
  color: var(--ink-3);
}

.conv-preview {
  margin-top: 5px;
  font-size: 13px;
  color: var(--ink-2);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.conv-side {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 6px;
  flex-shrink: 0;
}

.conv-time {
  font-size: 11.5px;
  color: var(--ink-3);
}
</style>
