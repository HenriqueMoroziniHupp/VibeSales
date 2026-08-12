<script setup lang="ts">
import { computed, shallowRef } from 'vue'
import { Download, RefreshCw, Share, WifiOff } from 'lucide-vue-next'
import { usePwa } from '@/composables/usePwa'

const { canInstall, hasUpdate, install, isOnline, needsIosInstallGuide, refresh } = usePwa()
const showIosGuide = shallowRef(false)
const dismissed = shallowRef(false)
const isVisible = computed(() => !dismissed.value && (hasUpdate.value || !isOnline.value || canInstall.value || needsIosInstallGuide.value))

function dismiss() {
  dismissed.value = true
}
</script>

<template>
  <Transition name="pwa-slide">
    <div v-if="isVisible" class="pwa-status-backdrop" @pointerdown.self="dismiss">
      <section class="pwa-status" aria-live="polite">
        <div v-if="hasUpdate" class="pwa-status-copy">
          <strong>Atualização disponível</strong>
          <span>Uma versão mais recente está pronta.</span>
        </div>
        <div v-else-if="!isOnline" class="pwa-status-copy">
          <WifiOff :size="16" aria-hidden="true" />
          <span>Você está offline. Seus dados locais continuam disponíveis.</span>
        </div>
        <div v-else-if="needsIosInstallGuide && showIosGuide" class="pwa-status-copy">
          <Share :size="16" aria-hidden="true" />
          <span>No Safari, toque em Compartilhar e depois em “Adicionar à Tela de Início”.</span>
        </div>
        <div v-else-if="needsIosInstallGuide" class="pwa-status-copy">
          <Download :size="16" aria-hidden="true" />
          <span>Adicione à Tela de Início.</span>
        </div>
        <div v-else class="pwa-status-copy">
          <Download :size="16" aria-hidden="true" />
          <span>Instalar o VibeSales</span>
        </div>

        <button v-if="hasUpdate" type="button" class="pwa-status-action" @click="refresh">
          <RefreshCw :size="15" aria-hidden="true" /> Atualizar
        </button>
        <button v-else-if="canInstall" type="button" class="pwa-status-action" @click="install">
          Instalar
        </button>
        <button v-else-if="needsIosInstallGuide" type="button" class="pwa-status-action" @click="showIosGuide = !showIosGuide">
          Como instalar
        </button>
      </section>
    </div>
  </Transition>
</template>

<style scoped>
.pwa-status-backdrop {
  display: grid;
  position: fixed;
  inset: 0;
  place-items: end center;
  padding: 20px;
  pointer-events: auto;
  z-index: 60;
}

@media (max-width: 768px) {
  .pwa-status-backdrop {
    padding-bottom: calc(var(--bottom-nav-height) + env(safe-area-inset-bottom) + 16px);
  }
}

.pwa-status {
  display: flex;
  align-items: center;
  gap: 12px;
  width: min(390px, 100%);
  padding: 11px 11px 11px 14px;
  border: 1px solid rgb(255 255 255 / 0.16);
  border-radius: 14px;
  background: rgb(28 25 23 / 0.96);
  box-shadow: 0 14px 34px rgb(28 25 23 / 0.25);
  color: #fff;
  z-index: 60;
}

.pwa-status-copy {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
  font-size: 12px;
  line-height: 1.35;
}

.pwa-status-copy strong,
.pwa-status-copy span { display: block; }
.pwa-status-copy strong { font-size: 12.5px; }
.pwa-status-copy span { color: rgb(255 255 255 / 0.72); }

.pwa-status-action {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  flex: none;
  padding: 7px 9px;
  border-radius: 8px;
  margin-left: auto;
  background: #34d399;
  color: #102a23;
  font: inherit;
  font-size: 12px;
  font-weight: 750;
  cursor: pointer;
}

.pwa-status-action:focus-visible { outline: 2px solid #fff; outline-offset: 2px; }
.pwa-slide-enter-active, .pwa-slide-leave-active { transition: opacity .2s; }
.pwa-slide-enter-active .pwa-status, .pwa-slide-leave-active .pwa-status { transition: transform .2s, opacity .2s; }
.pwa-slide-enter-from, .pwa-slide-leave-to { opacity: 0; }
.pwa-slide-enter-from .pwa-status, .pwa-slide-leave-to .pwa-status { opacity: 0; transform: scale(.97); }
</style>
