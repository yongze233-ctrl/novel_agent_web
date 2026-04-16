<script setup>
import { inject, computed } from 'vue'

defineProps({
  value: {
    type: Number,
    required: true,
  },
  accent: {
    type: String,
    default: '',
  },
})

const isDark = inject('theme-is-dark', true)

const progressBarStyle = computed(() => {
  const width = `${Math.min(value, 100)}%`
  const backgroundColor = accent || (isDark ? '#49dcb1' : '#059669') // 深色用绿色，浅色用深绿色
  return { width, backgroundColor }
})
</script>

<template>
  <div 
    :class="[
      'h-2 overflow-hidden rounded-full',
      isDark ? 'bg-white/[0.08]' : 'bg-black/[0.08]'
    ]" 
    role="progressbar" 
    :aria-valuenow="Math.round(value)" 
    aria-valuemin="0" 
    aria-valuemax="100"
  >
    <div class="h-full rounded-full transition-all duration-500" :style="progressBarStyle" />
  </div>
</template>