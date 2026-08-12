<script setup lang="ts">
import { computed } from 'vue'
import { ArrowRight, Rocket } from 'lucide-vue-next'
import { useConversationsStore } from '@/stores/conversations'
import { useProductsStore } from '@/stores/products'
import { computeStats } from '@/utils/stats'
import { formatBRL, formatPercent } from '@/utils/format'
import StatCard from '@/components/dashboard/StatCard.vue'
import ProductSalesPanel from '@/components/dashboard/ProductSalesPanel.vue'
import SellerPerformanceTable from '@/components/dashboard/SellerPerformanceTable.vue'
import EmptyState from '@/components/ui/EmptyState.vue'

const conversationsStore = useConversationsStore()
const productsStore = useProductsStore()

const stats = computed(() => computeStats(conversationsStore.conversations))

const hasAnyData = computed(
  () => productsStore.products.length > 0 || conversationsStore.conversations.length > 0,
)
</script>

<template>
  <div class="page">
    <header class="page-header">
      <div>
        <h1 class="page-title">Dashboard</h1>
        <p class="page-subtitle">Visão geral das suas vendas com IA.</p>
      </div>
    </header>

    <template v-if="hasAnyData">
      <div class="stats-grid">
        <StatCard label="Conversas" :value="String(stats.total)" :detail="`${stats.active} em andamento`" />
        <StatCard label="Vendas fechadas" :value="String(stats.won)" :detail="`${stats.lost} perdidas`" />
        <StatCard
          label="Taxa de conversão"
          :value="stats.winRate !== null ? formatPercent(stats.winRate) : '—'"
          detail="sobre conversas encerradas"
        />
        <StatCard label="Receita registrada" :value="formatBRL(stats.revenue)" detail="soma das vendas fechadas" />
      </div>

      <div class="panels">
        <ProductSalesPanel />
        <SellerPerformanceTable :conversations="conversationsStore.conversations" />
      </div>
    </template>

    <EmptyState
      v-else
      title="Bem-vindo ao VibeSales"
      description="Cadastre seu produto, escolha um vendedor de IA e comece a vender copiando e colando mensagens. Seus números aparecem aqui."
    >
      <template #icon><Rocket :size="20" /></template>
      <template #action>
        <RouterLink to="/produtos" class="btn btn-primary">
          Cadastrar meu produto <ArrowRight :size="15" />
        </RouterLink>
      </template>
    </EmptyState>
  </div>
</template>

<style scoped>
.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(190px, 1fr));
  gap: 14px;
  margin-bottom: 18px;
}

.panels {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
</style>
