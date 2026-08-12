<script setup lang="ts">
import { computed } from 'vue'
import {
  LayoutDashboard,
  MessagesSquare,
  Package,
  Settings,
  Users,
  Zap,
} from 'lucide-vue-next'
import { useSettingsStore } from '@/stores/settings'

const settingsStore = useSettingsStore()

const navItems = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, exact: true },
  { to: '/conversas', label: 'Conversas', icon: MessagesSquare, exact: false },
  { to: '/produtos', label: 'Produtos', icon: Package, exact: false },
  { to: '/vendedores', label: 'Vendedores', icon: Users, exact: false },
]

const providerLabel = computed(() =>
  settingsStore.settings.provider === 'chrome' ? 'Chrome' : 'OpenRouter',
)
</script>

<template>
  <aside class="sidebar">
    <RouterLink to="/" class="brand">
      <span class="brand-mark"><Zap :size="15" stroke-width="2.5" /></span>
      <span class="brand-name">VibeSales</span>
    </RouterLink>

    <nav class="nav">
      <RouterLink
        v-for="item in navItems"
        :key="item.to"
        :to="item.to"
        class="nav-item"
        :class="{ exact: item.exact }"
      >
        <component :is="item.icon" :size="17" stroke-width="2" class="nav-icon" />
        {{ item.label }}
      </RouterLink>
    </nav>

    <div class="sidebar-footer">
      <RouterLink to="/config" class="nav-item">
        <Settings :size="17" stroke-width="2" class="nav-icon" />
        Configurações
        <span class="provider-chip">{{ providerLabel }}</span>
      </RouterLink>
    </div>
  </aside>
</template>

<style scoped>
.sidebar {
  display: flex;
  flex-direction: column;
  width: 224px;
  flex-shrink: 0;
  padding: 20px 12px 14px;
  background: var(--surface);
  border-right: 1px solid var(--border);
}

@media (max-width: 768px) {
  .sidebar {
    display: none;
  }
}

.brand {
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 4px 10px 18px;
  text-decoration: none;
}

.brand-mark {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 26px;
  height: 26px;
  border-radius: 8px;
  background: var(--primary);
  color: #34d399;
}

.brand-name {
  font-size: 15.5px;
  font-weight: 700;
  letter-spacing: -0.02em;
}

.nav {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 10px;
  border-radius: var(--radius-sm);
  font-size: 13.5px;
  font-weight: 500;
  color: var(--ink-2);
  text-decoration: none;
  transition: background-color 0.12s, color 0.12s;
}

.nav-item:hover {
  background: rgb(28 25 23 / 0.05);
  color: var(--ink);
}

.nav-icon {
  color: var(--ink-3);
  transition: color 0.12s;
}

/* rota ativa: itens não-exatos usam router-link-active (cobre /conversas/:id) */
.nav-item:not(.exact).router-link-active,
.nav-item.exact.router-link-exact-active {
  background: rgb(28 25 23 / 0.07);
  color: var(--ink);
  font-weight: 600;
}

.nav-item:not(.exact).router-link-active .nav-icon,
.nav-item.exact.router-link-exact-active .nav-icon {
  color: var(--ink);
}

.sidebar-footer {
  margin-top: auto;
  padding-top: 12px;
  border-top: 1px solid var(--border);
}

.provider-chip {
  margin-left: auto;
  padding: 1.5px 7px;
  border-radius: 999px;
  background: var(--surface-2);
  border: 1px solid var(--border);
  font-size: 10.5px;
  font-weight: 600;
  color: var(--ink-3);
}
</style>
