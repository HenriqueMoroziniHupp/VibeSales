<script setup lang="ts">
import { computed, nextTick, shallowRef, useTemplateRef, watch } from 'vue'
import { ClipboardPaste, CornerDownLeft, Sparkles } from 'lucide-vue-next'
import type { MessageAuthor } from '@/types'

/** Cresce um textarea junto com o conteúdo (estilo WhatsApp/Telegram): já expande um pouco ao focar, e mais ainda ao digitar/colar. Volta ao tamanho normal ao perder o foco vazio. */
function autoGrow(el: HTMLTextAreaElement | null) {
  if (!el) return
  el.classList.add('is-focused')
  el.style.height = 'auto'
  el.style.height = `${el.scrollHeight}px`
}

function growOnFocus(event: FocusEvent) {
  autoGrow(event.target as HTMLTextAreaElement)
}

function resetGrow(event: FocusEvent) {
  const el = event.target as HTMLTextAreaElement
  if (!el.value) {
    el.classList.remove('is-focused')
    el.style.height = ''
  }
}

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
const messageTextarea = useTemplateRef<HTMLTextAreaElement>('messageTextarea')
const guidanceTextarea = useTemplateRef<HTMLTextAreaElement>('guidanceTextarea')

function collapse(el: HTMLTextAreaElement | null) {
  if (!el) return
  el.classList.remove('is-focused')
  el.style.height = ''
}

watch(text, async () => {
  await nextTick()
  autoGrow(messageTextarea.value)
})

watch(guidance, async () => {
  await nextTick()
  autoGrow(guidanceTextarea.value)
})

const placeholder = computed(() =>
  author.value === 'client'
    ? 'Cole aqui a resposta do cliente…'
    : 'Escreva a mensagem do vendedor (enviada por você, sem IA)…',
)

const generateLabel = computed(() => (props.lastIsClient ? 'Gerar Resposta' : 'Gerar Flow-up'))

function add() {
  const content = text.value.trim()
  if (!content || props.disabled) return
  emit('add', author.value, content)
  text.value = ''
  collapse(messageTextarea.value)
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
  collapse(guidanceTextarea.value)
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
      <textarea
        ref="guidanceTextarea"
        v-model="guidance"
        class="textarea guidance-input"
        rows="1"
        placeholder="Orientação para a IA (opcional) — ex.: ofereça o teste grátis"
        :disabled="disabled || !canGenerate"
        @focus="growOnFocus"
        @blur="resetGrow"
        @keydown.enter.exact.prevent="generate"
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

      <div class="input-pill">
        <textarea
          ref="messageTextarea"
          v-model="text"
          class="composer-textarea"
          rows="1"
          :placeholder="placeholder"
          :disabled="disabled"
          @keydown="onKeydown"
          @focus="growOnFocus"
          @blur="resetGrow"
        />

        <button
          v-if="author === 'client'"
          type="button"
          class="pill-btn"
          title="Colar da área de transferência"
          :disabled="disabled"
          @click="pasteFromClipboard"
        >
          <ClipboardPaste :size="17" />
        </button>
        <button
          type="button"
          class="pill-btn pill-btn-send"
          :class="{ active: text.trim() }"
          :disabled="disabled || !text.trim()"
          title="Adicionar mensagem (⌘/Ctrl + Enter)"
          @click="add"
        >
          <CornerDownLeft :size="16" />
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
  flex-wrap: wrap;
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
  min-width: 200px;
  min-height: 0;
  height: 34px;
  padding: 7px 12px;
  resize: none;
  overflow-y: hidden;
  font-size: 13px;
  line-height: 1.4;
  transition: height 0.1s ease-out;
}

.input-row {
  display: flex;
  align-items: flex-end;
  gap: 8px;
}

.author-toggle {
  display: flex;
  flex-direction: column;
  gap: 3px;
  padding: 3px;
  margin-top: auto;
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  background: var(--surface-2);
}

.toggle-option {
  padding: 4.5px 12px;
  border: none;
  border-radius: 6px;
  background: transparent;
  color: var(--ink-3);
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.12s, color 0.12s;
}

.toggle-option.active {
  background: var(--surface);
  color: var(--ink);
  box-shadow: var(--shadow-sm);
}

.input-pill {
  flex: 1;
  display: flex;
  align-items: flex-end;
  gap: 2px;
  min-width: 0;
  border: 1px solid var(--border-strong);
  border-radius: 22px;
  background: var(--surface);
  transition: border-color 0.15s, box-shadow 0.15s;
}

.input-pill:focus-within {
  border-color: var(--ink-2);
  box-shadow: var(--ring);
}

.composer-textarea {
  flex: 1;
  min-width: 0;
  /* min-height: 58px; */
  padding: 9px 4px 9px 16px;
  border: none;
  background: transparent;
  resize: vertical;
  font-family: inherit;
  font-size: 14px;
  line-height: 1.5;
  color: var(--ink);
}

.composer-textarea::placeholder {
  color: var(--ink-3);
}

.composer-textarea:focus {
  outline: none;
}

.pill-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: 34px;
  height: 34px;
  margin: 4px;
  border: none;
  border-radius: 999px;
  background: transparent;
  color: var(--ink-3);
  cursor: pointer;
  transition: background-color 0.12s, color 0.12s, opacity 0.12s;
}

.pill-btn:hover:not(:disabled) {
  background: rgb(28 25 23 / 0.06);
  color: var(--ink);
}

.pill-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.pill-btn-send.active {
  background: var(--primary);
  color: #fff;
}

.pill-btn-send.active:hover:not(:disabled) {
  background: var(--primary-hover);
}

@media (max-width: 768px) {
  .composer {
    padding: 6px 8px calc(6px + env(safe-area-inset-bottom));
    gap: 6px;
  }

  /* linha de follow-up compacta: botão com rótulo curto + orientação que cresce já ao focar */
  .generate-row {
    flex-wrap: nowrap;
    gap: 6px;
  }

  .generate-btn {
    flex-shrink: 0;
    padding: 7px 10px;
  }

  .guidance-input {
    min-width: 0;
    height: 36px;
    padding: 8px 14px;
    border-radius: 18px;
    font-size: 13px;
    white-space: nowrap;
    overflow-x: hidden;
    text-overflow: ellipsis;
  }

  .guidance-input.is-focused {
    height: auto;
    min-height: 52px;
    max-height: 128px;
    overflow-y: auto;
    white-space: pre-wrap;
    border-radius: var(--radius-sm);
  }

  .input-row {
    align-items: stretch;
  }

  .input-pill {
    border-radius: 18px;
  }

  .composer-textarea {
    align-self: center;
    min-height: 52px;
    height: auto;
    padding: 8px 4px 8px 14px;
    resize: none;
    max-height: 112px;
    overflow-y: auto;
    font-size: 13px;
    white-space: pre-wrap;
    transition: height 0.1s ease-out, max-height 0.1s ease-out;
  }

  .pill-btn {
    width: 30px;
    height: 30px;
    margin: 3px;
  }
}
</style>
