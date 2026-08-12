<script setup lang="ts">
import { nextTick, shallowRef, useTemplateRef } from 'vue'
import { Check, Copy, Pencil, Sparkles, Trash2 } from 'lucide-vue-next'
import type { Message } from '@/types'
import { formatTime } from '@/utils/format'
import { useClipboard } from '@/composables/useClipboard'

const props = defineProps<{ message: Message }>()

const emit = defineEmits<{
  update: [content: string]
  remove: []
}>()

const { copied, copy } = useClipboard()

const editing = shallowRef(false)
const draft = shallowRef('')
const editArea = useTemplateRef<HTMLTextAreaElement>('editArea')

async function startEdit() {
  draft.value = props.message.content
  editing.value = true
  await nextTick()
  editArea.value?.focus()
}

function saveEdit() {
  const content = draft.value.trim()
  if (content && content !== props.message.content) emit('update', content)
  editing.value = false
}
</script>

<template>
  <div class="message" :class="message.author">
    <div class="bubble-wrap">
      <div v-if="!editing" class="bubble">{{ message.content }}</div>
      <div v-else class="bubble bubble-editing">
        <textarea ref="editArea" v-model="draft" class="edit-area" rows="4" @keydown.esc="editing = false" />
        <div class="edit-actions">
          <button type="button" class="btn btn-ghost btn-sm" @click="editing = false">Cancelar</button>
          <button type="button" class="btn btn-primary btn-sm" @click="saveEdit">Salvar</button>
        </div>
      </div>

      <div class="meta">
        <template v-if="message.author === 'seller'">
          <button type="button" class="copy-btn" :class="{ copied }" @click="copy(message.content)">
            <Check v-if="copied" :size="12.5" />
            <Copy v-else :size="12.5" />
            {{ copied ? 'Copiado!' : 'Copiar' }}
          </button>
          <span v-if="message.aiGenerated" class="ai-tag" title="Gerada com IA">
            <Sparkles :size="11" /> IA
          </span>
        </template>
        <span class="time">{{ formatTime(message.createdAt) }}</span>
        <span class="hover-actions">
          <button type="button" class="meta-btn" aria-label="Editar mensagem" @click="startEdit">
            <Pencil :size="12.5" />
          </button>
          <button type="button" class="meta-btn danger" aria-label="Excluir mensagem" @click="emit('remove')">
            <Trash2 :size="12.5" />
          </button>
        </span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.message {
  display: flex;
}

.message.seller {
  justify-content: flex-end;
}

.bubble-wrap {
  max-width: min(72%, 560px);
}

.bubble {
  padding: 10px 14px;
  border-radius: 16px;
  font-size: 14px;
  line-height: 1.55;
  white-space: pre-wrap;
  overflow-wrap: break-word;
}

.message.client .bubble {
  background: var(--surface);
  border: 1px solid var(--border);
  border-bottom-left-radius: 6px;
  color: var(--ink);
}

.message.seller .bubble {
  background: var(--primary);
  color: #f5f5f4;
  border-bottom-right-radius: 6px;
}

.bubble-editing {
  width: min(560px, 100%);
  background: var(--surface) !important;
  border: 1px solid var(--border-strong) !important;
  color: var(--ink) !important;
}

.edit-area {
  width: 100%;
  min-width: 320px;
  border: none;
  background: transparent;
  font-family: inherit;
  font-size: 14px;
  line-height: 1.55;
  color: var(--ink);
  resize: vertical;
}

.edit-area:focus {
  outline: none;
}

.edit-actions {
  display: flex;
  justify-content: flex-end;
  gap: 6px;
  margin-top: 8px;
}

.meta {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 4px;
  padding: 0 4px;
  font-size: 11.5px;
  color: var(--ink-3);
}

.message.seller .meta {
  justify-content: flex-end;
}

.copy-btn {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 2.5px 8px;
  border: 1px solid var(--border-strong);
  border-radius: 999px;
  background: var(--surface);
  font-size: 11.5px;
  font-weight: 600;
  color: var(--ink-2);
  cursor: pointer;
  transition: background-color 0.12s, color 0.12s, border-color 0.12s;
}

.copy-btn:hover {
  background: var(--surface-2);
  color: var(--ink);
}

.copy-btn.copied {
  border-color: var(--green);
  background: var(--green-soft);
  color: var(--green);
}

.ai-tag {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  font-size: 10.5px;
  font-weight: 650;
  color: var(--ink-3);
}

.hover-actions {
  display: inline-flex;
  gap: 2px;
  opacity: 0;
  transition: opacity 0.15s;
}

.message:hover .hover-actions {
  opacity: 1;
}

.meta-btn {
  display: inline-flex;
  align-items: center;
  padding: 3px;
  border: none;
  border-radius: 6px;
  background: transparent;
  color: var(--ink-3);
  cursor: pointer;
}

.meta-btn:hover {
  background: rgb(28 25 23 / 0.07);
  color: var(--ink);
}

.meta-btn.danger:hover {
  background: var(--red-soft);
  color: var(--red);
}
</style>
