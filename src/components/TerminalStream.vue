<script setup>
import { computed, nextTick, ref, watch, inject } from 'vue'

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
const isDark = inject('theme-is-dark', true)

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
  if (isDark) {
    const darkMap = {
      Info: 'text-[#8fc5ff]',
      Prompt: 'text-[#ffe29a]',
      Reflect: 'text-[#77f0cf]',
      Warn: 'text-[#ff9ccc]',
      Error: 'text-[#ff6b6b]',
    }
    return darkMap[type] ?? 'text-[#c4ccd8]'
  } else {
    const lightMap = {
      Info: 'text-blue-600',
      Prompt: 'text-amber-600',
      Reflect: 'text-emerald-600',
      Warn: 'text-rose-500',
      Error: 'text-red-600',
    }
    return lightMap[type] ?? 'text-gray-700'
  }
}
</script>

<template>
  <section :class="[
    'flex min-h-[520px] flex-col rounded-lg border',
    isDark 
      ? 'border-white/10 bg-[#090b0e]' 
      : 'border-black/10 bg-gray-50'
  ]">
    <header :class="[
      'flex min-h-12 items-center justify-between border-b px-4',
      isDark ? 'border-white/10' : 'border-black/10'
    ]">
      <div class="flex items-center gap-2">
        <span :class="[
          'h-2.5 w-2.5 rounded-full',
          isDark ? 'bg-[#ff6b6b]' : 'bg-red-500'
        ]" />
        <span :class="[
          'h-2.5 w-2.5 rounded-full',
          isDark ? 'bg-[#ffd166]' : 'bg-amber-500'
        ]" />
        <span :class="[
          'h-2.5 w-2.5 rounded-full',
          isDark ? 'bg-[#49dcb1]' : 'bg-emerald-500'
        ]" />
        <span :class="[
          'ml-2 text-xs font-medium',
          isDark ? 'text-[#aeb8c5]' : 'text-gray-600'
        ]">agent://log-stream</span>
      </div>
      <div :class="[
        'flex items-center gap-2 text-xs',
        isDark ? 'text-[#8893a3]' : 'text-gray-600'
      ]">
        <span
          class="h-2 w-2 rounded-full"
          :class="[
            connection === 'connected' 
              ? 'animate-pulseSoft' 
              : isDark ? 'bg-[#f778ba]' : 'bg-rose-500',
            isDark && connection === 'connected' ? 'bg-[#49dcb1]' : '',
            !isDark && connection === 'connected' ? 'bg-emerald-500' : ''
          ]"
        />
        {{ running ? '生成中' : connection === 'connected' ? '待命' : '已断开' }}
      </div>
    </header>

    <div 
      ref="panel" 
      :class="[
        'scrollbar-thin min-h-0 flex-1 overflow-auto px-4 py-3 font-mono text-[13px] leading-6',
        isDark ? 'bg-[#090b0e]' : 'bg-gray-50'
      ]"
    >
      <div 
        v-for="log in visibleLogs" 
        :key="log.id" 
        :class="[
          'grid grid-cols-[72px_72px_1fr] gap-2 border-b py-1',
          isDark ? 'border-white/[0.04]' : 'border-black/[0.04]'
        ]"
      >
        <span :class="[
          isDark ? 'text-[#6f7a89]' : 'text-gray-500'
        ]">{{ log.time }}</span>
        <span class="font-semibold" :class="typeClass(log.type)">[{{ log.type }}]</span>
        <span :class="[
          isDark ? 'text-[#d8dee8]' : 'text-gray-800'
        ]">{{ log.message }}</span>
      </div>
    </div>
  </section>
</template>