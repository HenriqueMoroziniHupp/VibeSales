<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, shallowRef, useTemplateRef } from 'vue'
import { Check, ChevronDown, Chrome, Download, Eye, EyeOff, Globe, Loader2, Share, X } from 'lucide-vue-next'
import { useSettingsStore } from '@/stores/settings'
import { usePwa } from '@/composables/usePwa'
import {
  chromeAiAvailability,
  isChromeAiSupported,
  type ChromeAiAvailability,
} from '@/services/ai/chromeAi'
import { AiError, testProvider } from '@/services/ai'

const settingsStore = useSettingsStore()
const settings = computed(() => settingsStore.settings)
const { canInstall, install, needsIosInstallGuide } = usePwa()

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

const modelMenuOpen = shallowRef(false)
const modelMenuPlacement = shallowRef<'down' | 'up'>('down')
const modelCombobox = useTemplateRef<HTMLDivElement>('modelCombobox')
const filteredModelSuggestions = computed(() => {
  const query = settings.value.openRouterModel.trim().toLowerCase()
  return MODEL_SUGGESTIONS.filter((model) => model.toLowerCase().includes(query))
})

function selectSuggestedModel(model: string) {
  settings.value.openRouterModel = model
  modelMenuOpen.value = false
}

async function openModelMenu() {
  modelMenuOpen.value = true
  await nextTick()

  const rect = modelCombobox.value?.getBoundingClientRect()
  if (!rect) return

  const spaceBelow = window.innerHeight - rect.bottom - 8
  const spaceAbove = rect.top - 8
  modelMenuPlacement.value = spaceBelow < 220 && spaceAbove > spaceBelow ? 'up' : 'down'
}

function toggleModelMenu() {
  if (modelMenuOpen.value) {
    modelMenuOpen.value = false
    return
  }
  void openModelMenu()
}

function closeModelMenu(event: PointerEvent) {
  const target = event.target
  if (target instanceof Node && !modelCombobox.value?.contains(target)) {
    modelMenuOpen.value = false
  }
}

onMounted(() => document.addEventListener('pointerdown', closeModelMenu))
function repositionModelMenu() {
  if (modelMenuOpen.value) void openModelMenu()
}

onMounted(() => {
  window.addEventListener('resize', repositionModelMenu)
  window.addEventListener('scroll', repositionModelMenu, true)
})

onBeforeUnmount(() => {
  document.removeEventListener('pointerdown', closeModelMenu)
  window.removeEventListener('resize', repositionModelMenu)
  window.removeEventListener('scroll', repositionModelMenu, true)
})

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

    <section v-if="canInstall || needsIosInstallGuide" class="card install-card">
      <div class="install-icon"><Download :size="18" /></div>
      <div class="install-copy">
        <h2 class="install-title">Instalar app</h2>
        <p v-if="canInstall" class="install-description">Abra o VibeSales direto da sua tela inicial.</p>
        <p v-else class="install-description">No Safari, use Compartilhar e “Adicionar à Tela de Início”.</p>
      </div>
      <button v-if="canInstall" type="button" class="btn btn-primary install-action" @click="install">
        <Download :size="15" /> Instalar
      </button>
      <Share v-else :size="18" class="install-share" aria-hidden="true" />
    </section>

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
        <div ref="modelCombobox" class="model-combobox" :class="{ open: modelMenuOpen }">
          <input
            id="or-model"
            v-model="settings.openRouterModel"
            class="model-combobox-input"
            placeholder="Digite um modelo personalizado"
            spellcheck="false"
            role="combobox"
            aria-controls="model-suggestions"
            :aria-expanded="modelMenuOpen"
            @focus="openModelMenu"
            @keydown.escape="modelMenuOpen = false"
          />
          <button
            v-if="settings.openRouterModel"
            type="button"
            class="model-combobox-clear"
            aria-label="Limpar modelo"
            @click="settings.openRouterModel = ''"
          >
            <X :size="15" />
          </button>
          <button
            type="button"
            class="model-combobox-toggle"
            aria-label="Exibir modelos sugeridos"
            :aria-expanded="modelMenuOpen"
            @click="toggleModelMenu"
          >
            <ChevronDown :size="16" />
          </button>
          <div
            v-if="modelMenuOpen"
            id="model-suggestions"
            class="model-combobox-menu"
            :class="{ 'model-combobox-menu-up': modelMenuPlacement === 'up' }"
            role="listbox"
          >
            <button
              v-for="model in filteredModelSuggestions"
              :key="model"
              type="button"
              class="model-combobox-option"
              role="option"
              @click="selectSuggestedModel(model)"
            >
              {{ model }}
            </button>
            <span v-if="!filteredModelSuggestions.length" class="model-combobox-empty">
              Nenhuma sugestão encontrada
            </span>
          </div>
        </div>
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

