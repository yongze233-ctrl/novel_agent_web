<script setup>
import { computed, inject, ref } from 'vue'
import { RouterLink, useRoute } from 'vue-router'

const isDark = inject('theme-is-dark', true)
const route = useRoute()
const mobileMenuOpen = ref(false)

const navItems = [
  {
    name: '首页',
    path: '/',
    description: '产品介绍',
  },
  {
    name: '订阅',
    path: '/subscription',
    description: '套餐与权益',
  },
  {
    name: '文档',
    path: '/docs',
    description: '使用说明',
  },
]

const emit = defineEmits(['toggleTheme'])

const mainButtonConfig = computed(() => {
  if (route.name === 'home') {
    return {
      text: '新建小说',
      link: '/creation',
    }
  }

  if (route.name === 'creation' || route.name === 'observation') {
    return {
      text: '创作大厅',
      link: '/studio',
    }
  }

  return {
    text: '立即开始',
    link: '/studio',
  }
})

function toggleMobileMenu() {
  mobileMenuOpen.value = !mobileMenuOpen.value
}
</script>

<template>
  <header
    :class="[
      'sticky top-0 z-50 border-b backdrop-blur supports-backdrop-blur:bg-white/60',
      isDark
        ? 'border-white/10 bg-white/[0.045] supports-backdrop-blur:bg-black/60'
        : 'border-black/10 bg-white/95 supports-backdrop-blur:bg-white/60',
    ]"
  >
    <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <div class="flex h-16 items-center justify-between">
        <div class="relative flex flex-1 items-center justify-center">
          <RouterLink
            to="/"
            class="focus-ring absolute left-0 flex items-center gap-3 rounded-lg p-1"
            :class="isDark ? 'text-white' : 'text-[#0d0d0d]'"
          >
            <div
              :class="[
                'grid h-8 w-8 place-items-center rounded-lg',
                isDark ? 'bg-[#49dcb1] text-[#07100d]' : 'bg-emerald-600 text-white',
              ]"
            >
              <svg viewBox="0 0 24 24" class="h-5 w-5" fill="none" aria-hidden="true">
                <path
                  d="M5 4h9.5A4.5 4.5 0 0 1 19 8.5V20H8.5A3.5 3.5 0 0 1 5 16.5V4Z"
                  stroke="currentColor"
                  stroke-width="2"
                />
                <path
                  d="M9 8h5M9 12h6M9 16h4"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                />
              </svg>
            </div>
            <div class="hidden sm:block">
              <p class="text-base font-semibold leading-5">Novel Agent</p>
              <p :class="['text-xs', isDark ? 'text-[#8893a3]' : 'text-gray-600']">AI 协同创作平台</p>
            </div>
          </RouterLink>

          <nav class="hidden items-center justify-center space-x-4 md:flex">
            <RouterLink
              v-for="item in navItems"
              :key="item.path"
              :to="item.path"
              class="focus-ring group relative rounded-lg px-5 py-3 text-lg font-medium transition"
              :class="[
                isDark ? 'text-[#8893a3] hover:text-white' : 'text-gray-600 hover:text-[#0d0d0d]',
                route.path === item.path ? (isDark ? 'text-white' : 'text-[#0d0d0d]') : '',
              ]"
            >
              <span class="relative z-10">{{ item.name }}</span>
              <span
                class="absolute bottom-1 left-1 right-1 h-0.5 rounded-full opacity-0 transition-opacity group-hover:opacity-100"
                :class="isDark ? 'bg-[#49dcb1]' : 'bg-emerald-500'"
              ></span>
              <span
                v-if="route.path === item.path"
                class="absolute bottom-1 left-1 right-1 h-0.5 rounded-full"
                :class="isDark ? 'bg-[#49dcb1]' : 'bg-emerald-500'"
              ></span>
            </RouterLink>
          </nav>
        </div>

        <div class="flex items-center gap-2">
          <button
            type="button"
            @click="emit('toggleTheme')"
            :class="[
              'focus-ring grid h-9 w-9 place-items-center rounded-lg border transition',
              isDark
                ? 'border-white/10 bg-white/[0.04] text-[#8fc5ff] hover:bg-white/[0.08]'
                : 'border-black/10 bg-black/[0.04] text-blue-600 hover:bg-black/[0.08]',
            ]"
            :title="isDark ? '切换到浅色模式' : '切换到深色模式'"
          >
            <svg v-if="isDark" viewBox="0 0 24 24" class="h-4 w-4" fill="none" aria-hidden="true">
              <path
                d="M12 3V2m0 20v-1m9-9h1M2 12h1m15.5-6.5.7-.7M5.8 18.2l.7-.7m0-11.4-.7-.7M18.2 18.2l-.7-.7M12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10Z"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
            </svg>
            <svg v-else viewBox="0 0 24 24" class="h-4 w-4" fill="none" aria-hidden="true">
              <path
                d="M12 18a6 6 0 1 0 0-12 6 6 0 0 0 0 12Zm-5-8.5h10M7 12h10"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
              />
            </svg>
          </button>

          <RouterLink
            v-if="route.name !== 'login'"
            to="/login"
            :class="[
              'focus-ring hidden h-9 items-center rounded-lg border px-4 text-sm font-medium transition sm:inline-flex',
              isDark
                ? 'border-white/10 bg-white/[0.04] text-white hover:bg-white/[0.08]'
                : 'border-black/10 bg-black/[0.04] text-black hover:bg-black/[0.08]',
            ]"
          >
            登录
          </RouterLink>

          <RouterLink
            :to="mainButtonConfig.link"
            :class="[
              'focus-ring inline-flex h-9 items-center rounded-lg px-4 text-sm font-medium transition',
              isDark
                ? 'bg-[#49dcb1] text-[#07100d] hover:bg-[#77f0cf]'
                : 'bg-emerald-600 text-white hover:bg-emerald-700',
            ]"
          >
            {{ mainButtonConfig.text }}
          </RouterLink>

          <button
            type="button"
            :class="[
              'focus-ring grid h-9 w-9 place-items-center rounded-lg border md:hidden',
              isDark
                ? 'border-white/10 bg-white/[0.04] text-white'
                : 'border-black/10 bg-black/[0.04] text-black',
            ]"
            @click="toggleMobileMenu"
          >
            <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
        </div>
      </div>

      <div v-if="mobileMenuOpen" class="border-t md:hidden" :class="isDark ? 'border-white/10' : 'border-black/10'">
        <div class="space-y-1 py-3">
          <RouterLink
            v-for="item in navItems"
            :key="item.path"
            :to="item.path"
            class="focus-ring block rounded-lg px-3 py-3 text-lg font-medium transition"
            :class="[
              route.path === item.path
                ? (isDark ? 'bg-white/[0.08] text-white' : 'bg-black/[0.08] text-[#0d0d0d]')
                : (isDark ? 'text-[#8893a3] hover:bg-white/[0.04] hover:text-white' : 'text-gray-600 hover:bg-black/[0.04] hover:text-[#0d0d0d]'),
            ]"
            @click="toggleMobileMenu"
          >
            <div class="font-medium">{{ item.name }}</div>
            <div class="text-xs opacity-70">{{ item.description }}</div>
          </RouterLink>

          <RouterLink
            v-if="route.name !== 'login'"
            to="/login"
            class="focus-ring block rounded-lg px-3 py-3 text-lg font-medium transition"
            :class="[
              isDark ? 'text-[#8893a3] hover:bg-white/[0.04] hover:text-white' : 'text-gray-600 hover:bg-black/[0.04] hover:text-[#0d0d0d]',
            ]"
            @click="toggleMobileMenu"
          >
            <div class="font-medium">登录</div>
            <div class="text-xs opacity-70">访问创作平台</div>
          </RouterLink>
        </div>
      </div>
    </div>
  </header>
</template>
