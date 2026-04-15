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
</script>

<template>
  <div class="rounded-lg border border-white/10 bg-white/[0.045] px-3 py-2">
    <p class="text-[11px] uppercase tracking-[0.12em] text-[#8893a3]">{{ label }}</p>
    <p class="mt-1 text-sm font-semibold" :class="tone === 'green' ? 'text-[#77f0cf]' : tone === 'pink' ? 'text-[#ff9ccc]' : 'text-[#8fc5ff]'">
      {{ value }}
    </p>
  </div>
</template>
