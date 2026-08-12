<script setup lang="ts">
import { shallowRef } from 'vue'
import { Package, Plus } from 'lucide-vue-next'
import type { Product } from '@/types'
import { useProductsStore } from '@/stores/products'
import { useConversationsStore } from '@/stores/conversations'
import ProductCard from '@/components/products/ProductCard.vue'
import ProductFormModal from '@/components/products/ProductFormModal.vue'
import ConfirmDialog from '@/components/ui/ConfirmDialog.vue'
import EmptyState from '@/components/ui/EmptyState.vue'

const productsStore = useProductsStore()
const conversationsStore = useConversationsStore()

const formOpen = shallowRef(false)
const editing = shallowRef<Product | null>(null)
const removing = shallowRef<Product | null>(null)

function openCreate() {
  editing.value = null
  formOpen.value = true
}

function openEdit(product: Product) {
  editing.value = product
  formOpen.value = true
}

function saveProduct(data: Omit<Product, 'id' | 'createdAt'>) {
  if (editing.value) productsStore.update(editing.value.id, data)
  else productsStore.add(data)
  formOpen.value = false
}

function confirmRemove() {
  if (!removing.value) return
  productsStore.remove(removing.value.id)
  removing.value = null
}

function removalMessage(product: Product): string {
  const count = conversationsStore.forProduct(product.id).length
  const base = `Excluir "${product.name}"?`
  if (count === 0) return base
  return `${base}\nAs ${count} conversa(s) desse produto continuarão salvas, mas sem o contexto do produto para gerar novas mensagens.`
}
</script>

<template>
  <div class="page">
    <header class="page-header">
      <div>
        <h1 class="page-title">Produtos</h1>
        <p class="page-subtitle">Os produtos que seus vendedores de IA vão vender.</p>
      </div>
      <button type="button" class="btn btn-primary" @click="openCreate">
        <Plus :size="16" /> Novo produto
      </button>
    </header>

    <div v-if="productsStore.products.length > 0" class="grid">
      <ProductCard
        v-for="product in productsStore.products"
        :key="product.id"
        :product="product"
        @edit="openEdit(product)"
        @remove="removing = product"
      />
    </div>

    <EmptyState
      v-else
      title="Nenhum produto ainda"
      description="Cadastre seu SaaS, micro-SaaS ou sistema com um bom contexto para a IA vender por você."
    >
      <template #icon><Package :size="20" /></template>
      <template #action>
        <button type="button" class="btn btn-primary" @click="openCreate">
          <Plus :size="16" /> Cadastrar primeiro produto
        </button>
      </template>
    </EmptyState>

    <ProductFormModal :open="formOpen" :product="editing" @close="formOpen = false" @save="saveProduct" />

    <ConfirmDialog
      :open="removing !== null"
      title="Excluir produto"
      :message="removing ? removalMessage(removing) : ''"
      @close="removing = null"
      @confirm="confirmRemove"
    />
  </div>
</template>

<style scoped>
.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(290px, 1fr));
  gap: 14px;
}
</style>
