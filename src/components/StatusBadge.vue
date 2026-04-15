<script setup>
import { computed } from 'vue'

const props = defineProps({
  status: {
    type: String,
    required: true,
  },
})

const classes = computed(() => {
  const map = {
    待命: 'border-[#58a6ff]/40 bg-[#58a6ff]/10 text-[#8fc5ff]',
    创作中: 'border-[#49dcb1]/40 bg-[#49dcb1]/10 text-[#77f0cf]',
    排队中: 'border-[#ffd166]/40 bg-[#ffd166]/10 text-[#ffe29a]',
    已暂停: 'border-[#f778ba]/40 bg-[#f778ba]/10 text-[#ff9ccc]',
    待人工: 'border-[#ffd166]/40 bg-[#ffd166]/10 text-[#ffe29a]',
    已完结: 'border-[#58a6ff]/40 bg-[#58a6ff]/10 text-[#8fc5ff]',
    审核阻塞: 'border-[#f778ba]/40 bg-[#f778ba]/10 text-[#ff9ccc]',
  }
  return map[props.status] ?? 'border-white/15 bg-white/10 text-[#c4ccd8]'
})
</script>

<template>
  <span class="inline-flex items-center rounded-md border px-2 py-1 text-xs font-medium" :class="classes">
    {{ status }}
  </span>
</template>
