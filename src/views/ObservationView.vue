<script setup>
import { onMounted } from 'vue'

import ChapterMap from '@/components/ChapterMap.vue'
import LivePreview from '@/components/LivePreview.vue'
import MetricPill from '@/components/MetricPill.vue'
import ProgressBar from '@/components/ProgressBar.vue'
import StatusBadge from '@/components/StatusBadge.vue'
import TerminalStream from '@/components/TerminalStream.vue'
import { useStudioStore } from '@/stores/studio'

const studio = useStudioStore()

onMounted(() => {
  if (!studio.isRunning && studio.connection === 'connected') {
    studio.startAgent()
  }
})
</script>

<template>
  <section class="px-4 py-5 sm:px-6 lg:px-8 lg:py-8">
    <header class="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
      <div>
        <p class="text-sm font-medium text-[#49dcb1]">Observation</p>
        <div class="mt-2 flex flex-wrap items-center gap-3">
          <h1 class="text-3xl font-semibold tracking-normal text-white sm:text-4xl">写作观测站</h1>
          <StatusBadge :status="studio.activeWork.status" />
        </div>
        <p class="mt-3 max-w-2xl text-sm leading-6 text-[#aeb8c5]">
          实时查看 AI Agent 的思考日志、正文流式输出、章节进度和资源消耗。
        </p>
      </div>

      <div class="flex flex-col gap-3 sm:flex-row">
        <select
          v-model="studio.activeWorkId"
          class="focus-ring min-h-11 rounded-lg border border-white/10 bg-[#0d1014] px-3 text-sm text-white"
          @change="studio.selectWork(studio.activeWorkId)"
        >
          <option v-for="work in studio.works" :key="work.id" :value="work.id">{{ work.title }}</option>
        </select>

        <button
          v-if="studio.connection === 'disconnected'"
          type="button"
          class="focus-ring inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-[#49dcb1] px-4 text-sm font-semibold text-[#07100d] transition hover:bg-[#77f0cf]"
          @click="studio.reconnectAgent()"
        >
          <svg viewBox="0 0 24 24" class="h-5 w-5" fill="none" aria-hidden="true">
            <path d="M20 12a8 8 0 1 1-2.34-5.66M20 4v6h-6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
          重新连接
        </button>
        <button
          v-else-if="studio.isRunning"
          type="button"
          class="focus-ring inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-white/10 bg-white/[0.04] px-4 text-sm font-semibold text-white transition hover:bg-white/[0.08]"
          @click="studio.pauseAgent()"
        >
          <svg viewBox="0 0 24 24" class="h-5 w-5" fill="none" aria-hidden="true">
            <path d="M8 5v14M16 5v14" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
          </svg>
          暂停
        </button>
        <button
          v-else
          type="button"
          class="focus-ring inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-[#49dcb1] px-4 text-sm font-semibold text-[#07100d] transition hover:bg-[#77f0cf]"
          @click="studio.startAgent()"
        >
          <svg viewBox="0 0 24 24" class="h-5 w-5" fill="none" aria-hidden="true">
            <path d="M8 5v14l11-7L8 5Z" fill="currentColor" />
          </svg>
          继续
        </button>
      </div>
    </header>

    <div
      v-if="studio.connection === 'disconnected'"
      class="mt-5 rounded-lg border border-[#f778ba]/35 bg-[#f778ba]/10 px-4 py-3 text-sm text-[#ffb6d5]"
    >
      后台连接已断开，当前正文和日志已保留。可点击“重新连接”从最近片段继续。
    </div>

    <div class="mt-6 rounded-lg border border-white/10 bg-white/[0.045] p-4">
      <div class="grid gap-4 xl:grid-cols-[1.2fr_0.8fr] xl:items-center">
        <div>
          <div class="mb-2 flex items-center justify-between text-xs text-[#8893a3]">
            <span>总进度</span>
            <span>{{ Math.round(studio.activeWork.progress) }}%</span>
          </div>
          <ProgressBar :value="studio.activeWork.progress" :accent="studio.activeWork.accent" />
        </div>

        <div class="grid gap-3 sm:grid-cols-4">
          <MetricPill label="专注度" :value="`${studio.metrics.focus}%`" tone="green" />
          <MetricPill label="计算负载" :value="`${studio.metrics.load}%`" tone="pink" />
          <MetricPill label="已运行" :value="studio.elapsedLabel" tone="cyan" />
          <MetricPill label="预计剩余" :value="studio.etaLabel" tone="green" />
        </div>
      </div>
    </div>

    <div class="mt-5 grid gap-5 2xl:grid-cols-[1.05fr_0.95fr]">
      <TerminalStream :logs="studio.logs" :running="studio.isRunning" :connection="studio.connection" />

      <div class="grid gap-5">
        <LivePreview
          :title="studio.activeWork.title"
          :content="studio.draftText"
          :running="studio.isRunning"
          :status="studio.activeWork.status"
        />

        <div class="grid gap-5 lg:grid-cols-[1fr_260px]">
          <ChapterMap :chapters="studio.activeWork.chapters" />

          <section class="rounded-lg border border-white/10 bg-white/[0.045] p-4">
            <div class="mb-4 flex items-center justify-between">
              <div>
                <p class="text-xs text-[#8893a3]">Resource</p>
                <h2 class="font-semibold text-white">资源消耗</h2>
              </div>
              <button
                type="button"
                title="模拟断开连接"
                class="focus-ring grid h-9 w-9 place-items-center rounded-lg border border-white/10 bg-white/[0.04] text-[#ff9ccc] transition hover:bg-white/[0.08]"
                @click="studio.disconnectAgent()"
              >
                <svg viewBox="0 0 24 24" class="h-5 w-5" fill="none" aria-hidden="true">
                  <path d="m6 6 12 12M8.5 15.5A5 5 0 0 1 8 8.5M15.5 8.5A5 5 0 0 1 16 15.5" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
                  <path d="M5 19 19 5" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
                </svg>
              </button>
            </div>

            <div class="grid gap-3">
              <MetricPill label="Token" :value="studio.metrics.tokens.toLocaleString()" tone="cyan" />
              <MetricPill label="API 调用" :value="studio.metrics.calls" tone="green" />
              <MetricPill label="连接状态" :value="studio.connection === 'connected' ? '在线' : '断开'" tone="pink" />
            </div>
          </section>
        </div>
      </div>
    </div>
  </section>
</template>
