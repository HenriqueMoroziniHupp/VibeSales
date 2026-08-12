<script setup lang="ts">
import { computed } from 'vue'
import { Pencil, Trash2 } from 'lucide-vue-next'
import type { Product } from '@/types'
import { useConversationsStore } from '@/stores/conversations'
import { computeStats } from '@/utils/stats'
import { formatBRL } from '@/utils/format'

const props = defineProps<{ product: Product }>()

const emit = defineEmits<{ edit: []; remove: [] }>()

const conversationsStore = useConversationsStore()

const stats = computed(() => computeStats(conversationsStore.forProduct(props.product.id)))
</script>

<template>
  <RouterLink :to="`/produtos/${product.id}`" class="card product-card">
    <div class="product-top">
      <div class="product-heading">
        <h3 class="product-name">{{ product.name }}</h3>
        <p v-if="product.tagline" class="product-tagline">{{ product.tagline }}</p>
      </div>
      <div class="product-actions" @click.prevent>
        <button type="button" class="btn btn-ghost btn-icon btn-sm" aria-label="Editar produto" @click="emit('edit')">
          <Pencil :size="14" />
        </button>
        <button type="button" class="btn btn-danger btn-icon btn-sm" aria-label="Excluir produto" @click="emit('remove')">
          <Trash2 :size="14" />
        </button>
      </div>
    </div>

    <div class="product-footer">
      <span v-if="product.price" class="badge price-badge">{{ product.price }}</span>
      <span class="product-stats">
        {{ stats.total }} {{ stats.total === 1 ? 'conversa' : 'conversas' }} ·
        {{ stats.won }} {{ stats.won === 1 ? 'venda' : 'vendas' }}
        <template v-if="stats.revenue > 0"> · {{ formatBRL(stats.revenue) }}</template>
      </span>
    </div>
  </RouterLink>
</template>

<style scoped>
.product-card {
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 18px;
  text-decoration: none;
  transition: border-color 0.15s, box-shadow 0.15s;
}

.product-card:hover {
  border-color: var(--border-strong);
  box-shadow: var(--shadow-md);
}

.product-top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 8px;
}

.product-name {
  font-size: 15px;
  font-weight: 650;
}

.product-tagline {
  margin-top: 3px;
  font-size: 13px;
  color: var(--ink-2);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.product-actions {
  display: flex;
  gap: 2px;
  opacity: 0;
  transition: opacity 0.15s;
}

.product-card:hover .product-actions {
  opacity: 1;
}

.product-footer {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-top: auto;
}

.price-badge {
  background: var(--green-soft);
  color: var(--green);
}

.product-stats {
  font-size: 12px;
  color: var(--ink-3);
}
</style>
