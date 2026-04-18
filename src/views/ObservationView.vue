<script setup>
import { computed, inject, onBeforeUnmount, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'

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
  { label: '运行状态', value: statusLabel(projectStatus.value) },
  { label: '当前 Skill', value: project.value?.styleSkillId || '未绑定' },
])

const runtimeCards = computed(() => [
  { label: '队列待处理', value: runtime.value.queuePending ?? 0 },
  { label: '待人工指令', value: runtime.value.pendingHumanCommands ?? 0 },
  { label: '待反馈提示', value: runtime.value.promptFeedbackPending ?? 0 },
  { label: '最新 Chunk Pack', value: runtime.value.latestChunkPack || '暂无' },
])

const runnerCards = computed(() => [
  { label: '进程状态', value: runnerAliveLabel.value },
  { label: 'PID', value: runnerState.value?.pid ?? '暂无' },
  { label: 'Started At', value: formatTime(runnerState.value?.startedAt) },
  { label: 'Log Path', value: runnerState.value?.logPath || '暂无' },
])
const visibleStatusError = computed(() => {
  const message = (studio.statusError || '').trim()
  return message && message !== 'Failed to fetch' ? message : ''
})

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

function timelineTone(status) {
  const map = {
    committed: 'olive',
    reviewed: 'olive',
    reviewing: 'amber',
    writing: 'blue',
    planned: 'plain',
    pending: 'plain',
    rejected: 'rose',
  }

  return map[status] || 'plain'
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
  <div class="maliang-shell min-h-screen text-[#4b3425]">
    <aside class="maliang-sidebar">
      <div class="maliang-project-card">
        <div class="maliang-book-icon">书</div>
        <div class="min-w-0 flex-1">
          <p class="maliang-sidebar-caption">当前项目</p>
          <div class="truncate text-lg font-semibold">{{ project?.title || '未命名新书' }}</div>
        </div>
        <button class="maliang-icon-button" type="button" @click="router.push('/studio')">←</button>
      </div>

      <div class="maliang-tabs">
        <button type="button" class="maliang-tab">设定</button>
        <button type="button" class="maliang-tab">章纲</button>
        <button type="button" class="maliang-tab maliang-tab-active">目录</button>
      </div>

      <div class="maliang-search-box">
        <span>⌕</span>
        <input type="text" disabled placeholder="搜索章节…" />
      </div>

      <div class="maliang-sidebar-stats">
        <span>{{ Number(project?.targetVolumes) || 0 }} 卷</span>
        <span>·</span>
        <span>{{ Number(project?.targetChapters) || 0 }} 章</span>
      </div>

      <div class="maliang-outline-empty">
        <div class="maliang-outline-title">写作启动清单</div>
        <ul>
          <li :class="project?.projectId ? 'done' : ''">填写标题、题材与项目目录</li>
          <li :class="project?.projectId ? 'done' : ''">生成并确认大纲</li>
          <li :class="project?.projectId ? 'done' : ''">配置卷章规模与节奏</li>
          <li :class="project?.projectId ? 'done' : ''">创建小说并进入观测站</li>
        </ul>
      </div>
    </aside>

    <main class="maliang-main">
      <header class="maliang-topbar">
        <div class="maliang-topbar-left">
          <button type="button" class="maliang-nav-button" @click="router.push('/studio')">返回</button>
          <button type="button" class="maliang-nav-button" @click="router.push('/creation')">写作</button>
          <button type="button" class="maliang-nav-button maliang-nav-button-active" @click="router.push('/observation')">写作观测站</button>
        </div>
        <div class="maliang-topbar-right">
          <button type="button" class="maliang-pill-button" @click="router.push('/creation')">AI 助手</button>
        </div>
      </header>

      <section class="maliang-hero-card slim-hero">
        <div>
          <p class="maliang-eyebrow">Runtime Observatory</p>
          <h1>{{ project?.title || '写作观测站' }}</h1>
          <p class="maliang-hero-copy">
            我把右侧复杂信息抽掉了，主区只保留“当前章节、评分、运行状态、正文预览、事件流”这些最重要的内容，整体更像参考页那种留白更足的工作区。
          </p>
        </div>
        <div class="maliang-hero-actions compact-actions">
          <button type="button" class="maliang-primary-action" :disabled="!buttonState.canStart" @click="handleStart">开始运行</button>
          <button type="button" class="maliang-secondary-action" @click="router.push('/creation')">返回创作启动页</button>
        </div>
      </section>

      <section class="maliang-quick-grid compact-facts">
        <article v-for="fact in topFacts" :key="fact.label" class="maliang-quick-card info-card compact-card">
          <span class="maliang-quick-index">{{ fact.label }}</span>
          <strong>{{ fact.value }}</strong>
        </article>
      </section>

      <div v-if="visibleStatusError" class="maliang-error-banner">
        {{ visibleStatusError }}
      </div>

      <section class="maliang-canvas">
        <div class="maliang-grid two-col balanced-grid">
          <section class="maliang-panel current-panel">
            <div class="maliang-section-title-row">
              <div>
                <p class="maliang-eyebrow">当前章节</p>
                <h2>当前章节主卡</h2>
              </div>
              <span class="maliang-status-pill">{{ chapterStatusLabel(activeChunk?.status || projectStatus) }}</span>
            </div>

            <div v-if="currentChapter" class="maliang-current-chapter">
              <div class="maliang-metric-box hero-metric">
                <span>当前章号</span>
                <strong>第{{ currentChapter.chapterNumber }}章</strong>
              </div>
              <div class="maliang-grid two-mini-col compact-top">
                <div class="maliang-mini-box">
                  <span>当前阶段</span>
                  <strong>{{ chapterStatusLabel(currentChapter.status || activeChunk?.status) }}</strong>
                </div>
                <div class="maliang-mini-box">
                  <span>重写次数</span>
                  <strong>{{ currentChapter.rewriteAttempt ?? 0 }}</strong>
                </div>
              </div>
              <div class="maliang-note-box compact-top">
                <span class="maliang-note-label">Rewrite Notes</span>
                <div v-if="currentChapter.rewriteNotes?.length" class="maliang-tag-row compact-top">
                  <span v-for="note in currentChapter.rewriteNotes" :key="note" class="maliang-tag">{{ note }}</span>
                </div>
                <p v-else class="maliang-soft-copy">当前没有 rewrite notes。</p>
              </div>
            </div>
            <div v-else class="maliang-tip-box compact-top">当前暂无进行中的章节。可能项目尚未启动，或当前运行窗口还未分配 active chunk。</div>
          </section>

          <section class="maliang-panel score-panel">
            <div class="maliang-section-title-row">
              <div>
                <p class="maliang-eyebrow">最近评分</p>
                <h2>评分与运行摘要</h2>
              </div>
            </div>

            <div class="maliang-summary-strip">
              <div class="maliang-summary-card">
                <span>进程状态</span>
                <strong>{{ runnerAliveLabel }}</strong>
              </div>
              <div class="maliang-summary-card">
                <span>PID</span>
                <strong>{{ runnerState?.pid ?? '暂无' }}</strong>
              </div>
              <div class="maliang-summary-card wide">
                <span>最新 Chunk Pack</span>
                <strong>{{ runtime.latestChunkPack || '暂无' }}</strong>
              </div>
            </div>

            <div v-if="latestScore" class="maliang-score-wrap compact-top">
              <div class="maliang-score-number small">{{ latestScore.score }}</div>
              <div class="maliang-grid two-mini-col compact-top">
                <div class="maliang-mini-box">
                  <span>Decision</span>
                  <strong>{{ decisionLabel(latestScore.decision) }}</strong>
                </div>
                <div class="maliang-mini-box">
                  <span>Technical Gate</span>
                  <strong>{{ latestScore.technicalGate || '暂无' }}</strong>
                </div>
              </div>
            </div>
            <div v-else class="maliang-tip-box compact-top">暂无最近评分，可能项目还未产出完成章节。</div>
          </section>
        </div>


        <div class="maliang-grid two-col balanced-grid compact-top">
          <section class="maliang-panel">
            <div class="maliang-section-title-row">
              <div>
                <p class="maliang-eyebrow">章节轨道</p>
                <h2>最近 10 章推进</h2>
              </div>
            </div>
            <div v-if="recentTimeline.length" class="maliang-timeline-grid roomy-grid">
              <div
                v-for="item in recentTimeline"
                :key="`${item.chapterNumber}-${item.status}`"
                class="maliang-timeline-card simple-tone"
                :class="`tone-${timelineTone(item.status)}`"
              >
                <span>第{{ item.chapterNumber }}章</span>
                <strong>{{ chapterStatusLabel(item.status) }}</strong>
              </div>
            </div>
            <div v-else class="maliang-tip-box compact-top">暂无最近章节轨道数据。</div>
          </section>

          <section class="maliang-panel">
            <div class="maliang-section-title-row">
              <div>
                <p class="maliang-eyebrow">运行时指标</p>
                <h2>Runtime Metrics</h2>
              </div>
            </div>
            <div class="maliang-runtime-grid roomy-grid">
              <div v-for="card in runtimeCards" :key="card.label" class="maliang-mini-box">
                <span>{{ card.label }}</span>
                <strong>{{ card.value }}</strong>
              </div>
            </div>
          </section>
        </div>

        <section class="maliang-panel compact-top">
          <div class="maliang-section-title-row">
            <div>
              <p class="maliang-eyebrow">最近事件流</p>
              <h2>事件时间线</h2>
            </div>
          </div>
          <div v-if="recentEvents.length" class="maliang-events-list">
            <article v-for="(event, index) in recentEvents" :key="`${event.ts || event.message || 'event'}-${index}`" class="maliang-event-row">
              <div class="maliang-event-meta">
                <span class="maliang-event-level">{{ eventLevelLabel(event.level) }}</span>
                <span class="maliang-event-time">{{ formatTime(event.ts) }}</span>
              </div>
              <p>{{ event.message || event.type || '后端事件' }}</p>
            </article>
          </div>
          <div v-else class="maliang-tip-box compact-top">当前没有 recent events，可能后端尚未返回事件流。</div>
        </section>
      </section>

    </main>
  </div>
</template>

<style scoped>
.maliang-shell {
  display: grid;
  grid-template-columns: 300px minmax(0, 1fr);
  background:
    radial-gradient(circle at top left, rgba(237, 204, 155, 0.2), transparent 28%),
    linear-gradient(180deg, #f7efdf 0%, #f1e6d0 100%);
}

.maliang-sidebar {
  min-height: 100vh;
  border-right: 1px solid rgba(133, 99, 72, 0.12);
  background: rgba(246, 237, 219, 0.76);
  padding: 24px 18px 20px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  backdrop-filter: blur(18px);
}

.maliang-project-card,
.maliang-panel,
.maliang-hero-card,
.maliang-quick-card,
.maliang-footer-bar,
.maliang-outline-empty,
.maliang-side-panel,
.maliang-canvas {
  border: 1px solid rgba(138, 104, 76, 0.12);
  background: rgba(255, 251, 243, 0.9);
  box-shadow: 0 10px 24px rgba(98, 70, 45, 0.05);
}

.maliang-project-card {
  display: flex;
  align-items: center;
  gap: 14px;
  border-radius: 22px;
  padding: 15px;
}

.maliang-book-icon {
  width: 44px;
  height: 44px;
  border-radius: 16px;
  display: grid;
  place-items: center;
  background: linear-gradient(180deg, #d7ab67, #c28a45);
  color: #fff9ef;
  font-weight: 700;
}

.maliang-sidebar-caption,
.maliang-eyebrow,
.maliang-event-time,
.maliang-quick-index,
.maliang-note-label {
  font-size: 12px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: #9a7c66;
}

.maliang-icon-button,
.maliang-tab,
.maliang-side-chip,
.maliang-nav-button,
.maliang-pill-button,
.maliang-primary-action,
.maliang-secondary-action,
.maliang-rose-action,
.maliang-blue-action {
  transition: all 0.2s ease;
}

.maliang-icon-button,
.maliang-pill-button,
.maliang-nav-button,
.maliang-side-chip,
.maliang-secondary-action {
  border: 1px solid rgba(138, 104, 76, 0.12);
  background: rgba(255, 248, 234, 0.92);
  color: #654734;
}

.maliang-icon-button {
  width: 38px;
  height: 38px;
  border-radius: 12px;
}

.maliang-tabs {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 8px;
}

.maliang-tab {
  border: none;
  border-radius: 14px;
  padding: 10px 8px;
  background: rgba(246, 235, 212, 0.92);
  color: #8a6d59;
  font-size: 14px;
}

.maliang-tab-active,
.maliang-nav-button-active {
  background: linear-gradient(180deg, #f0cf8a, #e3bc72);
  color: #5b3d21;
}

.maliang-search-box {
  display: flex;
  align-items: center;
  gap: 10px;
  border-radius: 16px;
  padding: 12px 14px;
  border: 1px solid rgba(138, 104, 76, 0.1);
  background: rgba(255, 248, 234, 0.7);
}

.maliang-search-box input {
  flex: 1;
  border: none;
  background: transparent;
  outline: none;
  color: #8c715f;
}

.maliang-sidebar-stats,
.maliang-side-actions,
.maliang-topbar-left,
.maliang-topbar-right,
.maliang-hero-actions,
.maliang-tag-row,
.maliang-footer-copy,
.maliang-section-title-row,
.maliang-event-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.maliang-sidebar-stats,
.maliang-soft-copy,
.maliang-event-row p {
  color: #7e6251;
}

.maliang-side-chip,
.maliang-nav-button,
.maliang-pill-button,
.maliang-secondary-action,
.maliang-primary-action,
.maliang-rose-action,
.maliang-blue-action {
  border-radius: 999px;
  padding: 10px 16px;
  font-size: 14px;
}

.maliang-primary-action {
  border: none;
  background: linear-gradient(180deg, #d89e55, #c18235);
  color: #fffaf3;
}

.maliang-rose-action,
.maliang-blue-action {
  border: none;
  color: #fffaf3;
}

.maliang-rose-action { background: linear-gradient(180deg, #d47d78, #bb5f5b); }
.maliang-blue-action { background: linear-gradient(180deg, #7a9bd0, #577ab1); }
.full { width: 100%; justify-content: center; }

.maliang-primary-action:disabled,
.maliang-secondary-action:disabled,
.maliang-rose-action:disabled,
.maliang-blue-action:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

.maliang-outline-empty,
.maliang-tip-box,
.maliang-preview-body,
.maliang-mini-box,
.maliang-timeline-card,
.maliang-summary-card,
.maliang-note-box,
.maliang-metric-box,
.maliang-event-row {
  border-radius: 20px;
  padding: 16px;
  border: 1px solid rgba(138, 104, 76, 0.1);
  background: rgba(248, 241, 227, 0.7);
}

.maliang-outline-title,
.maliang-panel-title,
.maliang-side-panel-title,
.maliang-section-title-row h2 {
  font-size: 16px;
  font-weight: 700;
  color: #5d4332;
}

.maliang-outline-empty ul {
  margin: 12px 0 0;
  padding-left: 18px;
  color: #7e6251;
  line-height: 1.65;
}

.maliang-side-footer {
  margin-top: auto;
  padding-top: 14px;
  border-top: 1px solid rgba(138, 104, 76, 0.1);
}

.maliang-side-panel.small-pad { padding: 16px; }

.maliang-main {
  min-width: 0;
  padding: 18px 22px 22px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.maliang-topbar {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  align-items: center;
  border-radius: 20px;
  padding: 12px 16px;
  background: rgba(252, 247, 236, 0.72);
  border: 1px solid rgba(138, 104, 76, 0.1);
}

.maliang-topbar-right {
  align-items: center;
  color: #8c715f;
  font-size: 14px;
}

.maliang-hero-card {
  border-radius: 26px;
  padding: 24px 26px;
  display: flex;
  justify-content: space-between;
  gap: 20px;
  align-items: flex-end;
}

.maliang-hero-card h1 {
  margin: 6px 0 0;
  font-size: clamp(28px, 3.8vw, 40px);
  line-height: 1.08;
  font-family: 'Lora', serif;
  color: #563a29;
}

.maliang-hero-copy {
  margin-top: 10px;
  max-width: 760px;
  color: #846957;
  line-height: 1.75;
}

.compact-actions { align-items: center; }
.slim-hero { padding-bottom: 22px; }

.maliang-quick-grid,
.maliang-grid.two-col,
.maliang-grid.two-mini-col {
  display: grid;
  gap: 14px;
}

.maliang-quick-grid { grid-template-columns: repeat(4, minmax(0, 1fr)); }
.maliang-grid.two-col { grid-template-columns: repeat(2, minmax(0, 1fr)); }
.maliang-grid.two-mini-col { grid-template-columns: repeat(2, minmax(0, 1fr)); }

.compact-facts .compact-card { padding: 16px 18px; }
.compact-card strong { display: block; margin-top: 10px; font-size: 20px; color: #573d2a; }

.maliang-canvas {
  border-radius: 28px;
  padding: 18px;
}

.balanced-grid { align-items: start; }
.current-panel,
.score-panel,
.spacious-panel { min-height: 100%; }

.maliang-panel {
  border-radius: 26px;
  padding: 20px;
}

.maliang-section-title-row {
  justify-content: space-between;
  align-items: flex-start;
}

.maliang-section-title-row h2 {
  margin: 6px 0 0;
  font-size: 22px;
}

.maliang-status-pill {
  border-radius: 999px;
  padding: 8px 12px;
  background: rgba(227, 196, 152, 0.34);
  color: #6e4f39;
  font-size: 12px;
  font-weight: 700;
}

.maliang-current-chapter,
.maliang-summary-strip,
.maliang-score-wrap,
.maliang-events-list,
.maliang-progress-stack {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.maliang-summary-strip {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
}

.maliang-summary-card.wide { grid-column: span 1; }

.maliang-summary-card span,
.maliang-mini-box span,
.maliang-metric-box span,
.maliang-timeline-card span {
  color: #8c715f;
}

.maliang-metric-box strong,
.maliang-mini-box strong,
.maliang-summary-card strong,
.maliang-timeline-card strong {
  display: block;
  margin-top: 8px;
  color: #563b29;
  font-weight: 700;
}

.hero-metric strong { font-size: 30px; }
.maliang-score-number.small { font-size: 54px; line-height: 1; font-weight: 700; color: #5a3e2a; }

.maliang-preview-body.roomy {
  margin-top: 16px;
  min-height: 340px;
  white-space: pre-wrap;
  line-height: 1.95;
  color: #5b3f2d;
  overflow: auto;
  padding: 24px;
}

.roomy-grid { gap: 12px; }
.maliang-runtime-grid,
.maliang-timeline-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

.maliang-timeline-card.simple-tone { background: rgba(248, 241, 227, 0.74); }
.maliang-timeline-card.tone-olive { background: rgba(226, 233, 205, 0.9); }
.maliang-timeline-card.tone-amber { background: rgba(248, 231, 194, 0.92); }
.maliang-timeline-card.tone-blue { background: rgba(214, 226, 243, 0.94); }
.maliang-timeline-card.tone-rose { background: rgba(247, 220, 216, 0.92); }

.maliang-event-row {
  padding: 14px 16px;
}

.maliang-event-meta {
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.maliang-event-level {
  font-size: 12px;
  font-weight: 700;
  color: #9b7548;
}

.compact-top { margin-top: 14px; }
.maliang-note-box .maliang-soft-copy { margin-top: 10px; }

.maliang-footer-bar {
  border-radius: 22px;
  padding: 14px 16px;
  display: flex;
  justify-content: space-between;
  gap: 16px;
  align-items: center;
  position: sticky;
  bottom: 14px;
}

.maliang-footer-copy {
  color: #8c715f;
  font-size: 14px;
}

.maliang-error-banner {
  border-radius: 16px;
  padding: 12px 14px;
  border: 1px solid rgba(179, 80, 77, 0.22);
  background: rgba(255, 231, 227, 0.75);
  color: #b3504d;
}

@media (max-width: 1280px) {
  .maliang-shell,
  .maliang-quick-grid,
  .maliang-grid.two-col,
  .maliang-summary-strip {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 900px) {
  .maliang-main,
  .maliang-sidebar { padding: 16px; }

  .maliang-topbar,
  .maliang-hero-card,
  .maliang-footer-bar {
    flex-direction: column;
    align-items: stretch;
  }

  .maliang-runtime-grid,
  .maliang-timeline-grid,
  .maliang-grid.two-mini-col {
    grid-template-columns: 1fr;
  }
}
</style>
