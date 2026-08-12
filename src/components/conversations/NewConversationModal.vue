<script setup lang="ts">
import { computed, reactive, watch } from 'vue'
import type { Channel } from '@/types'
import type { NewConversationData } from '@/stores/conversations'
import { useProductsStore } from '@/stores/products'
import { useSellersStore } from '@/stores/sellers'
import { CHANNELS } from '@/utils/channels'
import BaseModal from '@/components/ui/BaseModal.vue'

const props = defineProps<{
  open: boolean
  /** Pré-seleciona um produto (ex.: vindo da página do produto) */
  presetProductId?: string
}>()

const emit = defineEmits<{
  close: []
  create: [data: NewConversationData]
}>()

const productsStore = useProductsStore()
const sellersStore = useSellersStore()

const form = reactive({
  productId: '',
  sellerId: '',
  channel: 'whatsapp' as Channel,
  clientName: '',
  clientContext: '',
})

watch(
  () => props.open,
  (open) => {
    if (!open) return
    form.productId = props.presetProductId ?? productsStore.products[0]?.id ?? ''
    form.sellerId = sellersStore.sellers[0]?.id ?? ''
    form.channel = 'whatsapp'
    form.clientName = ''
    form.clientContext = ''
  },
)

const canSubmit = computed(() => form.productId !== '' && form.sellerId !== '')

function submit() {
  if (!canSubmit.value) return
  emit('create', {
    productId: form.productId,
    sellerId: form.sellerId,
    channel: form.channel,
    clientName: form.clientName.trim(),
    clientContext: form.clientContext.trim(),
  })
}
</script>

<template>
  <BaseModal :open="open" title="Nova conversa" :width="560" @close="emit('close')">
    <div v-if="productsStore.products.length === 0" class="alert alert-warning">
      <span>
        Cadastre um produto antes de iniciar uma conversa.
        <RouterLink to="/produtos" @click="emit('close')">Ir para Produtos →</RouterLink>
      </span>
    </div>

    <form v-else @submit.prevent="submit">
      <div class="row">
        <div class="field">
          <label class="label" for="conv-product">Produto</label>
          <select id="conv-product" v-model="form.productId" class="select">
            <option v-for="product in productsStore.products" :key="product.id" :value="product.id">
              {{ product.name }}
            </option>
          </select>
        </div>
        <div class="field">
          <label class="label" for="conv-seller">Vendedor</label>
          <select id="conv-seller" v-model="form.sellerId" class="select">
            <option v-for="seller in sellersStore.sellers" :key="seller.id" :value="seller.id">
              {{ seller.emoji }} {{ seller.name }}
            </option>
          </select>
        </div>
      </div>

      <div class="field">
        <span class="label">Onde a conversa acontece</span>
        <div class="channel-row">
          <button
            v-for="channel in CHANNELS"
            :key="channel.value"
            type="button"
            class="channel-option"
            :class="{ selected: form.channel === channel.value }"
            :style="form.channel === channel.value ? { color: channel.color, background: channel.bg, borderColor: channel.color } : undefined"
            @click="form.channel = channel.value"
          >
            {{ channel.label }}
          </button>
        </div>
      </div>

      <div class="field">
        <label class="label" for="conv-client">
          Nome do cliente <span class="optional">(opcional)</span>
        </label>
        <input
          id="conv-client"
          v-model="form.clientName"
          class="input"
          placeholder="Ex.: Restaurante Maré Alta"
        />
      </div>

      <div class="field">
        <label class="label" for="conv-context">
          Contexto do cliente <span class="optional">(usado pela IA para personalizar)</span>
        </label>
        <textarea
          id="conv-context"
          v-model="form.clientContext"
          class="textarea"
          rows="4"
          placeholder="Ex.: restaurante em frente à praia que vende pratos de frutos do mar; movimento forte no fim de semana; ainda usa cardápio de papel…"
        />
      </div>
    </form>

    <template #footer>
      <button type="button" class="btn btn-outline" @click="emit('close')">Cancelar</button>
      <button type="button" class="btn btn-primary" :disabled="!canSubmit" @click="submit">
        Criar conversa
      </button>
    </template>
  </BaseModal>
</template>

<style scoped>
.row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px;
}

.channel-row {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.channel-option {
  padding: 5px 12px;
  border: 1px solid var(--border-strong);
  border-radius: 999px;
  background: var(--surface);
  font-size: 12.5px;
  font-weight: 600;
  color: var(--ink-2);
  cursor: pointer;
  transition: border-color 0.12s, background-color 0.12s, color 0.12s;
}

.channel-option:hover {
  background: var(--surface-2);
}

.alert a {
  font-weight: 600;
}
</style>
