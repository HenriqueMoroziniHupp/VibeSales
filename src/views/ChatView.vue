<script setup lang="ts">
import { computed, nextTick, shallowRef, useTemplateRef, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ArrowLeft, RefreshCw, Trash2, X } from 'lucide-vue-next'
import type { ConversationStatus, MessageAuthor } from '@/types'
import { useConversationsStore } from '@/stores/conversations'
import { useProductsStore } from '@/stores/products'
import { useSellersStore } from '@/stores/sellers'
import { useAiGeneration } from '@/composables/useAiGeneration'
import { buildInitialMessageRequest, buildReplyRequest } from '@/services/ai/prompts'
import { STATUSES } from '@/utils/channels'
import { formatBRL } from '@/utils/format'
import ChannelBadge from '@/components/ui/ChannelBadge.vue'
import BaseModal from '@/components/ui/BaseModal.vue'
import ConfirmDialog from '@/components/ui/ConfirmDialog.vue'
import ChatMessage from '@/components/chat/ChatMessage.vue'
import ChatComposer from '@/components/chat/ChatComposer.vue'
import GeneratingBubble from '@/components/chat/GeneratingBubble.vue'
import InitialMessagePanel from '@/components/chat/InitialMessagePanel.vue'

const route = useRoute()
const router = useRouter()
const conversationsStore = useConversationsStore()
const productsStore = useProductsStore()
const sellersStore = useSellersStore()

const generation = useAiGeneration()

const conversation = computed(() =>
  conversationsStore.byId(String(route.params.id ?? '')),
)
const product = computed(() =>
  conversation.value ? productsStore.byId(conversation.value.productId) : undefined,
)
const seller = computed(() =>
  conversation.value ? sellersStore.byId(conversation.value.sellerId) : undefined,
)

const canGenerate = computed(
  () => Boolean(product.value && seller.value) && !generation.isGenerating.value,
)

const lastMessage = computed(() => {
  const messages = conversation.value?.messages ?? []
  return messages.length > 0 ? messages[messages.length - 1] : undefined
})

const lastIsClient = computed(() => lastMessage.value?.author === 'client')

// ---- geração de mensagens ----

async function generateInitial(guidance: string) {
  const conv = conversation.value
  if (!conv || !product.value || !seller.value) return
  const request = buildInitialMessageRequest(conv, product.value, seller.value, guidance)
  const text = await generation.run(request)
  if (text) conversationsStore.addMessage(conv.id, 'seller', text, true)
}

async function generateReply(guidance: string) {
  const conv = conversation.value
  if (!conv || !product.value || !seller.value) return
  if (conv.messages.length === 0) {
    await generateInitial(guidance)
    return
  }
  const request = buildReplyRequest(conv, product.value, seller.value, guidance)
  const text = await generation.run(request)
  if (text) conversationsStore.addMessage(conv.id, 'seller', text, true)
}

async function regenerateLast() {
  const conv = conversation.value
  const last = lastMessage.value
  if (!conv || !last || last.author !== 'seller' || !canGenerate.value) return
  conversationsStore.removeMessage(conv.id, last.id)
  await generateReply('')
}

function addMessage(author: MessageAuthor, content: string) {
  if (conversation.value) conversationsStore.addMessage(conversation.value.id, author, content)
}

// ---- status / venda ----

const wonModalOpen = shallowRef(false)
const saleValueInput = shallowRef('')

function onStatusChange(event: Event) {
  const conv = conversation.value
  if (!conv) return
  const value = (event.target as HTMLSelectElement).value as ConversationStatus
  if (value === 'won') {
    saleValueInput.value = conv.saleValue !== null ? String(conv.saleValue) : ''
    wonModalOpen.value = true
    // o select volta ao estado atual; só confirma no modal
    ;(event.target as HTMLSelectElement).value = conv.status
  } else {
    conversationsStore.setStatus(conv.id, value)
  }
}

function confirmWon() {
  const conv = conversation.value
  if (!conv) return
  const parsed = Number.parseFloat(saleValueInput.value.replace(',', '.'))
  conversationsStore.setStatus(conv.id, 'won', Number.isFinite(parsed) && parsed > 0 ? parsed : null)
  wonModalOpen.value = false
}

// ---- exclusão ----

const deleteOpen = shallowRef(false)

function confirmDelete() {
  if (!conversation.value) return
  const id = conversation.value.id
  deleteOpen.value = false
  conversationsStore.remove(id)
  router.push('/conversas')
}

// ---- scroll automático ----

const scrollArea = useTemplateRef<HTMLDivElement>('scrollArea')

watch(
  [() => conversation.value?.messages.length, () => generation.streamText.value],
  async () => {
    await nextTick()
    scrollArea.value?.scrollTo({ top: scrollArea.value.scrollHeight })
  },
)
</script>

