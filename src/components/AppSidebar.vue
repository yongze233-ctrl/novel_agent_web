<script setup>
import { useRoute } from 'vue-router'

const route = useRoute()
defineProps(['isDark'])

const navItems = [
  {
    name: '创作大厅',
    path: '/studio',
    icon: 'home',
    caption: '作品与状态',
  },
  {
    name: '灵感孵化器',
    path: '/creation',
    icon: 'spark',
    caption: '设定与策略',
  },
  {
    name: '写作观测站',
    path: '/observation',
    icon: 'pulse',
    caption: '日志与正文',
  },
]
</script>

<template>
  <aside :class="[
    'border-b px-4 py-4 lg:min-h-screen lg:border-b-0 lg:border-r lg:px-5 lg:py-6',
    isDark 
      ? 'border-white/10 bg-dark-card/95' 
      : 'border-light-card-border bg-light-card/95'
  ]">
    <RouterLink to="/studio" class="focus-ring flex items-center gap-3 rounded-lg p-2 lg:hidden">
      <div :class="[
        'grid h-10 w-10 place-items-center rounded-lg',
        isDark ? 'bg-dark-primary text-[#07100d]' : 'bg-light-primary text-white'
      ]">
        <svg viewBox="0 0 24 24" class="h-6 w-6" fill="none" aria-hidden="true">
          <path d="M5 4h9.5A4.5 4.5 0 0 1 19 8.5V20H8.5A3.5 3.5 0 0 1 5 16.5V4Z" stroke="currentColor" stroke-width="2" />
          <path d="M9 8h5M9 12h6M9 16h4" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
        </svg>
      </div>
      <div>
        <p class="text-base font-semibold leading-5">Novel Agent</p>
        <p :class="[
          'text-xs',
          isDark ? 'text-dark-muted' : 'text-light-muted'
        ]">AI 协同创作平台</p>
      </div>
    </RouterLink>

    <nav class="mt-5 grid gap-2 lg:mt-8">
      <RouterLink
        v-for="item in navItems"
        :key="item.path"
        :to="item.path"
        class="focus-ring group flex items-center gap-3 rounded-lg border border-transparent px-3 py-3 text-sm transition"
        :class="[
          route.path === item.path 
            ? (isDark 
                ? 'border-dark-primary/40 bg-dark-primary/10 text-white' 
                : 'border-light-primary/40 bg-light-primary/10 text-light-foreground')
            : (isDark 
                ? 'text-dark-muted hover:border-white/10 hover:bg-white/[0.04]' 
                : 'text-light-muted hover:border-black/10 hover:bg-black/[0.04]')
        ]"
      >
        <span :class="[
          'grid h-9 w-9 shrink-0 place-items-center rounded-md',
          isDark ? 'bg-white/[0.06] text-dark-primary' : 'bg-black/[0.06] text-light-primary'
        ]">
          <svg v-if="item.icon === 'home'" viewBox="0 0 24 24" class="h-5 w-5" fill="none" aria-hidden="true">
            <path d="M4 10.5 12 4l8 6.5V20H5a1 1 0 0 1-1-1v-8.5Z" stroke="currentColor" stroke-width="2" stroke-linejoin="round" />
            <path d="M9 20v-6h6v6" stroke="currentColor" stroke-width="2" stroke-linejoin="round" />
          </svg>
          <svg v-else-if="item.icon === 'spark'" viewBox="0 0 24 24" class="h-5 w-5" fill="none" aria-hidden="true">
            <path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z" stroke="currentColor" stroke-width="2" stroke-linejoin="round" />
            <path d="m18 15 .8 2.2L21 18l-2.2.8L18 21l-.8-2.2L15 18l2.2-.8L18 15Z" stroke="currentColor" stroke-width="2" stroke-linejoin="round" />
          </svg>
          <svg v-else viewBox="0 0 24 24" class="h-5 w-5" fill="none" aria-hidden="true">
            <path d="M4 13h3l2-6 4 12 2.5-6H20" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </span>
        <span class="min-w-0">
          <span class="block font-medium leading-5">{{ item.name }}</span>
          <span :class="[
            'block truncate text-xs',
            isDark ? 'text-dark-muted' : 'text-light-muted'
          ]">{{ item.caption }}</span>
        </span>
      </RouterLink>
    </nav>
  </aside>
</template>
