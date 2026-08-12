<script setup lang="ts">
import { computed } from 'vue'
import type { Channel } from '@/types'
import { channelMeta } from '@/utils/channels'

const props = defineProps<{ channel: Channel }>()

const meta = computed(() => channelMeta(props.channel))
</script>

<template>
  <span class="badge" :style="{ color: meta.color, background: meta.bg }">
    {{ meta.label }}
  </span>
</template>
