<script setup lang="ts">
import {
  LayoutDashboard,
  MessagesSquare,
  Package,
  Settings,
  Users,
} from 'lucide-vue-next'

const navItems = [
  { to: '/', label: 'Início', icon: LayoutDashboard, exact: true },
  { to: '/conversas', label: 'Conversas', icon: MessagesSquare, exact: false },
  { to: '/produtos', label: 'Produtos', icon: Package, exact: false },
  { to: '/vendedores', label: 'Vendedores', icon: Users, exact: false },
  { to: '/config', label: 'Config', icon: Settings, exact: false },
]
</script>

<template>
  <nav class="bottom-nav">
    <RouterLink
      v-for="item in navItems"
      :key="item.to"
      :to="item.to"
      class="bottom-nav-item"
      :class="{ exact: item.exact }"
    >
      <component :is="item.icon" :size="20" stroke-width="2" class="bottom-nav-icon" />
      <span class="bottom-nav-label">{{ item.label }}</span>
    </RouterLink>
  </nav>
</template>

<style scoped>
.bottom-nav {
  display: none;
}

@media (max-width: 768px) {
  .bottom-nav {
    display: flex;
    align-items: stretch;
    justify-content: space-around;
    position: fixed;
    left: 0;
    right: 0;
    bottom: 0;
    height: var(--bottom-nav-height);
    padding-bottom: env(safe-area-inset-bottom);
    background: var(--surface);
    border-top: 1px solid var(--border);
    z-index: 20;
  }
}

.bottom-nav-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
  flex: 1;
  min-width: 0;
  padding: 6px 4px;
  color: var(--ink-3);
  text-decoration: none;
}

.bottom-nav-icon {
  color: inherit;
  transition: color 0.12s;
}

.bottom-nav-label {
  font-size: 10.5px;
  font-weight: 500;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 100%;
}

.bottom-nav-item:not(.exact).router-link-active,
.bottom-nav-item.exact.router-link-exact-active {
  color: var(--ink);
}

.bottom-nav-item:not(.exact).router-link-active .bottom-nav-label,
.bottom-nav-item.exact.router-link-exact-active .bottom-nav-label {
  font-weight: 700;
}
</style>
