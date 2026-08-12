<script setup lang="ts">
import { Square } from 'lucide-vue-next'

defineProps<{
  text: string
  /** Progresso (0-1) do download do modelo do Chrome, se em andamento */
  downloadProgress: number | null
}>()

const emit = defineEmits<{ stop: [] }>()
</script>

<template>
  <div class="generating">
    <div class="bubble-wrap">
      <div class="bubble">
        <template v-if="downloadProgress !== null">
          <span class="download-info">
            Baixando o modelo de IA do Chrome… {{ Math.round(downloadProgress * 100) }}%
          </span>
        </template>
        <template v-else-if="text">{{ text }}<span class="cursor" /></template>
        <span v-else class="typing">
          <span class="typing-dot" /><span class="typing-dot" /><span class="typing-dot" />
        </span>
      </div>
      <div class="meta">
        <button type="button" class="stop-btn" @click="emit('stop')">
          <Square :size="10" fill="currentColor" /> Parar
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.generating {
  display: flex;
  justify-content: flex-end;
}

.bubble-wrap {
  max-width: min(72%, 560px);
}

.bubble {
  padding: 10px 14px;
  border-radius: 16px;
  border-bottom-right-radius: 6px;
  background: var(--primary);
  color: #f5f5f4;
  font-size: 14px;
  line-height: 1.55;
  white-space: pre-wrap;
  overflow-wrap: break-word;
}

.download-info {
  font-size: 13px;
  color: #d6d3d1;
}

.cursor {
  display: inline-block;
  width: 7px;
  height: 15px;
  margin-left: 2px;
  vertical-align: text-bottom;
  background: #a8a29e;
  animation: blink 0.9s steps(2) infinite;
}

@keyframes blink {
  50% {
    opacity: 0;
  }
}

.typing {
  display: inline-flex;
  gap: 4px;
  padding: 4px 2px;
}

.typing-dot {
  width: 6px;
  height: 6px;
  border-radius: 999px;
  background: #a8a29e;
  animation: bounce 1.2s ease-in-out infinite;
}

.typing-dot:nth-child(2) {
  animation-delay: 0.15s;
}

.typing-dot:nth-child(3) {
  animation-delay: 0.3s;
}

@keyframes bounce {
  0%,
  60%,
  100% {
    transform: translateY(0);
    opacity: 0.5;
  }
  30% {
    transform: translateY(-4px);
    opacity: 1;
  }
}

.meta {
  display: flex;
  justify-content: flex-end;
  margin-top: 4px;
  padding: 0 4px;
}

.stop-btn {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 2.5px 9px;
  border: 1px solid var(--border-strong);
  border-radius: 999px;
  background: var(--surface);
  font-size: 11.5px;
  font-weight: 600;
  color: var(--ink-2);
  cursor: pointer;
}

.stop-btn:hover {
  background: var(--red-soft);
  border-color: var(--red);
  color: var(--red);
}
</style>
