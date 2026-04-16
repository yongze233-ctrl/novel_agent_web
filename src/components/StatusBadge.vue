<script setup>
import { computed, inject } from 'vue'

const props = defineProps({
  status: {
    type: String,
    required: true,
  },
})

const isDark = inject('theme-is-dark', true)

const classes = computed(() => {
  if (isDark) {
    // 深色模式颜色（保持原有设计）
    const darkMap = {
      待命: 'border-[#58a6ff]/40 bg-[#58a6ff]/10 text-[#8fc5ff]',
      创作中: 'border-[#49dcb1]/40 bg-[#49dcb1]/10 text-[#77f0cf]',
      排队中: 'border-[#ffd166]/40 bg-[#ffd166]/10 text-[#ffe29a]',
      已暂停: 'border-[#f778ba]/40 bg-[#f778ba]/10 text-[#ff9ccc]',
      待人工: 'border-[#ffd166]/40 bg-[#ffd166]/10 text-[#ffe29a]',
      已完结: 'border-[#58a6ff]/40 bg-[#58a6ff]/10 text-[#8fc5ff]',
      审核阻塞: 'border-[#f778ba]/40 bg-[#f778ba]/10 text-[#ff9ccc]',
    }
    return darkMap[props.status] ?? 'border-white/15 bg-white/10 text-[#c4ccd8]'
  } else {
    // 浅色模式颜色（调整亮度和饱和度）
    const lightMap = {
      待命: 'border-blue-400/40 bg-blue-400/10 text-blue-700',
      创作中: 'border-emerald-400/40 bg-emerald-400/10 text-emerald-700',
      排队中: 'border-amber-400/40 bg-amber-400/10 text-amber-700',
      已暂停: 'border-rose-400/40 bg-rose-400/10 text-rose-700',
      待人工: 'border-amber-400/40 bg-amber-400/10 text-amber-700',
      已完结: 'border-blue-400/40 bg-blue-400/10 text-blue-700',
      审核阻塞: 'border-rose-400/40 bg-rose-400/10 text-rose-700',
    }
    return lightMap[props.status] ?? 'border-black/15 bg-black/10 text-gray-700'
  }
})
</script>

<template>
  <span class="inline-flex items-center rounded-md border px-2 py-1 text-xs font-medium" :class="classes">
    {{ status }}
  </span>
</template>