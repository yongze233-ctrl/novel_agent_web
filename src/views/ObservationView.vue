<script setup>
import { onBeforeUnmount, onMounted } from 'vue'

import ChapterMap from '@/components/ChapterMap.vue'
import LivePreview from '@/components/LivePreview.vue'
import MetricPill from '@/components/MetricPill.vue'
import ProgressBar from '@/components/ProgressBar.vue'
import StatusBadge from '@/components/StatusBadge.vue'
import TerminalStream from '@/components/TerminalStream.vue'
import { useStudioStore } from '@/stores/studio'

const studio = useStudioStore()

onMounted(async () => {
  if (!studio.project) {
    await studio.loadHome()
  }
  await studio.loadStatus()
  studio.startPolling()
})

onBeforeUnmount(() => {
  studio.stopPolling()
})

async function startRunner() {
  try {
    await studio.startAgent()
  } catch {}
}

async function stopRunner() {
  try {
    await studio.pauseAgent()
  } catch {}
}

async function reconnect() {
  try {
    await studio.reconnectAgent()
  } catch {}
}

async function cleanupFailure() {
  try {
    await studio.cleanupCurrentFailure()
  } catch {}
}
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
          轮询后端运行快照，查看 Agent 事件流、章节状态、评分结果和 Runner 控制状态。
        </p>
      </div>

      <div class="flex flex-col gap-3 sm:flex-row">
        <select
          v-model="studio.activeWorkId"
          class="focus-ring min-h-11 rounded-lg border border-white/10 bg-[#0d1014] px-3 text-sm text-white"
          :disabled="!studio.works.length || studio.loadingStatus"
          @change="studio.selectWork(studio.activeWorkId)"
        >
          <option v-if="!studio.works.length" value="">未连接项目</option>
          <option v-for="work in studio.works" :key="work.id" :value="work.id">{{ work.title }}</option>
        </select>

        <button
          v-if="studio.connection === 'disconnected'"
          type="button"
          class="focus-ring inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-[#49dcb1] px-4 text-sm font-semibold text-[#07100d] transition hover:bg-[#77f0cf] disabled:opacity-40"
          :disabled="studio.loadingStatus"
          @click="reconnect"
        >
          <svg viewBox="0 0 24 24" class="h-5 w-5" fill="none" aria-hidden="true">
            <path d="M20 12a8 8 0 1 1-2.34-5.66M20 4v6h-6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
          重新连接
        </button>
        <button
          v-else-if="studio.isRunning"
          type="button"
          class="focus-ring inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-white/10 bg-white/[0.04] px-4 text-sm font-semibold text-white transition hover:bg-white/[0.08] disabled:opacity-40"
          :disabled="studio.runnerBusy"
          @click="stopRunner"
        >
          <svg viewBox="0 0 24 24" class="h-5 w-5" fill="none" aria-hidden="true">
            <path d="M8 5v14M16 5v14" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
          </svg>
          停止 Runner
        </button>
        <button
          v-else
          type="button"
          class="focus-ring inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-[#49dcb1] px-4 text-sm font-semibold text-[#07100d] transition hover:bg-[#77f0cf] disabled:opacity-40"
          :disabled="studio.runnerBusy || !studio.project"
          @click="startRunner"
        >
          <svg viewBox="0 0 24 24" class="h-5 w-5" fill="none" aria-hidden="true">
            <path d="M8 5v14l11-7L8 5Z" fill="currentColor" />
          </svg>
          启动 Runner
        </button>
      </div>
    </header>

    <div
      v-if="studio.statusError"
      class="mt-5 rounded-lg border border-[#f778ba]/35 bg-[#f778ba]/10 px-4 py-3 text-sm text-[#ffb6d5]"
    >
      {{ studio.statusError }}
    </div>

    <div v-if="studio.loadingStatus" class="mt-5 rounded-lg border border-white/10 bg-white/[0.045] px-4 py-3 text-sm text-[#aeb8c5]">
      正在刷新运行状态。
    </div>

    <div class="mt-6 rounded-lg border border-white/10 bg-white/[0.045] p-4">
      <div class="grid gap-4 xl:grid-cols-[1.2fr_0.8fr] xl:items-center">
        <div>
          <div class="mb-2 flex items-center justify-between text-xs text-[#8893a3]">
            <span>章节进度</span>
            <span>{{ Math.round(studio.activeWork.progress) }}%</span>
          </div>
          <ProgressBar :value="studio.activeWork.progress" :accent="studio.activeWork.accent" />
        </div>

        <div class="grid gap-3 sm:grid-cols-4">
          <MetricPill label="稳定章节" :value="studio.statusMetrics.stableChapterCount" tone="green" />
          <MetricPill label="下一章" :value="studio.statusMetrics.nextChapterNumber" tone="cyan" />
          <MetricPill label="最新评分" :value="studio.statusMetrics.latestScore" tone="pink" />
          <MetricPill label="Prompt 版本" :value="studio.statusMetrics.writerPromptVersion" tone="green" />
        </div>
      </div>
    </div>

    <div class="mt-5 grid gap-5 2xl:grid-cols-[1.05fr_0.95fr]">
      <TerminalStream :logs="studio.logs" :running="studio.isRunning" :connection="studio.connection" />

      <div class="grid gap-5">
        <LivePreview
          :title="studio.previewTitle"
          :content="studio.draftText"
          :running="studio.isRunning"
          :status="studio.previewStatus"
        />

        <div class="grid gap-5 lg:grid-cols-[1fr_260px]">
          <ChapterMap :chapters="studio.activeWork.chapters" />

          <section class="rounded-lg border border-white/10 bg-white/[0.045] p-4">
            <div class="mb-4 flex items-center justify-between">
              <div>
                <p class="text-xs text-[#8893a3]">Runtime</p>
                <h2 class="font-semibold text-white">运行队列</h2>
              </div>
              <button
                type="button"
                title="清理当前失败现场"
                class="focus-ring grid h-9 w-9 place-items-center rounded-lg border border-white/10 bg-white/[0.04] text-[#ff9ccc] transition hover:bg-white/[0.08] disabled:opacity-40"
                :disabled="studio.runnerBusy || !studio.project"
                @click="cleanupFailure"
              >
                <svg viewBox="0 0 24 24" class="h-5 w-5" fill="none" aria-hidden="true">
                  <path d="M5 7h14M10 11v6M14 11v6M9 7l1-3h4l1 3M7 7l1 13h8l1-13" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                </svg>
              </button>
            </div>

            <div class="grid gap-3">
              <MetricPill label="待运行" :value="studio.statusMetrics.queuePending" tone="cyan" />
              <MetricPill label="人工指令" :value="studio.statusMetrics.pendingHumanCommands" tone="green" />
              <MetricPill label="Prompt 反馈" :value="studio.statusMetrics.promptFeedbackPending" tone="pink" />
              <MetricPill label="连接状态" :value="studio.connection === 'connected' ? '在线' : '断开'" tone="cyan" />
            </div>

            <p class="mt-4 break-all rounded-lg border border-white/10 bg-[#0d1014] px-3 py-2 text-xs leading-5 text-[#8893a3]">
              {{ studio.statusMetrics.latestChunkPack }}
            </p>
          </section>
        </div>
      </div>
    </div>
  </section>
</template>
