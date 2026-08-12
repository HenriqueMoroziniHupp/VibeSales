<script setup lang="ts">
import { reactive, watch } from 'vue'
import type { Product } from '@/types'
import BaseModal from '@/components/ui/BaseModal.vue'

const props = defineProps<{
  open: boolean
  /** Produto em edição; ausente = criação */
  product?: Product | null
}>()

const emit = defineEmits<{
  close: []
  save: [data: Omit<Product, 'id' | 'createdAt'>]
}>()

const form = reactive({
  name: '',
  tagline: '',
  context: '',
  price: '',
  url: '',
})

watch(
  () => props.open,
  (open) => {
    if (!open) return
    form.name = props.product?.name ?? ''
    form.tagline = props.product?.tagline ?? ''
    form.context = props.product?.context ?? ''
    form.price = props.product?.price ?? ''
    form.url = props.product?.url ?? ''
  },
)

function submit() {
  if (!form.name.trim() || !form.context.trim()) return
  emit('save', {
    name: form.name.trim(),
    tagline: form.tagline.trim(),
    context: form.context.trim(),
    price: form.price.trim(),
    url: form.url.trim(),
  })
}
</script>

<template>
  <BaseModal
    :open="open"
    :title="product ? 'Editar produto' : 'Novo produto'"
    :width="560"
    @close="emit('close')"
  >
    <form @submit.prevent="submit">
      <div class="field">
        <label class="label" for="product-name">Nome</label>
        <input
          id="product-name"
          v-model="form.name"
          class="input"
          placeholder="Ex.: CardápioZap — cardápio digital para restaurantes"
          required
        />
      </div>

      <div class="field">
        <label class="label" for="product-tagline">
          Resumo curto <span class="optional">(exibido nos cards)</span>
        </label>
        <input
          id="product-tagline"
          v-model="form.tagline"
          class="input"
          placeholder="Ex.: Cardápio digital com pedidos pelo WhatsApp"
        />
      </div>

      <div class="field">
        <label class="label" for="product-context">Contexto para a IA</label>
        <textarea
          id="product-context"
          v-model="form.context"
          class="textarea"
          rows="7"
          placeholder="Descreva o produto como se estivesse explicando para um vendedor novo: o que ele faz, para quem é, principais recursos, planos e preços, diferenciais, resultados que gera…"
          required
        />
        <p class="hint">
          Quanto mais contexto, melhores as mensagens. A IA só vai afirmar o que estiver descrito aqui.
        </p>
      </div>

      <div class="row">
        <div class="field">
          <label class="label" for="product-price">Preço <span class="optional">(opcional)</span></label>
          <input id="product-price" v-model="form.price" class="input" placeholder="Ex.: R$ 79/mês" />
        </div>
        <div class="field">
          <label class="label" for="product-url">Link <span class="optional">(opcional)</span></label>
          <input id="product-url" v-model="form.url" class="input" placeholder="https://…" />
        </div>
      </div>
    </form>

    <template #footer>
      <button type="button" class="btn btn-outline" @click="emit('close')">Cancelar</button>
      <button
        type="button"
        class="btn btn-primary"
        :disabled="!form.name.trim() || !form.context.trim()"
        @click="submit"
      >
        {{ product ? 'Salvar alterações' : 'Criar produto' }}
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
</style>
