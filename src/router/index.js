import { createRouter, createWebHistory } from 'vue-router'

import CreationView from '@/views/CreationView.vue'
import HomeView from '@/views/HomeView.vue'
import ObservationView from '@/views/ObservationView.vue'
import LoginView from '@/views/LoginView.vue'
import LandingView from '@/views/LandingView.vue'
import { useStudioStore } from '@/stores/studio'
import { isAuthenticated, resolveAuthRedirect } from '@/utils/auth'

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
      meta: {
        requiresAuth: true,
      },
    },
    {
      path: '/creation',
      name: 'creation',
      component: CreationView,
      meta: {
        requiresAuth: true,
      },
    },
    {
      path: '/observation',
      name: 'observation',
      component: ObservationView,
      meta: {
        requiresAuth: true,
        requiresProject: true,
      },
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

router.beforeEach(async (to) => {
  if (to.name === 'login' && isAuthenticated()) {
    return resolveAuthRedirect(to.query.redirect)
  }

  if (to.meta.requiresAuth && !isAuthenticated()) {
    return {
      name: 'login',
      query: {
        redirect: to.fullPath,
      },
    }
  }

  if (!to.meta.requiresProject) {
    return true
  }

  const studio = useStudioStore()

  if (!studio.project?.projectRoot) {
    await studio.loadHome()
  }

  if (!studio.project?.projectRoot) {
    return {
      name: 'home',
    }
  }

  return true
})

export default router
