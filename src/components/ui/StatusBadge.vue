<script setup lang="ts">
import { computed } from 'vue'
import type { ConversationStatus } from '@/types'
import { statusMeta } from '@/utils/channels'

const props = defineProps<{ status: ConversationStatus }>()

const meta = computed(() => statusMeta(props.status))
</script>

<template>
  <span class="badge" :style="{ color: meta.color, background: meta.bg }">
    <span class="dot" :style="{ background: meta.dot }" />
    {{ meta.label }}
  </span>
</template>

<style scoped>
.dot {
  width: 6px;
  height: 6px;
  border-radius: 999px;
}
</style>
