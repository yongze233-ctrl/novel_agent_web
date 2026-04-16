<template>
  <button
    @click="$emit('toggle')"
    class="focus-ring flex items-center gap-2 rounded-full border px-3 py-2 text-sm transition"
    :class="[
      isDark
        ? 'border-dark-card-border bg-dark-card hover:bg-white/[0.06]'
        : 'border-light-card-border bg-light-card hover:bg-black/[0.04]'
    ]"
  >
    <svg v-if="isDark" viewBox="0 0 24 24" class="h-4 w-4" fill="none" stroke="currentColor">
      <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>
    <svg v-else viewBox="0 0 24 24" class="h-4 w-4" fill="none" stroke="currentColor">
      <circle cx="12" cy="12" r="4" stroke-width="2"/>
      <path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32l1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" stroke-width="2" stroke-linecap="round"/>
    </svg>
    <span>{{ isDark ? '浅色模式' : '深色模式' }}</span>
  </button>
</template>

<script setup>
defineProps({
  isDark: Boolean
})

defineEmits(['toggle'])
</script>