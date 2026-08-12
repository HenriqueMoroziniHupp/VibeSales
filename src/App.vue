<script setup lang="ts">
import AppSidebar from '@/components/layout/AppSidebar.vue'
import BottomNav from '@/components/layout/BottomNav.vue'
import PwaStatus from '@/components/layout/PwaStatus.vue'
</script>

<template>
  <div class="app">
    <AppSidebar />
    <main class="app-main">
      <Transition name="fade" mode="out-in">
        <RouterView :key="$route.path" />
      </Transition>
    </main>
    <BottomNav />
    <PwaStatus />
  </div>
</template>

<style scoped>
.app {
  display: flex;
  min-height: 100dvh;
  height: 100dvh;
}

.app-main {
  flex: 1;
  min-width: 0;
  overflow-y: auto;
  overflow-x: hidden;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
