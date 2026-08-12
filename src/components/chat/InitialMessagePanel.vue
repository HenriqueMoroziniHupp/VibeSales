<script setup lang="ts">
import { shallowRef } from 'vue'
import { PenLine, Sparkles } from 'lucide-vue-next'

const props = defineProps<{
  disabled: boolean
  clientContext: string
  sellerName: string
}>()

const emit = defineEmits<{
  generate: [guidance: string]
  manual: [content: string]
}>()

const mode = shallowRef<'ai' | 'manual'>('ai')
const guidance = shallowRef('')
const manualText = shallowRef('')

function generate() {
  if (props.disabled) return
  emit('generate', guidance.value.trim())
}

function addManual() {
  const content = manualText.value.trim()
  if (!content || props.disabled) return
  emit('manual', content)
}
</script>

<template>
  <div class="panel card">
    <h3 class="panel-title">Primeira mensagem de abordagem</h3>
    <p class="panel-subtitle">
      Crie a mensagem que você vai enviar ao cliente. Depois é só copiar e colar no canal.
    </p>

    <div class="mode-tabs">
      <button type="button" class="mode-tab" :class="{ active: mode === 'ai' }" @click="mode = 'ai'">
        <Sparkles :size="14" /> Gerar com IA
      </button>
      <button type="button" class="mode-tab" :class="{ active: mode === 'manual' }" @click="mode = 'manual'">
        <PenLine :size="14" /> Escrever manualmente
      </button>
    </div>

    <div v-if="mode === 'ai'" class="mode-body">
      <div v-if="clientContext" class="context-preview">
        <span class="context-label">Contexto do cliente</span>
        <p class="context-text">{{ clientContext }}</p>
      </div>
      <p v-else class="context-missing">
        Sem contexto do cliente — a mensagem será genérica. Você pode adicionar orientações abaixo.
      </p>

      <input
        v-model="guidance"
        class="input"
        placeholder="Orientação extra (opcional) — ex.: mencione que vi o perfil no Instagram"
        :disabled="disabled"
        @keydown.enter.prevent="generate"
      />

      <button type="button" class="btn btn-primary generate-btn" :disabled="disabled" @click="generate">
        <Sparkles :size="15" /> Gerar abordagem com {{ sellerName }}
      </button>
    </div>

    <div v-else class="mode-body">
      <textarea
        v-model="manualText"
        class="textarea"
        rows="4"
        placeholder="Escreva a primeira mensagem que você vai enviar ao cliente…"
        :disabled="disabled"
      />
      <button
        type="button"
        class="btn btn-primary generate-btn"
        :disabled="disabled || !manualText.trim()"
        @click="addManual"
      >
        Adicionar mensagem
      </button>
    </div>
  </div>
</template>

<style scoped>
.panel {
  max-width: 520px;
  margin: 32px auto;
  padding: 24px;
}

.panel-title {
  font-size: 15.5px;
  font-weight: 700;
  text-align: center;
}

.panel-subtitle {
  margin-top: 4px;
  font-size: 13px;
  color: var(--ink-2);
  text-align: center;
}

.mode-tabs {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 4px;
  margin-top: 18px;
  padding: 4px;
  border: 1px solid var(--border);
  border-radius: var(--radius);
  background: var(--surface-2);
}

.mode-tab {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 7px 10px;
  border: none;
  border-radius: 7px;
  background: transparent;
  font-size: 13px;
  font-weight: 600;
  color: var(--ink-3);
  cursor: pointer;
  transition: background-color 0.12s, color 0.12s;
}

.mode-tab.active {
  background: var(--surface);
  color: var(--ink);
  box-shadow: var(--shadow-sm);
}

.mode-body {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-top: 16px;
}

.context-preview {
  padding: 10px 12px;
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  background: var(--surface-2);
}

.context-label {
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: var(--ink-3);
}

.context-text {
  margin-top: 3px;
  font-size: 13px;
  color: var(--ink-2);
}

.context-missing {
  font-size: 12.5px;
  color: var(--ink-3);
}

.generate-btn {
  width: 100%;
}
</style>
