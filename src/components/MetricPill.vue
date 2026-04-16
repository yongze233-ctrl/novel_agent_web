<script setup>
defineProps({
  label: {
    type: String,
    required: true,
  },
  value: {
    type: [String, Number],
    required: true,
  },
  tone: {
    type: String,
    default: 'cyan',
  },
})

import { inject } from 'vue'
const isDark = inject('theme-is-dark', true)
</script>

<template>
  <div :class="[
    'rounded-lg border px-3 py-2',
    isDark 
      ? 'border-white/10 bg-white/[0.045]' 
      : 'border-black/10 bg-black/[0.045]'
  ]">
    <p :class="[
      'text-[11px] uppercase tracking-[0.12em]',
      isDark ? 'text-dark-muted' : 'text-light-muted'
    ]">{{ label }}</p>
    <p class="mt-1 text-sm font-semibold" :class="[
      tone === 'green' 
        ? (isDark ? 'text-[#77f0cf]' : 'text-green-700') 
        : tone === 'pink' 
          ? (isDark ? 'text-[#ff9ccc]' : 'text-pink-600')
          : (isDark ? 'text-[#8fc5ff]' : 'text-blue-600')
    ]">
      {{ value }}
    </p>
  </div>
</template>