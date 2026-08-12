<script setup lang="ts">
import { computed, shallowRef } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ArrowLeft, Pencil, Plus } from 'lucide-vue-next'
import type { Product } from '@/types'
import type { NewConversationData } from '@/stores/conversations'
import { useProductsStore } from '@/stores/products'
import { useConversationsStore } from '@/stores/conversations'
import { computeStats } from '@/utils/stats'
import { formatBRL, formatPercent } from '@/utils/format'
import StatCard from '@/components/dashboard/StatCard.vue'
import SellerPerformanceTable from '@/components/dashboard/SellerPerformanceTable.vue'
import ConversationCard from '@/components/conversations/ConversationCard.vue'
import NewConversationModal from '@/components/conversations/NewConversationModal.vue'
import ProductFormModal from '@/components/products/ProductFormModal.vue'

const route = useRoute()
const router = useRouter()
const productsStore = useProductsStore()
const conversationsStore = useConversationsStore()

const product = computed(() => productsStore.byId(String(route.params.id ?? '')))

const conversations = computed(() =>
  product.value
    ? conversationsStore.sorted.filter((c) => c.productId === product.value!.id)
    : [],
)

const stats = computed(() => computeStats(conversations.value))

const editOpen = shallowRef(false)
const newConvOpen = shallowRef(false)

function saveProduct(data: Omit<Product, 'id' | 'createdAt'>) {
  if (product.value) productsStore.update(product.value.id, data)
  editOpen.value = false
}

function createConversation(data: NewConversationData) {
  const conversation = conversationsStore.create(data)
  newConvOpen.value = false
  router.push(`/conversas/${conversation.id}`)
}
</script>

<template>
  <div v-if="product" class="page">
    <RouterLink to="/produtos" class="back-link">
      <ArrowLeft :size="14" /> Produtos
    </RouterLink>

    <header class="page-header">
      <div>
        <h1 class="page-title">{{ product.name }}</h1>
        <p v-if="product.tagline" class="page-subtitle">{{ product.tagline }}</p>
      </div>
      <div class="header-actions">
        <button type="button" class="btn btn-outline" @click="editOpen = true">
          <Pencil :size="14" /> Editar
        </button>
        <button type="button" class="btn btn-primary" @click="newConvOpen = true">
          <Plus :size="16" /> Nova conversa
        </button>
      </div>
    </header>

    <div class="stats-grid">
      <StatCard label="Conversas" :value="String(stats.total)" :detail="`${stats.active} em andamento`" />
      <StatCard label="Vendas fechadas" :value="String(stats.won)" :detail="`${stats.lost} perdidas`" />
      <StatCard
        label="Taxa de conversão"
        :value="stats.winRate !== null ? formatPercent(stats.winRate) : '—'"
        detail="sobre conversas encerradas"
      />
      <StatCard label="Receita" :value="formatBRL(stats.revenue)" detail="deste produto" />
    </div>

    <div class="sections">
      <SellerPerformanceTable :conversations="conversations" />

      <section>
        <h2 class="section-title">Conversas deste produto</h2>
        <div v-if="conversations.length > 0" class="list">
          <ConversationCard
            v-for="conversation in conversations"
            :key="conversation.id"
            :conversation="conversation"
          />
        </div>
        <p v-else class="section-empty">
          Nenhuma conversa ainda. Comece uma para ver os vendedores em ação.
        </p>
      </section>
    </div>

    <ProductFormModal :open="editOpen" :product="product" @close="editOpen = false" @save="saveProduct" />
    <NewConversationModal
      :open="newConvOpen"
      :preset-product-id="product.id"
      @close="newConvOpen = false"
      @create="createConversation"
    />
  </div>

  <div v-else class="page">
    <div class="alert alert-warning">
      Produto não encontrado. <RouterLink to="/produtos">Voltar para produtos</RouterLink>
    </div>
  </div>
</template>

<style scoped>
.back-link {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  margin-bottom: 10px;
  font-size: 12.5px;
  font-weight: 600;
  color: var(--ink-3);
  text-decoration: none;
}

.back-link:hover {
  color: var(--ink);
}

.header-actions {
  display: flex;
  gap: 8px;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(190px, 1fr));
  gap: 14px;
  margin-bottom: 18px;
}

.sections {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.section-title {
  margin-bottom: 10px;
  font-size: 14.5px;
  font-weight: 700;
}

.section-empty {
  font-size: 13px;
  color: var(--ink-3);
}

.list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
</style>
