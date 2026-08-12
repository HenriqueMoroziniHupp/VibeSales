<script setup lang="ts">
import { computed, onMounted, shallowRef } from 'vue'
import { Check, Chrome, Eye, EyeOff, Globe, Loader2 } from 'lucide-vue-next'
import { useSettingsStore } from '@/stores/settings'
import {
  chromeAiAvailability,
  isChromeAiSupported,
  type ChromeAiAvailability,
} from '@/services/ai/chromeAi'
import { AiError, testProvider } from '@/services/ai'

const settingsStore = useSettingsStore()
const settings = computed(() => settingsStore.settings)

// ---- disponibilidade da IA do Chrome ----

const availability = shallowRef<ChromeAiAvailability | 'checking'>('checking')

onMounted(async () => {
  availability.value = await chromeAiAvailability()
})

const availabilityInfo = computed(() => {
  switch (availability.value) {
    case 'checking':
      return { tone: 'muted', text: 'Verificando disponibilidade…' }
    case 'available':
      return { tone: 'ok', text: 'Disponível neste navegador' }
    case 'downloadable':
      return {
        tone: 'warn',
        text: 'Disponível — o modelo será baixado na primeira geração',
      }
    case 'downloading':
      return { tone: 'warn', text: 'O modelo está sendo baixado pelo Chrome…' }
    default:
      return {
        tone: 'bad',
        text: isChromeAiSupported()
          ? 'Indisponível — habilite o Gemini Nano em chrome://flags'
          : 'Indisponível neste navegador — a IA integrada só existe no Google Chrome para desktop (128+)',
      }
  }
})

// ---- OpenRouter ----

const showKey = shallowRef(false)

const MODEL_SUGGESTIONS = [
  'openai/gpt-5.6-luna',
  'anthropic/claude-haiku-4.5',
  '~deepseek/deepseek-v4-flash-latest',
  'google/gemma-4-26b-a4b-it',
  'qwen/qwen3.7-flash',
  'meta-llama/llama-3.3-70b-instruct',
  'mistralai/mistral-small-2603',
]

// ---- teste de conexão ----

const testing = shallowRef(false)
const testResult = shallowRef<'ok' | string | null>(null)

async function runTest() {
  testing.value = true
  testResult.value = null
  try {
    await testProvider(settings.value)
    testResult.value = 'ok'
  } catch (error) {
    testResult.value =
      error instanceof AiError ? error.message : 'O teste falhou. Verifique a configuração.'
  } finally {
    testing.value = false
  }
}

function selectProvider(provider: 'chrome' | 'openrouter') {
  settings.value.provider = provider
  testResult.value = null
}
</script>

