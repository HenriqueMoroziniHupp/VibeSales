<script setup lang="ts">
import { shallowRef } from 'vue'
import { Plus, Users } from 'lucide-vue-next'
import type { Seller } from '@/types'
import { useSellersStore } from '@/stores/sellers'
import { useConversationsStore } from '@/stores/conversations'
import SellerCard from '@/components/sellers/SellerCard.vue'
import SellerFormModal from '@/components/sellers/SellerFormModal.vue'
import ConfirmDialog from '@/components/ui/ConfirmDialog.vue'
import EmptyState from '@/components/ui/EmptyState.vue'

const sellersStore = useSellersStore()
const conversationsStore = useConversationsStore()

const formOpen = shallowRef(false)
const editing = shallowRef<Seller | null>(null)
const removing = shallowRef<Seller | null>(null)

function openCreate() {
  editing.value = null
  formOpen.value = true
}

function openEdit(seller: Seller) {
  editing.value = seller
  formOpen.value = true
}

function saveSeller(data: Omit<Seller, 'id' | 'createdAt'>) {
  if (editing.value) sellersStore.update(editing.value.id, data)
  else sellersStore.add(data)
  formOpen.value = false
}

function confirmRemove() {
  if (!removing.value) return
  sellersStore.remove(removing.value.id)
  removing.value = null
}

function removalMessage(seller: Seller): string {
  const count = conversationsStore.forSeller(seller.id).length
  const base = `Excluir "${seller.name}"?`
  if (count === 0) return base
  return `${base}\nAs ${count} conversa(s) desse vendedor continuarão salvas, mas sem a persona para gerar novas mensagens.`
}
</script>

<template>
  <div class="page">
    <header class="page-header">
      <div>
        <h1 class="page-title">Vendedores</h1>
        <p class="page-subtitle">Personas de IA que conduzem suas conversas de venda.</p>
      </div>
      <button type="button" class="btn btn-primary" @click="openCreate">
        <Plus :size="16" /> Novo vendedor
      </button>
    </header>

    <div v-if="sellersStore.sellers.length > 0" class="grid">
      <SellerCard
        v-for="seller in sellersStore.sellers"
        :key="seller.id"
        :seller="seller"
        @edit="openEdit(seller)"
        @remove="removing = seller"
      />
    </div>

    <EmptyState
      v-else
      title="Nenhum vendedor ainda"
      description="Crie personas com estilos diferentes — profissional, despojada, direta — e compare o desempenho delas."
    >
      <template #icon><Users :size="20" /></template>
      <template #action>
        <button type="button" class="btn btn-primary" @click="openCreate">
          <Plus :size="16" /> Criar primeiro vendedor
        </button>
      </template>
    </EmptyState>

    <SellerFormModal :open="formOpen" :seller="editing" @close="formOpen = false" @save="saveSeller" />

    <ConfirmDialog
      :open="removing !== null"
      title="Excluir vendedor"
      :message="removing ? removalMessage(removing) : ''"
      @close="removing = null"
      @confirm="confirmRemove"
    />
  </div>
</template>

<style scoped>
.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 14px;
}
</style>
