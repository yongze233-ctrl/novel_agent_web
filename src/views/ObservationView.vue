<script setup>
import { computed, inject, onBeforeUnmount, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'

import LivePreview from '@/components/LivePreview.vue'
import StatusBadge from '@/components/StatusBadge.vue'
import { useStudioStore } from '@/stores/studio'

const router = useRouter()
const studio = useStudioStore()
const isDark = inject('theme-is-dark', true)

const project = computed(() => studio.statusSnapshot?.project || studio.project || null)
const activeChunk = computed(() => studio.statusSnapshot?.activeChunk || null)
const currentChapter = computed(() => studio.currentChapter)
const latestScore = computed(() => studio.statusSnapshot?.latestScore || null)
const recentTimeline = computed(() => (studio.statusSnapshot?.recentTimeline || []).slice(-10))
const recentEvents = computed(() => (studio.recentEvents || []).slice(0, 12))
const runtime = computed(() => studio.statusSnapshot?.runtime || {})
const runnerState = computed(() => studio.runnerState)
const projectStatus = computed(() => project.value?.status || 'unknown')
const runnerAliveLabel = computed(() => {
  if (!runnerState.value) return '未获取'
  if (runnerState.value.alive === true) return '存活'
  if (runnerState.value.alive === false) return '已停止'
  return '未知'
})

const topFacts = computed(() => [
  { label: '当前卷', value: project.value?.currentVolume || '暂无' },
  { label: '下一章', value: project.value?.nextChapterNumber || '—' },
  { label: '状态', value: statusLabel(projectStatus.value) },
  { label: '当前 Skill', value: project.value?.styleSkillId || '未绑定' },
])

const runtimeCards = computed(() => [
  { label: '队列待处理', value: runtime.value.queuePending ?? 0 },
  { label: '待人工指令', value: runtime.value.pendingHumanCommands ?? 0 },
  { label: '待反馈提示', value: runtime.value.promptFeedbackPending ?? 0 },
  { label: '最新 Chunk Pack', value: runtime.value.latestChunkPack || '暂无' },
])

const buttonState = computed(() => {
  const status = projectStatus.value
  const busy = studio.runnerBusy

  return {
    canStart: !busy && status === 'ready',
    canPause: !busy && status === 'running',
    canResume: !busy && ['paused', 'awaiting_human'].includes(status),
  }
})

onMounted(async () => {
  if (!studio.project) {
    await studio.loadHome()
  }

  if (!studio.project?.projectId) {
    await router.replace('/studio')
    return
  }

  await refreshStatus()
  syncPolling(projectStatus.value)
})

watch(projectStatus, (status) => {
  syncPolling(status)
})

onBeforeUnmount(() => {
  studio.stopPolling()
})

async function refreshStatus(silent = false) {
  await studio.loadStatus({ silent })
}

function syncPolling(status) {
  if (!studio.project?.projectId) return
  if (status === 'running') {
    studio.startPolling(5000)
    return
  }
  if (['paused', 'awaiting_human'].includes(status)) {
    studio.startPolling(12000)
    return
  }
  studio.stopPolling()
}

async function handleStart() {
  await studio.startAgent()
}

async function handlePause() {
  await studio.pauseAgent()
}

async function handleResume() {
  await studio.resumeAgent()
}

function statusLabel(status) {
  const map = {
    ready: '待运行',
    running: '运行中',
    paused: '已暂停',
    awaiting_human: '等待人工确认',
    error: '运行异常',
    unknown: '未知状态',
  }

  return map[status] || status || '未知状态'
}

function chapterStatusLabel(status) {
  const map = {
    planned: '已规划',
    writing: '写作中',
    written: '已写出',
    reviewing: '审核中',
    reviewed: '审核通过',
    rejected: '被打回',
    committed: '已提交入库',
  }

  return map[status] || statusLabel(status)
}

function decisionLabel(decision) {
  const map = {
    pass: '通过',
    pass_with_notes: '通过，附带建议',
    revise_same_chapter: '本章重写',
    replan_next_window: '重规划后续窗口',
    human_review_required: '需要人工复核',
  }

  return map[decision] || decision || '暂无'
}

function decisionClass(decision) {
  const map = {
    pass: isDark.value ? 'bg-emerald-500/15 text-emerald-300' : 'bg-emerald-50 text-emerald-700',
    pass_with_notes: isDark.value ? 'bg-amber-500/15 text-amber-200' : 'bg-amber-50 text-amber-700',
    revise_same_chapter: isDark.value ? 'bg-rose-500/15 text-rose-300' : 'bg-rose-50 text-rose-700',
    replan_next_window: isDark.value ? 'bg-orange-500/15 text-orange-200' : 'bg-orange-50 text-orange-700',
    human_review_required: isDark.value ? 'bg-fuchsia-500/15 text-fuchsia-200' : 'bg-fuchsia-50 text-fuchsia-700',
  }

  return map[decision] || (isDark.value ? 'bg-white/10 text-white' : 'bg-black/5 text-black')
}

function timelineStateClass(status) {
  const map = {
    committed: isDark.value ? 'border-emerald-400/35 bg-emerald-500/10 text-emerald-200' : 'border-emerald-300 bg-emerald-50 text-emerald-700',
    reviewed: isDark.value ? 'border-emerald-400/35 bg-emerald-500/10 text-emerald-200' : 'border-emerald-300 bg-emerald-50 text-emerald-700',
    reviewing: isDark.value ? 'border-amber-400/35 bg-amber-500/10 text-amber-200' : 'border-amber-300 bg-amber-50 text-amber-700',
    writing: isDark.value ? 'border-sky-400/35 bg-sky-500/10 text-sky-200' : 'border-sky-300 bg-sky-50 text-sky-700',
    planned: isDark.value ? 'border-white/15 bg-white/5 text-white' : 'border-black/10 bg-[#f8f6ef] text-gray-700',
    pending: isDark.value ? 'border-white/15 bg-white/5 text-white' : 'border-black/10 bg-[#f8f6ef] text-gray-700',
    rejected: isDark.value ? 'border-rose-400/35 bg-rose-500/10 text-rose-200' : 'border-rose-300 bg-rose-50 text-rose-700',
  }

  return map[status] || (isDark.value ? 'border-white/15 bg-white/5 text-white' : 'border-black/10 bg-[#f8f6ef] text-gray-700')
}

function eventLevelLabel(level) {
  const map = {
    info: '信息',
    warn: '警告',
    warning: '警告',
    error: '异常',
  }

  return map[level] || '事件'
}

function formatTime(value) {
  if (!value) return '暂无'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value

  return date.toLocaleString('zh-CN', {
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  })
}
</script>

<template>
  <div class="space-y-6">
    <section
      :class="[
        'rounded-3xl border p-6 lg:p-8',
        isDark ? 'border-white/10 bg-white/[0.045]' : 'border-black/10 bg-white shadow-sm',
      ]"
    >
      <div class="flex flex-col gap-6 xl:flex-row xl:items-start xl:justify-between">
        <div class="max-w-3xl">
          <p :class="['text-sm font-medium', isDark ? 'text-[#49dcb1]' : 'text-emerald-600']">Runtime Observatory</p>
          <h1
            :class="['mt-2 text-3xl font-semibold tracking-tight sm:text-4xl', isDark ? 'text-white' : 'text-[#0d0d0d]']"
            style="font-family: 'Lora', serif;"
          >
            写作观测站
          </h1>
          <p :class="['mt-3 text-sm leading-6 sm:text-base', isDark ? 'text-[#aeb8c5]' : 'text-gray-700']">
            这里不是炫技看板，而是运行监控台。你需要看到项目是否在跑、当前章节卡在哪一步、评分如何、Runner 是否真的活着。
          </p>
        </div>

        <div class="flex flex-wrap gap-3">
          <button
            type="button"
            :class="[
              'focus-ring inline-flex min-h-11 items-center justify-center rounded-xl px-4 text-sm font-semibold transition',
              isDark ? 'border border-white/10 bg-white/[0.04] text-white hover:bg-white/[0.08]' : 'border border-black/10 bg-black/[0.04] text-black hover:bg-black/[0.08]',
            ]"
            @click="refreshStatus()"
          >
            {{ studio.loadingStatus ? '刷新中...' : '手动刷新' }}
          </button>
          <button
            type="button"
            :class="[
              'focus-ring inline-flex min-h-11 items-center justify-center rounded-xl px-4 text-sm font-semibold transition',
              isDark ? 'border border-white/10 bg-white/[0.04] text-white hover:bg-white/[0.08]' : 'border border-black/10 bg-black/[0.04] text-black hover:bg-black/[0.08]',
            ]"
            @click="router.push('/creation')"
          >
            返回灵感孵化器
          </button>
        </div>
      </div>

      <div class="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <div
          v-for="fact in topFacts"
          :key="fact.label"
          :class="[
            'rounded-2xl border px-4 py-4',
            isDark ? 'border-white/10 bg-[#0b1220]/70' : 'border-black/10 bg-[#f8f6ef]',
          ]"
        >
          <div :class="['text-xs', isDark ? 'text-[#8893a3]' : 'text-gray-500']">{{ fact.label }}</div>
          <div :class="['mt-2 text-base font-semibold break-all', isDark ? 'text-white' : 'text-[#0d0d0d]']">{{ fact.value }}</div>
        </div>
      </div>
    </section>

    <div v-if="studio.statusError" :class="[
      'rounded-2xl border px-4 py-3 text-sm',
      isDark ? 'border-[#f778ba]/35 bg-[#f778ba]/10 text-[#ffb6d5]' : 'border-rose-400/35 bg-rose-400/10 text-rose-700',
    ]">
      {{ studio.statusError }}
    </div>

    <div class="grid gap-6 xl:grid-cols-3">
      <section
        :class="[
          'rounded-2xl border p-6',
          isDark ? 'border-white/10 bg-white/[0.045]' : 'border-black/10 bg-white shadow-sm',
        ]"
      >
        <div class="flex items-start justify-between gap-4">
          <div>
            <h2 :class="['text-xl font-semibold', isDark ? 'text-white' : 'text-[#0d0d0d]']">当前章节主卡</h2>
            <p :class="['mt-2 text-sm leading-6', isDark ? 'text-[#8893a3]' : 'text-gray-600']">聚焦当前正在处理的章节、阶段、重写次数与修订原因。</p>
          </div>
          <StatusBadge :status="chapterStatusLabel(activeChunk?.status || projectStatus)" />
        </div>

        <div v-if="currentChapter" class="mt-6 space-y-4">
          <div :class="['rounded-2xl border px-4 py-4', isDark ? 'border-white/10 bg-[#0b1220]/70' : 'border-black/10 bg-[#f8f6ef]']">
            <div :class="['text-xs', isDark ? 'text-[#8893a3]' : 'text-gray-500']">当前章号</div>
            <div :class="['mt-2 text-3xl font-semibold', isDark ? 'text-white' : 'text-[#0d0d0d]']">第{{ currentChapter.chapterNumber }}章</div>
          </div>
          <dl class="grid gap-4 md:grid-cols-2">
            <div :class="['rounded-2xl border px-4 py-4', isDark ? 'border-white/10 bg-[#0b1220]/70' : 'border-black/10 bg-[#f8f6ef]']">
              <dt :class="['text-xs', isDark ? 'text-[#8893a3]' : 'text-gray-500']">当前阶段</dt>
              <dd :class="['mt-2 text-sm font-semibold', isDark ? 'text-white' : 'text-[#0d0d0d]']">{{ chapterStatusLabel(currentChapter.status || activeChunk?.status) }}</dd>
            </div>
            <div :class="['rounded-2xl border px-4 py-4', isDark ? 'border-white/10 bg-[#0b1220]/70' : 'border-black/10 bg-[#f8f6ef]']">
              <dt :class="['text-xs', isDark ? 'text-[#8893a3]' : 'text-gray-500']">重写次数</dt>
              <dd :class="['mt-2 text-sm font-semibold', isDark ? 'text-white' : 'text-[#0d0d0d]']">{{ currentChapter.rewriteAttempt ?? 0 }}</dd>
            </div>
          </dl>
          <div :class="['rounded-2xl border px-4 py-4', isDark ? 'border-white/10 bg-[#0b1220]/70' : 'border-black/10 bg-[#f8f6ef]']">
            <div :class="['text-xs', isDark ? 'text-[#8893a3]' : 'text-gray-500']">Rewrite Notes</div>
            <div v-if="currentChapter.rewriteNotes?.length" class="mt-3 flex flex-wrap gap-2">
              <span
                v-for="note in currentChapter.rewriteNotes"
                :key="note"
                :class="['rounded-full px-3 py-1 text-xs font-medium', isDark ? 'bg-white/10 text-white' : 'bg-black/5 text-black']"
              >
                {{ note }}
              </span>
            </div>
            <p v-else :class="['mt-2 text-sm', isDark ? 'text-[#aeb8c5]' : 'text-gray-600']">当前没有 rewrite notes。</p>
          </div>
        </div>

        <div v-else :class="['mt-6 rounded-2xl border px-4 py-5 text-sm leading-6', isDark ? 'border-white/10 bg-[#0b1220]/70 text-[#aeb8c5]' : 'border-black/10 bg-[#f8f6ef] text-gray-600']">
          当前暂无进行中的章节。可能项目尚未启动，或当前运行窗口还未分配 active chunk。
        </div>
      </section>

      <section
        :class="[
          'rounded-2xl border p-6',
          isDark ? 'border-white/10 bg-white/[0.045]' : 'border-black/10 bg-white shadow-sm',
        ]"
      >
        <h2 :class="['text-xl font-semibold', isDark ? 'text-white' : 'text-[#0d0d0d]']">最近评分卡</h2>
        <p :class="['mt-2 text-sm leading-6', isDark ? 'text-[#8893a3]' : 'text-gray-600']">用户需要快速判断上一章是顺利通过，还是已经进入重写/人工复核分支。</p>

        <div v-if="latestScore" class="mt-6 space-y-4">
          <div :class="['rounded-2xl border px-4 py-4', isDark ? 'border-white/10 bg-[#0b1220]/70' : 'border-black/10 bg-[#f8f6ef]']">
            <div :class="['text-xs', isDark ? 'text-[#8893a3]' : 'text-gray-500']">最新评分</div>
            <div :class="['mt-2 text-4xl font-semibold', isDark ? 'text-white' : 'text-[#0d0d0d]']">{{ latestScore.score }}</div>
          </div>
          <div class="grid gap-4 md:grid-cols-2">
            <div :class="['rounded-2xl border px-4 py-4', isDark ? 'border-white/10 bg-[#0b1220]/70' : 'border-black/10 bg-[#f8f6ef]']">
              <div :class="['text-xs', isDark ? 'text-[#8893a3]' : 'text-gray-500']">Decision</div>
              <div class="mt-3">
                <span :class="['inline-flex rounded-full px-3 py-1 text-xs font-semibold', decisionClass(latestScore.decision)]">
                  {{ decisionLabel(latestScore.decision) }}
                </span>
              </div>
            </div>
            <div :class="['rounded-2xl border px-4 py-4', isDark ? 'border-white/10 bg-[#0b1220]/70' : 'border-black/10 bg-[#f8f6ef]']">
              <div :class="['text-xs', isDark ? 'text-[#8893a3]' : 'text-gray-500']">Technical Gate</div>
              <div :class="['mt-2 text-sm font-semibold', isDark ? 'text-white' : 'text-[#0d0d0d]']">{{ latestScore.technicalGate || '暂无' }}</div>
            </div>
          </div>
        </div>

        <div v-else :class="['mt-6 rounded-2xl border px-4 py-5 text-sm leading-6', isDark ? 'border-white/10 bg-[#0b1220]/70 text-[#aeb8c5]' : 'border-black/10 bg-[#f8f6ef] text-gray-600']">
          暂无最近评分，可能项目还未产出完成章节。
        </div>
      </section>

      <section
        :class="[
          'rounded-2xl border p-6',
          isDark ? 'border-white/10 bg-white/[0.045]' : 'border-black/10 bg-white shadow-sm',
        ]"
      >
        <h2 :class="['text-xl font-semibold', isDark ? 'text-white' : 'text-[#0d0d0d]']">Runner 状态卡</h2>
        <p :class="['mt-2 text-sm leading-6', isDark ? 'text-[#8893a3]' : 'text-gray-600']">区分“页面还能轮询”与“后台 Runner 真在跑”这两件事。</p>

        <div class="mt-6 grid gap-4">
          <div :class="['rounded-2xl border px-4 py-4', isDark ? 'border-white/10 bg-[#0b1220]/70' : 'border-black/10 bg-[#f8f6ef]']">
            <div :class="['text-xs', isDark ? 'text-[#8893a3]' : 'text-gray-500']">进程状态</div>
            <div :class="['mt-2 text-xl font-semibold', isDark ? 'text-white' : 'text-[#0d0d0d]']">{{ runnerAliveLabel }}</div>
          </div>
          <div :class="['rounded-2xl border px-4 py-4', isDark ? 'border-white/10 bg-[#0b1220]/70' : 'border-black/10 bg-[#f8f6ef]']">
            <div :class="['text-xs', isDark ? 'text-[#8893a3]' : 'text-gray-500']">PID</div>
            <div :class="['mt-2 text-sm font-semibold', isDark ? 'text-white' : 'text-[#0d0d0d]']">{{ runnerState?.pid ?? '暂无' }}</div>
          </div>
          <div :class="['rounded-2xl border px-4 py-4', isDark ? 'border-white/10 bg-[#0b1220]/70' : 'border-black/10 bg-[#f8f6ef]']">
            <div :class="['text-xs', isDark ? 'text-[#8893a3]' : 'text-gray-500']">Started At</div>
            <div :class="['mt-2 text-sm break-all', isDark ? 'text-white' : 'text-[#0d0d0d]']">{{ formatTime(runnerState?.startedAt) }}</div>
          </div>
          <div :class="['rounded-2xl border px-4 py-4', isDark ? 'border-white/10 bg-[#0b1220]/70' : 'border-black/10 bg-[#f8f6ef]']">
            <div :class="['text-xs', isDark ? 'text-[#8893a3]' : 'text-gray-500']">Log Path</div>
            <div :class="['mt-2 text-sm break-all', isDark ? 'text-white' : 'text-[#0d0d0d]']">{{ runnerState?.logPath || '暂无' }}</div>
          </div>
        </div>
      </section>
    </div>

    <div class="grid gap-6 xl:grid-cols-[minmax(320px,0.78fr)_minmax(0,1.22fr)]">
      <section class="space-y-6">
        <div
          :class="[
            'rounded-2xl border p-6',
            isDark ? 'border-white/10 bg-white/[0.045]' : 'border-black/10 bg-white shadow-sm',
          ]"
        >
          <h2 :class="['text-xl font-semibold', isDark ? 'text-white' : 'text-[#0d0d0d]']">运行控制</h2>
          <p :class="['mt-2 text-sm leading-6', isDark ? 'text-[#8893a3]' : 'text-gray-600']">按钮禁用规则严格对齐 checklist：ready 可启动，running 可暂停，paused/awaiting_human 可继续。</p>

          <div class="mt-6 space-y-4">
            <div :class="['rounded-2xl border px-4 py-4', isDark ? 'border-white/10 bg-[#0b1220]/70' : 'border-black/10 bg-[#f8f6ef]']">
              <div class="flex items-center justify-between gap-4">
                <div>
                  <div :class="['text-xs', isDark ? 'text-[#8893a3]' : 'text-gray-500']">当前状态</div>
                  <div :class="['mt-2 text-base font-semibold', isDark ? 'text-white' : 'text-[#0d0d0d]']">{{ statusLabel(projectStatus) }}</div>
                </div>
                <StatusBadge :status="statusLabel(projectStatus)" />
              </div>
            </div>

            <div class="grid gap-3 sm:grid-cols-3">
              <button
                type="button"
                :disabled="!buttonState.canStart"
                :class="[
                  'focus-ring inline-flex min-h-11 items-center justify-center rounded-xl px-4 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-60',
                  isDark ? 'bg-[#49dcb1] text-[#07100d] hover:bg-[#77f0cf]' : 'bg-emerald-600 text-white hover:bg-emerald-700',
                ]"
                @click="handleStart"
              >
                {{ studio.runnerBusy && buttonState.canStart ? '启动中...' : '开始运行' }}
              </button>
              <button
                type="button"
                :disabled="!buttonState.canPause"
                :class="[
                  'focus-ring inline-flex min-h-11 items-center justify-center rounded-xl px-4 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-60',
                  isDark ? 'bg-[#f778ba] text-[#07100d] hover:bg-[#ff9ccc]' : 'bg-rose-600 text-white hover:bg-rose-700',
                ]"
                @click="handlePause"
              >
                {{ studio.runnerBusy && buttonState.canPause ? '暂停中...' : '暂停运行' }}
              </button>
              <button
                type="button"
                :disabled="!buttonState.canResume"
                :class="[
                  'focus-ring inline-flex min-h-11 items-center justify-center rounded-xl px-4 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-60',
                  isDark ? 'bg-[#58a6ff] text-[#07100d] hover:bg-[#8fc5ff]' : 'bg-blue-600 text-white hover:bg-blue-700',
                ]"
                @click="handleResume"
              >
                {{ studio.runnerBusy && buttonState.canResume ? '恢复中...' : '继续运行' }}
              </button>
            </div>
          </div>
        </div>

        <div
          :class="[
            'rounded-2xl border p-6',
            isDark ? 'border-white/10 bg-white/[0.045]' : 'border-black/10 bg-white shadow-sm',
          ]"
        >
          <h2 :class="['text-xl font-semibold', isDark ? 'text-white' : 'text-[#0d0d0d]']">运行时指标</h2>
          <div class="mt-6 grid gap-4 sm:grid-cols-2">
            <article
              v-for="card in runtimeCards"
              :key="card.label"
              :class="['rounded-2xl border px-4 py-4', isDark ? 'border-white/10 bg-[#0b1220]/70' : 'border-black/10 bg-[#f8f6ef]']"
            >
              <div :class="['text-xs', isDark ? 'text-[#8893a3]' : 'text-gray-500']">{{ card.label }}</div>
              <div :class="['mt-2 text-lg font-semibold break-all', isDark ? 'text-white' : 'text-[#0d0d0d]']">{{ card.value }}</div>
            </article>
          </div>
        </div>
      </section>

      <section class="space-y-6">
        <div
          :class="[
            'rounded-2xl border p-6',
            isDark ? 'border-white/10 bg-white/[0.045]' : 'border-black/10 bg-white shadow-sm',
          ]"
        >
          <div class="flex items-center justify-between gap-4">
            <div>
              <h2 :class="['text-xl font-semibold', isDark ? 'text-white' : 'text-[#0d0d0d]']">章节推进轨道</h2>
              <p :class="['mt-2 text-sm leading-6', isDark ? 'text-[#8893a3]' : 'text-gray-600']">展示最近 10 章状态，让用户知道当前推进是否顺畅。</p>
            </div>
          </div>

          <div v-if="recentTimeline.length" class="mt-6 grid gap-3 md:grid-cols-2 xl:grid-cols-5">
            <div
              v-for="item in recentTimeline"
              :key="`${item.chapterNumber}-${item.status}`"
              :class="['rounded-2xl border px-4 py-4', timelineStateClass(item.status)]"
            >
              <div class="text-xs opacity-80">第{{ item.chapterNumber }}章</div>
              <div class="mt-2 text-sm font-semibold">{{ chapterStatusLabel(item.status) }}</div>
            </div>
          </div>
          <div v-else :class="['mt-6 rounded-2xl border px-4 py-5 text-sm', isDark ? 'border-white/10 bg-[#0b1220]/70 text-[#aeb8c5]' : 'border-black/10 bg-[#f8f6ef] text-gray-600']">
            暂无最近章节轨道数据。
          </div>
        </div>

        <div
          :class="[
            'rounded-2xl border p-6',
            isDark ? 'border-white/10 bg-white/[0.045]' : 'border-black/10 bg-white shadow-sm',
          ]"
        >
          <h2 :class="['text-xl font-semibold', isDark ? 'text-white' : 'text-[#0d0d0d]']">正文预览</h2>
          <div class="mt-6">
            <LivePreview
              :title="studio.previewTitle"
              :content="studio.draftText"
              :status="studio.previewStatus"
              :loading="studio.loadingPreview"
            />
          </div>
        </div>
      </section>
    </div>

    <section
      :class="[
        'rounded-2xl border p-6',
        isDark ? 'border-white/10 bg-white/[0.045]' : 'border-black/10 bg-white shadow-sm',
      ]"
    >
      <h2 :class="['text-xl font-semibold', isDark ? 'text-white' : 'text-[#0d0d0d]']">最近事件流</h2>
      <p :class="['mt-2 text-sm leading-6', isDark ? 'text-[#8893a3]' : 'text-gray-600']">默认展示最近 10~12 条事件，帮助判断是否卡在某个环节。</p>

      <div v-if="recentEvents.length" class="mt-6 grid gap-3 xl:grid-cols-2">
        <article
          v-for="(event, index) in recentEvents"
          :key="`${event.ts || event.message || 'event'}-${index}`"
          :class="['rounded-2xl border px-4 py-4', isDark ? 'border-white/10 bg-[#0b1220]/70' : 'border-black/10 bg-[#f8f6ef]']"
        >
          <div class="flex items-center justify-between gap-4">
            <span :class="['text-xs font-medium', isDark ? 'text-[#49dcb1]' : 'text-emerald-600']">{{ eventLevelLabel(event.level) }}</span>
            <span :class="['text-xs', isDark ? 'text-[#8893a3]' : 'text-gray-500']">{{ formatTime(event.ts) }}</span>
          </div>
          <p :class="['mt-2 text-sm leading-6', isDark ? 'text-white' : 'text-[#0d0d0d]']">{{ event.message || event.type || '后端事件' }}</p>
        </article>
      </div>
      <div v-else :class="['mt-6 rounded-2xl border px-4 py-5 text-sm', isDark ? 'border-white/10 bg-[#0b1220]/70 text-[#aeb8c5]' : 'border-black/10 bg-[#f8f6ef] text-gray-600']">
        当前没有 recent events，可能后端尚未返回事件流。
      </div>
    </section>
  </div>
</template>
