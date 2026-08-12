<script setup lang="ts">
import { computed, shallowRef } from 'vue'
import { ClipboardPaste, CornerDownLeft, Sparkles } from 'lucide-vue-next'
import type { MessageAuthor } from '@/types'

const props = defineProps<{
  /** Geração em andamento: bloqueia o composer inteiro */
  disabled: boolean
  /** Produto e vendedor existem: permite gerar com IA */
  canGenerate: boolean
  /** Última mensagem é do cliente → resposta com IA é o próximo passo natural */
  lastIsClient: boolean
}>()

const emit = defineEmits<{
  add: [author: MessageAuthor, content: string]
  generate: [guidance: string]
}>()

const author = shallowRef<MessageAuthor>('client')
const text = shallowRef('')
const guidance = shallowRef('')

const placeholder = computed(() =>
  author.value === 'client'
    ? 'Cole aqui a resposta do cliente…'
    : 'Escreva a mensagem do vendedor (enviada por você, sem IA)…',
)

const generateLabel = computed(() =>
  props.lastIsClient ? 'Gerar resposta do vendedor' : 'Gerar follow-up do vendedor',
)

function add() {
  const content = text.value.trim()
  if (!content || props.disabled) return
  emit('add', author.value, content)
  text.value = ''
}

async function pasteFromClipboard() {
  try {
    const value = await navigator.clipboard.readText()
    if (value) text.value = value
  } catch {
    // permissão negada — usuário pode colar manualmente
  }
}

function generate() {
  if (props.disabled || !props.canGenerate) return
  emit('generate', guidance.value.trim())
  guidance.value = ''
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Enter' && (event.metaKey || event.ctrlKey)) {
    event.preventDefault()
    add()
  }
}
</script>

<template>
  <div class="composer">
    <div class="generate-row">
      <button
        type="button"
        class="btn btn-primary generate-btn"
        :class="{ pulse: lastIsClient && !disabled && canGenerate }"
        :disabled="disabled || !canGenerate"
        @click="generate"
      >
        <Sparkles :size="15" /> {{ generateLabel }}
      </button>
      <input
        v-model="guidance"
        class="input guidance-input"
        placeholder="Orientação para a IA (opcional) — ex.: ofereça o teste grátis"
        :disabled="disabled || !canGenerate"
        @keydown.enter.prevent="generate"
      />
    </div>

    <div class="input-row">
      <div class="author-toggle" role="group" aria-label="Autor da mensagem">
        <button
          type="button"
          class="toggle-option"
          :class="{ active: author === 'client' }"
          @click="author = 'client'"
        >
          Cliente
        </button>
        <button
          type="button"
          class="toggle-option"
          :class="{ active: author === 'seller' }"
          @click="author = 'seller'"
        >
          Vendedor
        </button>
      </div>

      <textarea
        v-model="text"
        class="textarea composer-textarea"
        rows="2"
        :placeholder="placeholder"
        :disabled="disabled"
        @keydown="onKeydown"
      />

      <div class="input-actions">
        <button
          v-if="author === 'client'"
          type="button"
          class="btn btn-ghost btn-icon"
          title="Colar da área de transferência"
          :disabled="disabled"
          @click="pasteFromClipboard"
        >
          <ClipboardPaste :size="17" />
        </button>
        <button
          type="button"
          class="btn btn-outline"
          :disabled="disabled || !text.trim()"
          title="Adicionar mensagem (⌘/Ctrl + Enter)"
          @click="add"
        >
          <CornerDownLeft :size="15" /> Adicionar
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.composer {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 14px 20px 16px;
  background: var(--surface);
  border-top: 1px solid var(--border);
}

.generate-row {
  display: flex;
  gap: 8px;
}

.generate-btn {
  flex-shrink: 0;
}

.generate-btn.pulse {
  box-shadow: 0 0 0 0 rgb(28 25 23 / 0.25);
  animation: pulse 2.2s ease-out infinite;
}

@keyframes pulse {
  0% {
    box-shadow: 0 0 0 0 rgb(28 25 23 / 0.22);
  }
  70% {
    box-shadow: 0 0 0 8px rgb(28 25 23 / 0);
  }
  100% {
    box-shadow: 0 0 0 0 rgb(28 25 23 / 0);
  }
}

.guidance-input {
  flex: 1;
  font-size: 13px;
}

.input-row {
  display: flex;
  align-items: flex-end;
  gap: 10px;
}

.author-toggle {
  display: flex;
  flex-direction: column;
  gap: 3px;
  padding: 3px;
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  background: var(--surface-2);
}

.toggle-option {
  padding: 4.5px 12px;
  border: none;
  border-radius: 6px;
  background: transparent;
  font-size: 12px;
  font-weight: 600;
  color: var(--ink-3);
  cursor: pointer;
  transition: background-color 0.12s, color 0.12s;
}

.toggle-option.active {
  background: var(--surface);
  color: var(--ink);
  box-shadow: var(--shadow-sm);
}

.composer-textarea {
  flex: 1;
  min-height: 58px;
}

.input-actions {
  display: flex;
  align-items: center;
  gap: 6px;
}
</style>
