import { createRouter, createWebHashHistory } from 'vue-router'

const router = createRouter({
  // hash history: funciona em qualquer hospedagem estática e até via file://
  history: createWebHashHistory(),
  routes: [
    {
      path: '/',
      name: 'dashboard',
      component: () => import('@/views/DashboardView.vue'),
    },
    {
      path: '/conversas',
      name: 'conversations',
      component: () => import('@/views/ConversationsView.vue'),
    },
    {
      path: '/conversas/:id',
      name: 'chat',
      component: () => import('@/views/ChatView.vue'),
    },
    {
      path: '/produtos',
      name: 'products',
      component: () => import('@/views/ProductsView.vue'),
    },
    {
      path: '/produtos/:id',
      name: 'product-detail',
      component: () => import('@/views/ProductDetailView.vue'),
    },
    {
      path: '/vendedores',
      name: 'sellers',
      component: () => import('@/views/SellersView.vue'),
    },
    {
      path: '/config',
      name: 'settings',
      component: () => import('@/views/SettingsView.vue'),
    },
    {
      path: '/:pathMatch(.*)*',
      redirect: '/',
    },
  ],
})

export default router
