<script setup>
defineProps({
  value: {
    type: Number,
    required: true,
  },
  accent: {
    type: String,
    default: '#49dcb1',
  },
})
</script>

<template>
  <div class="h-2 overflow-hidden rounded-full bg-white/[0.08]" role="progressbar" :aria-valuenow="Math.round(value)" aria-valuemin="0" aria-valuemax="100">
    <div class="h-full rounded-full transition-all duration-500" :style="{ width: `${Math.min(value, 100)}%`, backgroundColor: accent }" />
  </div>
</template>
