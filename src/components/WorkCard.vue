<script setup>
import ProgressBar from '@/components/ProgressBar.vue'
import StatusBadge from '@/components/StatusBadge.vue'

defineProps({
  work: {
    type: Object,
    required: true,
  },
})

defineEmits(['observe', 'continue'])
</script>

<template>
  <article class="overflow-hidden rounded-lg border border-white/10 bg-white/[0.045] shadow-glow transition hover:-translate-y-0.5 hover:border-white/20">
    <div class="relative h-44 overflow-hidden" :style="{ background: work.cover }">
      <div class="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,0.08),rgba(0,0,0,0.62))]" />
      <StatusBadge class="absolute right-3 top-3" :status="work.status" />
      <div class="absolute bottom-4 left-4 right-4">
        <p class="text-xs font-medium text-white/72">{{ work.genre }}</p>
        <h2 class="mt-1 text-2xl font-semibold leading-tight text-white">{{ work.title }}</h2>
      </div>
    </div>

    <div class="p-4">
      <p class="min-h-12 text-sm leading-6 text-[#aeb8c5]">{{ work.summary }}</p>

      <div class="mt-4 grid grid-cols-2 gap-3 text-sm">
        <div>
          <p class="text-xs text-[#8893a3]">{{ work.metricLabel || '当前字数' }}</p>
          <p class="mt-1 font-semibold text-white">{{ work.words.toLocaleString() }}</p>
        </div>
        <div>
          <p class="text-xs text-[#8893a3]">{{ work.updatedLabel || '上次更新' }}</p>
          <p class="mt-1 font-semibold text-white">{{ work.updatedAt }}</p>
        </div>
      </div>

      <div class="mt-4">
        <div class="mb-2 flex items-center justify-between text-xs text-[#8893a3]">
          <span>目标进度</span>
          <span>{{ Math.round(work.progress) }}%</span>
        </div>
        <ProgressBar :value="work.progress" :accent="work.accent" />
      </div>

      <div class="mt-5 flex gap-2">
        <button
          type="button"
          class="focus-ring inline-flex min-h-10 flex-1 items-center justify-center gap-2 rounded-lg bg-[#49dcb1] px-3 text-sm font-semibold text-[#07100d] transition hover:bg-[#77f0cf]"
          @click="$emit('continue', work.id)"
        >
          <svg viewBox="0 0 24 24" class="h-4 w-4" fill="none" aria-hidden="true">
            <path d="M8 5v14l11-7L8 5Z" fill="currentColor" />
          </svg>
          继续写作
        </button>
        <button
          type="button"
          class="focus-ring inline-flex min-h-10 flex-1 items-center justify-center gap-2 rounded-lg border border-white/10 bg-white/[0.04] px-3 text-sm font-semibold text-white transition hover:bg-white/[0.08]"
          @click="$emit('observe', work.id)"
        >
          <svg viewBox="0 0 24 24" class="h-4 w-4" fill="none" aria-hidden="true">
            <path d="M4 12s3-6 8-6 8 6 8 6-3 6-8 6-8-6-8-6Z" stroke="currentColor" stroke-width="2" />
            <path d="M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z" stroke="currentColor" stroke-width="2" />
          </svg>
          进入观测
        </button>
      </div>
    </div>
  </article>
</template>
