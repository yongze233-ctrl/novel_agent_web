<script setup>
import { inject } from 'vue'

defineProps({
  chapters: {
    type: Array,
    required: true,
  },
})

const isDark = inject('theme-is-dark', true)

function dotClass(status) {
  if (isDark) {
    const darkMap = {
      done: 'border-[#49dcb1] bg-[#49dcb1] text-[#07100d]',
      active: 'border-[#58a6ff] bg-[#58a6ff] text-[#07100d]',
      idle: 'border-white/20 bg-white/[0.04] text-[#8893a3]',
    }
    return darkMap[status] ?? darkMap.idle
  } else {
    const lightMap = {
      done: 'border-emerald-500 bg-emerald-500 text-white',
      active: 'border-blue-500 bg-blue-500 text-white',
      idle: 'border-black/20 bg-black/[0.04] text-gray-600',
    }
    return lightMap[status] ?? lightMap.idle
  }
}
</script>

<template>
  <section :class="[
    'rounded-lg border p-4',
    isDark 
      ? 'border-white/10 bg-white/[0.045]' 
      : 'border-black/10 bg-black/[0.045]'
  ]">
    <div class="mb-4 flex items-center justify-between">
      <div>
        <p :class="[
          'text-xs',
          isDark ? 'text-[#8893a3]' : 'text-gray-600'
        ]">Chapter Map</p>
        <h2 :class="[
          'font-semibold',
          isDark ? 'text-white' : 'text-black'
        ]">章节导航图</h2>
      </div>
      <svg viewBox="0 0 24 24" class="h-5 w-5" fill="none" aria-hidden="true" :class="isDark ? 'text-[#49dcb1]' : 'text-emerald-500'">
        <path d="M5 6h4v4H5V6Zm10 0h4v4h-4V6ZM5 14h4v4H5v-4Zm10 0h4v4h-4v-4Z" stroke="currentColor" stroke-width="2" />
        <path d="M9 8h6M9 16h6M7 10v4M17 10v4" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
      </svg>
    </div>

    <div class="grid gap-3">
      <div v-for="(chapter, index) in chapters" :key="chapter.title" class="grid grid-cols-[28px_1fr] items-center gap-3">
        <div class="relative grid h-7 w-7 place-items-center rounded-full border text-xs font-bold" :class="dotClass(chapter.status)">
          {{ index + 1 }}
          <span 
            v-if="index < chapters.length - 1" 
            class="absolute left-1/2 top-7 h-6 w-px -translate-x-1/2" 
            :class="isDark ? 'bg-white/15' : 'bg-black/15'"
          />
        </div>
        <div class="min-w-0">
          <p :class="[
            'truncate text-sm font-medium',
            isDark ? 'text-white' : 'text-black'
          ]">{{ chapter.title }}</p>
          <p :class="[
            'text-xs',
            isDark ? 'text-[#8893a3]' : 'text-gray-600'
          ]">{{ chapter.status === 'done' ? '已完成' : chapter.status === 'active' ? '写作中' : '待生成' }}</p>
        </div>
      </div>
    </div>
  </section>
</template>