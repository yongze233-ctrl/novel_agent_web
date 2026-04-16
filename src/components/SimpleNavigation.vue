<script setup>
import { inject } from 'vue'
import { RouterLink } from 'vue-router'

const isDark = inject('theme-is-dark', true)

const emit = defineEmits(['toggleTheme'])
</script>

<template>
  <header :class="[
    'sticky top-0 z-50 border-b backdrop-blur supports-backdrop-blur:bg-white/60',
    isDark 
      ? 'border-white/10 bg-white/[0.045] supports-backdrop-blur:bg-black/60' 
      : 'border-black/10 bg-white/95 supports-backdrop-blur:bg-white/60'
  ]">
    <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <div class="flex h-16 items-center justify-between">
        <!-- 左侧：Logo -->
        <RouterLink 
          to="/" 
          class="focus-ring flex items-center gap-3 rounded-lg p-1"
          :class="isDark ? 'text-white' : 'text-[#0d0d0d]'"
        >
          <div :class="[
            'grid h-8 w-8 place-items-center rounded-lg',
            isDark ? 'bg-[#49dcb1] text-[#07100d]' : 'bg-emerald-600 text-white'
          ]">
            <svg viewBox="0 0 24 24" class="h-5 w-5" fill="none" aria-hidden="true">
              <path d="M5 4h9.5A4.5 4.5 0 0 1 19 8.5V20H8.5A3.5 3.5 0 0 1 5 16.5V4Z" stroke="currentColor" stroke-width="2" />
              <path d="M9 8h5M9 12h6M9 16h4" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
            </svg>
          </div>
          <div class="hidden sm:block">
            <p class="text-base font-semibold leading-5">Novel Agent</p>
            <p :class="[
              'text-xs',
              isDark ? 'text-[#8893a3]' : 'text-gray-600'
            ]">AI 协同创作平台</p>
          </div>
        </RouterLink>

        <!-- 右侧：功能按钮 -->
        <div class="flex items-center gap-2">
          <!-- 主题切换按钮 -->
          <button
            type="button"
            @click="$emit('toggleTheme')"
            :class="[
              'focus-ring grid h-9 w-9 place-items-center rounded-lg border transition',
              isDark 
                ? 'border-white/10 bg-white/[0.04] text-[#8fc5ff] hover:bg-white/[0.08]' 
                : 'border-black/10 bg-black/[0.04] text-blue-600 hover:bg-black/[0.08]'
            ]"
            :title="isDark ? '切换到浅色模式' : '切换到深色模式'"
          >
            <svg v-if="isDark" viewBox="0 0 24 24" class="h-4 w-4" fill="none" aria-hidden="true">
              <path d="M12 3V2m0 20v-1m9-9h1M2 12h1m15.5-6.5.7-.7M5.8 18.2l.7-.7m0-11.4-.7-.7M18.2 18.2l-.7-.7M12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
            <svg v-else viewBox="0 0 24 24" class="h-4 w-4" fill="none" aria-hidden="true">
              <path d="M12 18a6 6 0 1 0 0-12 6 6 0 0 0 0 12Zm-5-8.5h10M7 12h10" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
            </svg>
          </button>

          <!-- 登录按钮 -->
          <RouterLink
            to="/login"
            :class="[
              'focus-ring inline-flex h-9 items-center rounded-lg border px-4 text-sm font-medium transition',
              isDark 
                ? 'border-white/10 bg-white/[0.04] text-white hover:bg-white/[0.08]' 
                : 'border-black/10 bg-black/[0.04] text-black hover:bg-black/[0.08]'
            ]"
          >
            登录
          </RouterLink>

          <!-- 立即开始按钮 -->
          <RouterLink
            to="/studio"
            :class="[
              'focus-ring inline-flex h-9 items-center rounded-lg px-4 text-sm font-medium transition',
              isDark 
                ? 'bg-[#49dcb1] text-[#07100d] hover:bg-[#77f0cf]' 
                : 'bg-emerald-600 text-white hover:bg-emerald-700'
            ]"
          >
            立即开始
          </RouterLink>
        </div>
      </div>
    </div>
  </header>
</template>