<template>
  <div v-if="conversation" class="chat">
    <header class="chat-header">
      <RouterLink to="/conversas" class="btn btn-ghost btn-icon" aria-label="Voltar para conversas">
        <ArrowLeft :size="18" />
      </RouterLink>

      <span v-if="seller" class="avatar" :style="{ background: seller.color }">{{ seller.emoji }}</span>

      <div class="chat-heading">
        <div class="chat-title-row">
          <h1 class="chat-title">{{ conversation.clientName.trim() || 'Cliente sem nome' }}</h1>
          <ChannelBadge :channel="conversation.channel" />
          <span v-if="conversation.status === 'won' && conversation.saleValue" class="badge sale-badge">
            {{ formatBRL(conversation.saleValue) }}
          </span>
        </div>
        <p class="chat-subtitle">
          {{ product?.name ?? 'Produto excluído' }} · vendido por {{ seller?.name ?? 'vendedor excluído' }}
        </p>
      </div>

      <select class="select status-select" :value="conversation.status" @change="onStatusChange">
        <option v-for="status in STATUSES" :key="status.value" :value="status.value">
          {{ status.label }}
        </option>
      </select>

      <button
        type="button"
        class="btn btn-danger btn-icon"
        aria-label="Excluir conversa"
        @click="deleteOpen = true"
      >
        <Trash2 :size="16" />
      </button>
    </header>

    <div ref="scrollArea" class="chat-messages">
      <div class="messages-inner">
        <div v-if="!product || !seller" class="alert alert-warning">
          <span>
            {{ !product ? 'O produto desta conversa foi excluído.' : 'O vendedor desta conversa foi excluído.' }}
            A geração com IA está desativada, mas você ainda pode registrar mensagens manualmente.
          </span>
        </div>

        <InitialMessagePanel
          v-if="conversation.messages.length === 0 && !generation.isGenerating.value"
          :disabled="!canGenerate"
          :client-context="conversation.clientContext"
          :seller-name="seller?.name ?? 'IA'"
          @generate="generateInitial"
          @manual="addMessage('seller', $event)"
        />

        <template v-else>
          <ChatMessage
            v-for="message in conversation.messages"
            :key="message.id"
            :message="message"
            @update="conversationsStore.updateMessage(conversation.id, message.id, $event)"
            @remove="conversationsStore.removeMessage(conversation.id, message.id)"
          />

          <div
            v-if="lastMessage?.author === 'seller' && !generation.isGenerating.value && canGenerate"
            class="regenerate-row"
          >
            <button type="button" class="btn btn-ghost btn-sm" @click="regenerateLast">
              <RefreshCw :size="13" /> Regerar última mensagem
            </button>
          </div>
        </template>

        <GeneratingBubble
          v-if="generation.isGenerating.value"
          :text="generation.streamText.value"
          :download-progress="generation.downloadProgress.value"
          @stop="generation.stop()"
        />

        <div v-if="generation.error.value" class="alert alert-error">
          <span class="error-text">{{ generation.error.value }}</span>
          <button type="button" class="btn btn-ghost btn-icon btn-sm" aria-label="Fechar" @click="generation.clearError()">
            <X :size="14" />
          </button>
        </div>
      </div>
    </div>

    <ChatComposer
      v-if="conversation.messages.length > 0 || generation.isGenerating.value"
      :disabled="generation.isGenerating.value"
      :can-generate="Boolean(product && seller)"
      :last-is-client="lastIsClient"
      @add="addMessage"
      @generate="generateReply"
    />

    <BaseModal :open="wonModalOpen" title="Venda fechada 🎉" :width="420" @close="wonModalOpen = false">
      <div class="field">
        <label class="label" for="sale-value">Valor da venda <span class="optional">(opcional)</span></label>
        <input
          id="sale-value"
          v-model="saleValueInput"
          class="input"
          inputmode="decimal"
          placeholder="Ex.: 79"
          @keydown.enter.prevent="confirmWon"
        />
        <p class="hint">Usado no dashboard para calcular a receita por produto e vendedor.</p>
      </div>
      <template #footer>
        <button type="button" class="btn btn-outline" @click="wonModalOpen = false">Cancelar</button>
        <button type="button" class="btn btn-primary" @click="confirmWon">Confirmar venda</button>
      </template>
    </BaseModal>

    <ConfirmDialog
      :open="deleteOpen"
      title="Excluir conversa"
      message="Essa conversa e todas as mensagens serão excluídas. Essa ação não pode ser desfeita."
      @close="deleteOpen = false"
      @confirm="confirmDelete"
    />
  </div>

  <div v-else class="page">
    <div class="alert alert-warning">
      Conversa não encontrada.
      <RouterLink to="/conversas">Voltar para as conversas</RouterLink>
    </div>
  </div>
</template>

<style scoped>
.chat {
  display: flex;
  flex-direction: column;
  height: 100%;
}

@media (max-width: 768px) {
  /* o BottomNav é fixo: reserva a altura dele para o composer não ficar por baixo */
  .chat {
    height: calc(100% - var(--bottom-nav-height));
  }
}

.chat-header {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 20px;
  background: var(--surface);
  border-bottom: 1px solid var(--border);
}

.avatar {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 38px;
  height: 38px;
  flex-shrink: 0;
  border-radius: 11px;
  font-size: 18px;
}

.chat-heading {
  flex: 1;
  min-width: 0;
}

.chat-title-row {
  display: flex;
  align-items: center;
  gap: 8px;
}

.chat-title {
  font-size: 15px;
  font-weight: 700;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.sale-badge {
  background: var(--green-soft);
  color: var(--green);
}

.chat-subtitle {
  font-size: 12px;
  color: var(--ink-3);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.status-select {
  width: auto;
  padding-top: 6.5px;
  padding-bottom: 6.5px;
  font-size: 13px;
  font-weight: 600;
}

.chat-messages {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
}

.messages-inner {
  display: flex;
  flex-direction: column;
  gap: 14px;
  max-width: 860px;
  margin: 0 auto;
  padding: 24px 24px 32px;
}

@media (max-width: 768px) {
  .chat-header {
    gap: 8px;
    padding: 10px 12px;
  }

  .messages-inner {
    padding: 16px 14px 24px;
  }
}

.regenerate-row {
  display: flex;
  justify-content: flex-end;
  margin-top: -8px;
}

.error-text {
  flex: 1;
}
</style>