.install-card {
  display: flex;
  align-items: center;
  gap: 13px;
  margin-bottom: 16px;
  padding: 15px 16px;
}

.install-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 38px;
  height: 38px;
  flex: none;
  border-radius: 11px;
  background: var(--green-soft);
  color: var(--green);
}

.install-copy { min-width: 0; flex: 1; }
.install-title { font-size: 14px; font-weight: 700; }
.install-description { margin-top: 1px; color: var(--ink-2); font-size: 12.5px; }
.install-action { flex: none; }
.install-share { flex: none; color: var(--ink-3); }

@media (max-width: 480px) {
  .install-card { align-items: flex-start; flex-wrap: wrap; }
  .install-copy { min-width: calc(100% - 51px); }
  .install-action { width: 100%; }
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

.model-combobox {
  position: relative;
  display: flex;
  align-items: center;
  border: 1px solid var(--border-strong);
  border-radius: var(--radius-sm);
  background: var(--surface);
  transition: border-color 0.15s, box-shadow 0.15s;
}

.model-combobox:focus-within,
.model-combobox.open {
  border-color: var(--ink-2);
  box-shadow: var(--ring);
}

.model-combobox-input {
  width: 100%;
  min-width: 0;
  padding: 9px 70px 9px 12px;
  border: none;
  outline: none;
  background: transparent;
  color: var(--ink);
  font: inherit;
}

.model-combobox-input::placeholder {
  color: var(--ink-3);
}

.model-combobox-toggle {
  position: absolute;
  right: 4px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  border: none;
  border-radius: 6px;
  background: transparent;
  color: var(--ink-3);
  cursor: pointer;
}

.model-combobox-clear {
  position: absolute;
  right: 36px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 26px;
  height: 30px;
  border: none;
  border-radius: 6px;
  background: transparent;
  color: var(--ink-3);
  cursor: pointer;
}

.model-combobox-clear:hover {
  background: var(--surface-2);
  color: var(--ink);
}

.model-combobox-toggle:hover {
  background: var(--surface-2);
  color: var(--ink);
}

.model-combobox-menu {
  position: absolute;
  z-index: 30;
  top: calc(100% + 5px);
  right: 0;
  left: 0;
  max-height: 220px;
  overflow-y: auto;
  padding: 4px;
  border: 1px solid var(--border-strong);
  border-radius: var(--radius-sm);
  background: var(--surface);
  box-shadow: var(--shadow-md, 0 8px 24px rgb(28 25 23 / 0.12));
}

.model-combobox-menu-up {
  top: auto;
  bottom: calc(100% + 5px);
}

.model-combobox-option {
  display: block;
  width: 100%;
  padding: 9px 10px;
  border: none;
  border-radius: 6px;
  background: transparent;
  color: var(--ink);
  font: inherit;
  font-size: 13px;
  text-align: left;
  cursor: pointer;
}

.model-combobox-option:hover {
  background: var(--surface-2);
}

.model-combobox-empty {
  display: block;
  padding: 9px 10px;
  color: var(--ink-3);
  font-size: 13px;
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
