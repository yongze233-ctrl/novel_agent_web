<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'

import MetricPill from '@/components/MetricPill.vue'
import WorkCard from '@/components/WorkCard.vue'
import { useStudioStore } from '@/stores/studio'

const router = useRouter()
const studio = useStudioStore()

const totalWords = computed(() => studio.works.reduce((sum, work) => sum + work.words, 0))
const runningCount = computed(() => studio.works.filter((work) => work.status === '创作中').length)

function openObservation(id, autoStart = false) {
  studio.selectWork(id)
  router.push('/observation')
  if (autoStart) {
    window.setTimeout(() => studio.startAgent(), 120)
  }
}
</script>

<template>
  <section class="px-4 py-5 sm:px-6 lg:px-8 lg:py-8">
    <header class="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
      <div>
        <p class="text-sm font-medium text-[#49dcb1]">Home / Dashboard</p>
        <h1 class="mt-2 text-3xl font-semibold tracking-normal text-white sm:text-4xl">创作大厅</h1>
        <p class="mt-3 max-w-2xl text-sm leading-6 text-[#aeb8c5]">
          管理所有小说作品，查看生成状态，并快速进入 AI Agent 的实时写作观测流程。
        </p>
      </div>

      <RouterLink
        to="/creation"
        class="focus-ring inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-[#49dcb1] px-4 text-sm font-semibold text-[#07100d] transition hover:bg-[#77f0cf]"
      >
        <svg viewBox="0 0 24 24" class="h-5 w-5" fill="none" aria-hidden="true">
          <path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
        </svg>
        新建小说
      </RouterLink>
    </header>

    <div class="mt-6 grid gap-3 sm:grid-cols-3">
      <MetricPill label="作品数量" :value="studio.works.length" tone="cyan" />
      <MetricPill label="创作中" :value="runningCount" tone="green" />
      <MetricPill label="累计字数" :value="totalWords.toLocaleString()" tone="pink" />
    </div>

    <div class="mt-7 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
      <WorkCard
        v-for="work in studio.works"
        :key="work.id"
        :work="work"
        @observe="openObservation"
        @continue="(id) => openObservation(id, true)"
      />
    </div>
  </section>
</template>
