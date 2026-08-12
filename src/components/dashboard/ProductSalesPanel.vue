<script setup lang="ts">
import { computed } from 'vue'
import { useProductsStore } from '@/stores/products'
import { useConversationsStore } from '@/stores/conversations'
import { computeStats } from '@/utils/stats'
import { formatBRL } from '@/utils/format'

const productsStore = useProductsStore()
const conversationsStore = useConversationsStore()

const rows = computed(() => {
  const list = productsStore.products.map((product) => ({
    product,
    stats: computeStats(conversationsStore.forProduct(product.id)),
  }))
  return list.sort((a, b) => b.stats.won - a.stats.won || b.stats.total - a.stats.total)
})

const maxWon = computed(() => Math.max(1, ...rows.value.map((r) => r.stats.won)))
</script>

<template>
  <section class="card panel">
    <header class="panel-header">
      <h2 class="panel-title">Vendas por produto</h2>
      <RouterLink to="/produtos" class="panel-link">Ver produtos →</RouterLink>
    </header>

    <p v-if="rows.length === 0" class="panel-empty">Nenhum produto cadastrado ainda.</p>

    <ul v-else class="rows">
      <li v-for="row in rows" :key="row.product.id" class="row">
        <RouterLink :to="`/produtos/${row.product.id}`" class="row-name">
          {{ row.product.name }}
        </RouterLink>
        <div class="row-bar-track">
          <div
            class="row-bar"
            :style="{ width: `${(row.stats.won / maxWon) * 100}%` }"
          />
        </div>
        <span class="row-numbers">
          <strong>{{ row.stats.won }}</strong> {{ row.stats.won === 1 ? 'venda' : 'vendas' }}
          <template v-if="row.stats.revenue > 0"> · {{ formatBRL(row.stats.revenue) }}</template>
        </span>
      </li>
    </ul>
  </section>
</template>

<style scoped>
.panel {
  padding: 18px 20px;
  overflow: auto;
}

.panel-header {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  margin-bottom: 14px;
}

.panel-title {
  font-size: 14.5px;
  font-weight: 700;
}

.panel-link {
  font-size: 12.5px;
  font-weight: 600;
  color: var(--ink-3);
  text-decoration: none;
}

.panel-link:hover {
  color: var(--ink);
}

.panel-empty {
  font-size: 13px;
  color: var(--ink-3);
}

.rows {
  display: flex;
  flex-direction: column;
  gap: 12px;
  list-style: none;
  padding: 0;
}

.row {
  display: grid;
  grid-template-columns: minmax(120px, 1fr) 2fr auto;
  align-items: center;
  gap: 12px;
}

.row-name {
  font-size: 13px;
  font-weight: 600;
  text-decoration: none;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.row-name:hover {
  text-decoration: underline;
}

.row-bar-track {
  height: 8px;
  border-radius: 999px;
  background: var(--surface-2);
  border: 1px solid var(--border);
  overflow: hidden;
}

.row-bar {
  height: 100%;
  border-radius: 999px;
  background: var(--green);
  transition: width 0.3s ease;
}

.row-numbers {
  font-size: 12.5px;
  color: var(--ink-2);
  white-space: nowrap;
}
</style>