<template>
  <div class="page settings-page">
    <header class="page-header">
      <div>
        <h1 class="page-title">Configurações</h1>
        <p class="page-subtitle">
          Escolha como as mensagens são geradas. Tudo fica salvo apenas no seu navegador.
        </p>
      </div>
    </header>

    <div class="provider-cards">
      <!-- IA do Chrome -->
      <button
        type="button"
        class="card provider-card"
        :class="{ selected: settings.provider === 'chrome' }"
        @click="selectProvider('chrome')"
      >
        <div class="provider-head">
          <span class="provider-icon"><Chrome :size="18" /></span>
          <div class="provider-title-wrap">
            <span class="provider-title">IA do Chrome (Gemini Nano)</span>
            <span class="provider-desc">Gratuita e 100% local — o texto nunca sai do seu computador.</span>
          </div>
          <span class="radio" :class="{ on: settings.provider === 'chrome' }" />
        </div>
        <div class="provider-status" :class="availabilityInfo.tone">
          <span class="status-dot" />
          {{ availabilityInfo.text }}
        </div>
      </button>

      <!-- OpenRouter -->
      <button
        type="button"
        class="card provider-card"
        :class="{ selected: settings.provider === 'openrouter' }"
        @click="selectProvider('openrouter')"
      >
        <div class="provider-head">
          <span class="provider-icon"><Globe :size="18" /></span>
          <div class="provider-title-wrap">
            <span class="provider-title">OpenRouter</span>
            <span class="provider-desc">Acesso a modelos de ponta (Claude, GPT, Gemini…) com a sua chave de API.</span>
          </div>
          <span class="radio" :class="{ on: settings.provider === 'openrouter' }" />
        </div>
      </button>
    </div>

    <section v-if="settings.provider === 'openrouter'" class="card openrouter-config">
      <div class="field">
        <label class="label" for="or-key">Chave de API</label>
        <div class="key-row">
          <input
            id="or-key"
            v-model="settings.openRouterApiKey"
            class="input"
            :type="showKey ? 'text' : 'password'"
            placeholder="sk-or-…"
            autocomplete="off"
            spellcheck="false"
          />
          <button
            type="button"
            class="btn btn-outline btn-icon"
            :aria-label="showKey ? 'Ocultar chave' : 'Mostrar chave'"
            @click="showKey = !showKey"
          >
            <EyeOff v-if="showKey" :size="15" />
            <Eye v-else :size="15" />
          </button>
        </div>
        <p class="hint">
          Crie a sua em
          <a href="https://openrouter.ai/keys" target="_blank" rel="noreferrer">openrouter.ai/keys</a>.
          A chave fica salva só neste navegador e é enviada apenas para o OpenRouter.
        </p>
      </div>

      <div class="field">
        <label class="label" for="or-model">Modelo</label>
        <input
          id="or-model"
          v-model="settings.openRouterModel"
          class="input"
          list="model-suggestions"
          placeholder="Ex.: anthropic/claude-haiku-4.5"
          spellcheck="false"
        />
        <datalist id="model-suggestions">
          <option v-for="model in MODEL_SUGGESTIONS" :key="model" :value="model" />
        </datalist>
        <p class="hint">
          Qualquer modelo do
          <a href="https://openrouter.ai/models" target="_blank" rel="noreferrer">catálogo do OpenRouter</a>
          no formato provedor/modelo.
        </p>
      </div>
    </section>

    <div class="test-row">
      <button type="button" class="btn btn-outline" :disabled="testing" @click="runTest">
        <Loader2 v-if="testing" :size="15" class="spin" />
        <Check v-else :size="15" />
        {{ testing ? 'Testando…' : 'Testar geração' }}
      </button>
      <span v-if="testResult === 'ok'" class="test-ok">
        <Check :size="14" /> Funcionando! Pode começar a vender.
      </span>
      <span v-else-if="testResult" class="test-fail">{{ testResult }}</span>
    </div>
  </div>
</template>

<style scoped>
.settings-page {
  max-width: 720px;
  margin: 0;
}

.provider-cards {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.provider-card {
  padding: 16px 18px;
  text-align: left;
  font-family: inherit;
  cursor: pointer;
  transition: border-color 0.15s, box-shadow 0.15s;
}

.provider-card:hover {
  border-color: var(--border-strong);
}

.provider-card.selected {
  border-color: var(--ink);
  box-shadow: var(--ring);
}

.provider-head {
  display: flex;
  align-items: center;
  gap: 13px;
}

.provider-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 38px;
  height: 38px;
  flex-shrink: 0;
  border-radius: 11px;
  background: var(--surface-2);
  border: 1px solid var(--border);
  color: var(--ink-2);
}

.provider-title-wrap {
  display: flex;
  flex-direction: column;
  gap: 1px;
  flex: 1;
}

.provider-title {
  font-size: 14.5px;
  font-weight: 650;
  color: var(--ink);
}

.provider-desc {
  font-size: 12.5px;
  color: var(--ink-2);
}

.radio {
  width: 17px;
  height: 17px;
  flex-shrink: 0;
  border: 1.5px solid var(--border-strong);
  border-radius: 999px;
  transition: border-color 0.12s, box-shadow 0.12s;
}

.radio.on {
  border-color: var(--ink);
  box-shadow: inset 0 0 0 4px var(--ink);
}

.provider-status {
  display: flex;
  align-items: center;
  gap: 7px;
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px solid var(--border);
  font-size: 12.5px;
  font-weight: 550;
}

.status-dot {
  width: 7px;
  height: 7px;
  border-radius: 999px;
  background: currentColor;
}

.provider-status.ok {
  color: var(--green);
}

.provider-status.warn {
  color: var(--amber);
}

.provider-status.bad {
  color: var(--red);
}

.provider-status.muted {
  color: var(--ink-3);
}

.openrouter-config {
  margin-top: 12px;
  padding: 18px;
}

.openrouter-config .field:last-child {
  margin-bottom: 0;
}

.key-row {
  display: flex;
  gap: 8px;
}

.hint a {
  color: var(--ink-2);
  font-weight: 600;
}

.test-row {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-top: 18px;
}

.test-ok {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 13px;
  font-weight: 600;
  color: var(--green);
}

.test-fail {
  font-size: 13px;
  color: var(--red);
}

.spin {
  animation: spin 0.9s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
</style>
