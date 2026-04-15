import { createRouter, createWebHistory } from 'vue-router'

import CreationView from '@/views/CreationView.vue'
import HomeView from '@/views/HomeView.vue'
import ObservationView from '@/views/ObservationView.vue'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      name: 'home',
      component: HomeView,
    },
    {
      path: '/creation',
      name: 'creation',
      component: CreationView,
    },
    {
      path: '/observation',
      name: 'observation',
      component: ObservationView,
    },
  ],
})

export default router
