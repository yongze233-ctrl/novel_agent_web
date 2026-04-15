<script setup>
import { computed, nextTick, ref, watch } from 'vue'

const props = defineProps({
  logs: {
    type: Array,
    required: true,
  },
  running: {
    type: Boolean,
    default: false,
  },
  connection: {
    type: String,
    default: 'connected',
  },
})

const panel = ref(null)
const visibleLogs = computed(() => props.logs.slice(-140))

watch(
  () => props.logs.length,
  async () => {
    await nextTick()
    if (panel.value) {
      panel.value.scrollTop = panel.value.scrollHeight
    }
  },
)

function typeClass(type) {
  const map = {
    Info: 'text-[#8fc5ff]',
    Prompt: 'text-[#ffe29a]',
    Reflect: 'text-[#77f0cf]',
    Warn: 'text-[#ff9ccc]',
    Error: 'text-[#ff6b6b]',
  }
  return map[type] ?? 'text-[#c4ccd8]'
}
</script>

<template>
  <section class="flex min-h-[520px] flex-col rounded-lg border border-white/10 bg-[#090b0e]">
    <header class="flex min-h-12 items-center justify-between border-b border-white/10 px-4">
      <div class="flex items-center gap-2">
        <span class="h-2.5 w-2.5 rounded-full bg-[#ff6b6b]" />
        <span class="h-2.5 w-2.5 rounded-full bg-[#ffd166]" />
        <span class="h-2.5 w-2.5 rounded-full bg-[#49dcb1]" />
        <span class="ml-2 text-xs font-medium text-[#aeb8c5]">agent://log-stream</span>
      </div>
      <div class="flex items-center gap-2 text-xs text-[#8893a3]">
        <span
          class="h-2 w-2 rounded-full"
          :class="connection === 'connected' ? 'animate-pulseSoft bg-[#49dcb1]' : 'bg-[#f778ba]'"
        />
        {{ running ? '生成中' : connection === 'connected' ? '待命' : '已断开' }}
      </div>
    </header>

    <div ref="panel" class="scrollbar-thin min-h-0 flex-1 overflow-auto px-4 py-3 font-mono text-[13px] leading-6">
      <div v-for="log in visibleLogs" :key="log.id" class="grid grid-cols-[72px_72px_1fr] gap-2 border-b border-white/[0.04] py-1">
        <span class="text-[#6f7a89]">{{ log.time }}</span>
        <span class="font-semibold" :class="typeClass(log.type)">[{{ log.type }}]</span>
        <span class="text-[#d8dee8]">{{ log.message }}</span>
      </div>
    </div>
  </section>
</template>
