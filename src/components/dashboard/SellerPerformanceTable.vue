<script setup lang="ts">
import { computed } from 'vue'
import type { Conversation } from '@/types'
import { useSellersStore } from '@/stores/sellers'
import { computeStats } from '@/utils/stats'
import { formatPercent } from '@/utils/format'

const props = defineProps<{
  /** Conversas consideradas (todas no dashboard, filtradas na página do produto) */
  conversations: Conversation[]
}>()

const sellersStore = useSellersStore()

const rows = computed(() =>
  sellersStore.sellers
    .map((seller) => ({
      seller,
      stats: computeStats(props.conversations.filter((c) => c.sellerId === seller.id)),
    }))
    .sort((a, b) => b.stats.won - a.stats.won || b.stats.total - a.stats.total),
)
</script>

<template>
  <section class="card panel">
    <header class="panel-header">
      <h2 class="panel-title">Desempenho dos vendedores</h2>
      <RouterLink to="/vendedores" class="panel-link">Ver vendedores →</RouterLink>
    </header>

    <p v-if="rows.length === 0" class="panel-empty">Nenhum vendedor cadastrado ainda.</p>

    <table v-else class="table">
      <thead>
        <tr>
          <th class="th-seller">Vendedor</th>
          <th>Conversas</th>
          <th>Vendas</th>
          <th>Perdidas</th>
          <th class="th-rate">Conversão</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="row in rows" :key="row.seller.id">
          <td class="td-seller">
            <span class="avatar" :style="{ background: row.seller.color }">{{ row.seller.emoji }}</span>
            {{ row.seller.name }}
          </td>
          <td>{{ row.stats.total }}</td>
          <td class="td-won">{{ row.stats.won }}</td>
          <td>{{ row.stats.lost }}</td>
          <td class="td-rate">
            <template v-if="row.stats.winRate !== null">
              <span class="rate-track"><span class="rate-bar" :style="{ width: formatPercent(row.stats.winRate) }" /></span>
              {{ formatPercent(row.stats.winRate) }}
            </template>
            <span v-else class="rate-none">—</span>
          </td>
        </tr>
      </tbody>
    </table>
  </section>
</template>

<style scoped>
.panel {
  padding: 18px 20px;
}

.panel-header {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  margin-bottom: 12px;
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

.table {
  width: 100%;
  border-collapse: collapse;
  font-size: 13px;
}

.table th {
  padding: 7px 10px;
  border-bottom: 1px solid var(--border);
  font-size: 11.5px;
  font-weight: 650;
  text-align: left;
  text-transform: uppercase;
  letter-spacing: 0.03em;
  color: var(--ink-3);
}

.table td {
  padding: 9px 10px;
  border-bottom: 1px solid var(--border);
  color: var(--ink-2);
}

.table tbody tr:last-child td {
  border-bottom: none;
}

.td-seller {
  display: flex;
  align-items: center;
  gap: 9px;
  font-weight: 600;
  color: var(--ink);
}

.avatar {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 26px;
  height: 26px;
  border-radius: 8px;
  font-size: 13px;
}

.td-won {
  font-weight: 650;
  color: var(--green);
}

.th-rate,
.td-rate {
  text-align: right;
}

.td-rate {
  white-space: nowrap;
}

.rate-track {
  display: inline-block;
  width: 56px;
  height: 6px;
  margin-right: 8px;
  border-radius: 999px;
  background: var(--surface-2);
  border: 1px solid var(--border);
  overflow: hidden;
  vertical-align: middle;
}

.rate-bar {
  display: block;
  height: 100%;
  border-radius: 999px;
  background: var(--green);
}

.rate-none {
  color: var(--ink-3);
}
</style>
