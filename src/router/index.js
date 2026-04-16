import { createRouter, createWebHistory } from 'vue-router'

import CreationView from '@/views/CreationView.vue'
import HomeView from '@/views/HomeView.vue'
import ObservationView from '@/views/ObservationView.vue'
import LoginView from '@/views/LoginView.vue'
import LandingView from '@/views/LandingView.vue'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      name: 'landing',
      component: LandingView,
    },
    {
      path: '/studio',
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
    {
      path: '/login',
      name: 'login',
      component: LoginView,
    },
    {
      path: '/subscription',
      name: 'subscription',
      component: () => import('@/views/SubscriptionView.vue'),
    },
    {
      path: '/docs',
      name: 'docs',
      component: () => import('@/views/DocsView.vue'),
    },
  ],
})

export default router