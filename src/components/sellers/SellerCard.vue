<script setup lang="ts">
import { computed } from 'vue'
import { Pencil, Trash2 } from 'lucide-vue-next'
import type { Seller } from '@/types'
import { useConversationsStore } from '@/stores/conversations'
import { computeStats } from '@/utils/stats'
import { formatPercent } from '@/utils/format'

const props = defineProps<{ seller: Seller }>()

const emit = defineEmits<{ edit: []; remove: [] }>()

const conversationsStore = useConversationsStore()

const stats = computed(() => computeStats(conversationsStore.forSeller(props.seller.id)))
</script>

<template>
  <article class="card seller-card">
    <div class="seller-top">
      <span class="avatar" :style="{ background: seller.color }">{{ seller.emoji }}</span>
      <div class="seller-heading">
        <h3 class="seller-name">{{ seller.name }}</h3>
        <p class="seller-stats">
          {{ stats.total }} {{ stats.total === 1 ? 'conversa' : 'conversas' }} ·
          {{ stats.won }} {{ stats.won === 1 ? 'venda' : 'vendas' }}
          <template v-if="stats.winRate !== null"> · {{ formatPercent(stats.winRate) }} de conversão</template>
        </p>
      </div>
      <div class="seller-actions">
        <button type="button" class="btn btn-ghost btn-icon btn-sm" aria-label="Editar vendedor" @click="emit('edit')">
          <Pencil :size="14" />
        </button>
        <button type="button" class="btn btn-danger btn-icon btn-sm" aria-label="Excluir vendedor" @click="emit('remove')">
          <Trash2 :size="14" />
        </button>
      </div>
    </div>
    <p class="seller-persona">{{ seller.persona }}</p>
  </article>
</template>

<style scoped>
.seller-card {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 18px;
}

.seller-top {
  display: flex;
  align-items: center;
  gap: 12px;
}

.avatar {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  flex-shrink: 0;
  border-radius: 12px;
  font-size: 19px;
}

.seller-heading {
  min-width: 0;
  flex: 1;
}

.seller-name {
  font-size: 15px;
  font-weight: 650;
}

.seller-stats {
  font-size: 12px;
  color: var(--ink-3);
}

.seller-actions {
  display: flex;
  gap: 2px;
  opacity: 0;
  transition: opacity 0.15s;
}

.seller-card:hover .seller-actions {
  opacity: 1;
}

.seller-persona {
  font-size: 13px;
  line-height: 1.55;
  color: var(--ink-2);
  white-space: pre-line;
  display: -webkit-box;
  -webkit-line-clamp: 4;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>
