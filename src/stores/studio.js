import { defineStore } from 'pinia'

import { api } from '@/services/api'

const STATUS_LABELS = {
  ready: '待运行',
  running: '创作中',
  paused: '已暂停',
  awaiting_human: '等待人工确认',
  error: '运行异常',
  done: '已完成',
  unknown: '未知状态',
}

const CHUNK_STATUS_LABELS = {
  idle: '待运行',
  planned: '已规划',
  writing: '写作中',
  written: '已写完',
  reviewing: '审核中',
  reviewed: '审核通过',
  rejected: '已退稿',
  committed: '已入库',
  review_blocked: '审核阻塞',
  reducing: '整理中',
}

const EMPTY_WORK = {
  id: 'empty',
  projectId: '',
  projectRoot: '',
  title: '尚未连接项目',
  genre: '未加载',
  status: '待运行',
  statusCode: 'ready',
  words: 0,
  updatedAt: '暂无',
  progress: 0,
  accent: '#49dcb1',
  cover: 'linear-gradient(135deg, #172033 0%, #58a6ff 48%, #49dcb1 100%)',
  summary: '等待后端返回当前小说项目。',
  chapters: [],
  metricLabel: '稳定章节',
  updatedLabel: 'Runner 心跳',
}

function clock() {
  return new Date().toLocaleTimeString('zh-CN', {
    hour12: false,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  })
}

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max)
}

function formatDateTime(value) {
  if (!value) return '暂无'

  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value

  return new Intl.DateTimeFormat('zh-CN', {
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date)
}

function statusLabel(status) {
  return STATUS_LABELS[status] ?? status ?? STATUS_LABELS.unknown
}

function chunkStatusLabel(status) {
  return CHUNK_STATUS_LABELS[status] ?? statusLabel(status)
}

function projectAccent(status) {
  const map = {
    ready: '#58a6ff',
    running: '#49dcb1',
    paused: '#f778ba',
    awaiting_human: '#ffd166',
    error: '#f778ba',
    done: '#8fc5ff',
  }

  return map[status] ?? '#49dcb1'
}

function projectCover(status) {
  const accent = projectAccent(status)
  return `linear-gradient(135deg, #172033 0%, ${accent} 48%, #49dcb1 100%)`
}

function estimateStableChapterCount(project, summary) {
  if (summary?.stableChapterCount !== undefined) return summary.stableChapterCount
  if (project?.nextChapterNumber) return Math.max(project.nextChapterNumber - 1, 0)
  return 0
}

function buildWork(project, summary, statusSnapshot) {
  if (!project) return { ...EMPTY_WORK }

  const stableChapterCount = estimateStableChapterCount(project, summary)
  const targetChapters = Number(project.targetChapters) || 0
  const progress = targetChapters ? clamp((stableChapterCount / targetChapters) * 100, 0, 100) : 0
  const nextChapterNumber = summary?.nextChapterNumber ?? project.nextChapterNumber
  const currentVolume = summary?.currentVolume ?? project.currentVolume

  return {
    id: project.projectId || project.projectRoot || 'current-project',
    projectId: project.projectId,
    projectRoot: project.projectRoot,
    title: project.title || '未命名项目',
    genre: project.genre || '未分类',
    status: statusLabel(project.status),
    statusCode: project.status || 'unknown',
    words: stableChapterCount,
    updatedAt: formatDateTime(project.lastRunnerHeartbeat),
    progress,
    accent: projectAccent(project.status),
    cover: projectCover(project.status),
    summary: [
      currentVolume ? `当前卷 ${currentVolume}` : '',
      nextChapterNumber ? `下一章 ${nextChapterNumber}` : '',
      targetChapters ? `目标 ${targetChapters} 章` : '',
      statusSnapshot?.latestScore?.score ? `最近评分 ${statusSnapshot.latestScore.score}` : '',
    ]
      .filter(Boolean)
      .join(' · ') || '当前项目已连接，等待后端返回更多运行信息。',
    chapters: mapTimelineToChapters(statusSnapshot?.recentTimeline, nextChapterNumber),
    metricLabel: '稳定章节',
    updatedLabel: 'Runner 心跳',
  }
}

function mapTimelineToChapters(timeline, nextChapterNumber) {
  if (Array.isArray(timeline) && timeline.length) {
    return timeline.map((item) => ({
      title: item.chapterNumber ? `第${item.chapterNumber}章` : '章节',
      status: chapterStatus(item.status, item.chapterNumber, nextChapterNumber),
      rawStatus: item.status,
    }))
  }

  if (!nextChapterNumber) return []

  const start = Math.max(nextChapterNumber - 3, 1)
  return Array.from({ length: 4 }, (_, index) => {
    const chapterNumber = start + index
    return {
      title: `第${chapterNumber}章`,
      status: chapterNumber < nextChapterNumber ? 'done' : chapterNumber === nextChapterNumber ? 'active' : 'idle',
      rawStatus: chapterNumber < nextChapterNumber ? 'committed' : 'pending',
    }
  })
}

function chapterStatus(status, chapterNumber, nextChapterNumber) {
  if (['committed', 'done', 'reviewed', 'pass', 'pass_with_notes'].includes(status)) return 'done'
  if (['pending', 'planned', 'writing', 'written', 'reviewing', 'review_blocked', 'failed_draft_archived', 'rejected'].includes(status)) return 'active'
  if (chapterNumber === nextChapterNumber) return 'active'
  return 'idle'
}

function eventsToLogs(events) {
  if (!Array.isArray(events) || events.length === 0) {
    return [
      {
        id: 'empty-log',
        type: 'Info',
        message: '等待后端事件流。',
        time: clock(),
      },
    ]
  }

  return events.map((event, index) => ({
    id: `${event.ts || 'event'}-${event.type || 'unknown'}-${index}`,
    type: levelToType(event.level),
    message: event.message || event.type || '后端事件',
    time: formatLogTime(event.ts),
  }))
}

function levelToType(level) {
  const map = {
    info: 'Info',
    warn: 'Warn',
    warning: 'Warn',
    error: 'Error',
  }

  return map[level] ?? 'Info'
}

function formatLogTime(value) {
  if (!value) return clock()

  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return String(value).slice(11, 19) || clock()

  return date.toLocaleTimeString('zh-CN', {
    hour12: false,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  })
}

function getErrorMessage(error) {
  if (!error) return '未知错误'
  return error.message || String(error)
}

function buildForgePayload(payload) {
  return {
    projectRoot: payload.projectRoot,
    title: payload.title,
    genre: payload.genre,
    authorStyleSkill: payload.authorStyleSkill,
    targetChapters: Number(payload.targetChapters) || 500,
    targetVolumes: Number(payload.targetVolumes) || 10,
    intro: payload.intro?.trim() || '',
  }
}

function previewChapterNumber(snapshot) {
  const activeNumber = snapshot?.activeChunk?.chapterNumbers?.[0]
  if (activeNumber) return activeNumber
  if (snapshot?.latestScore?.chapterNumber) return snapshot.latestScore.chapterNumber
  return snapshot?.project?.nextChapterNumber ? Math.max(snapshot.project.nextChapterNumber - 1, 1) : null
}

function shouldLoadDraft(snapshot) {
  return ['writing', 'written', 'reviewing', 'review_blocked', 'rejected'].includes(snapshot?.activeChunk?.status)
}

export const useStudioStore = defineStore('studio', {
  state: () => ({
    activeWorkId: '',
    project: null,
    homeSummary: null,
    statusSnapshot: null,
    runnerState: null,
    chapterPreview: null,
    styleSkills: [],
    outlineDraft: '',
    savedForge: null,
    connection: 'connected',
    error: '',
    forgeError: '',
    statusError: '',
    loadingHome: false,
    loadingStatus: false,
    loadingForge: false,
    loadingPreview: false,
    runnerBusy: false,
    pollTimer: null,
    lastUpdatedAt: '',
    logs: [],
  }),
  getters: {
    works(state) {
      return state.project ? [buildWork(state.project, state.homeSummary, state.statusSnapshot)] : []
    },
    activeWork(state) {
      return state.project ? buildWork(state.project, state.homeSummary, state.statusSnapshot) : { ...EMPTY_WORK }
    },
    isRunning(state) {
      return state.project?.status === 'running' || ['writing', 'reviewing', 'reducing'].includes(state.statusSnapshot?.activeChunk?.status)
    },
    draftText(state) {
      return state.chapterPreview?.content || ''
    },
    previewTitle(state) {
      if (state.chapterPreview?.title) return state.chapterPreview.title

      const chapterNumber = previewChapterNumber(state.statusSnapshot)
      return chapterNumber ? `第${chapterNumber}章` : state.project?.title || '章节预览'
    },
    previewStatus(state) {
      return chunkStatusLabel(state.statusSnapshot?.activeChunk?.status || state.chapterPreview?.status || state.project?.status)
    },
    statusMetrics(state) {
      const runtime = state.statusSnapshot?.runtime || {}
      const project = state.statusSnapshot?.project || state.project || {}
      const summary = state.homeSummary || {}

      return {
        stableChapterCount: summary.stableChapterCount ?? estimateStableChapterCount(project, summary),
        nextChapterNumber: summary.nextChapterNumber ?? project.nextChapterNumber ?? '-',
        queuePending: runtime.queuePending ?? summary.queuePending ?? 0,
        promptFeedbackPending: runtime.promptFeedbackPending ?? summary.promptFeedbackPending ?? 0,
        pendingHumanCommands: runtime.pendingHumanCommands ?? 0,
        latestScore: state.statusSnapshot?.latestScore?.score ?? summary.latestScore ?? '-',
        writerPromptVersion: project.writerPromptVersion ?? '-',
        latestChunkPack: runtime.latestChunkPack || '暂无',
        todayWords: summary.todayWords ?? 0,
      }
    },
    recentEvents(state) {
      return state.statusSnapshot?.recentEvents || []
    },
    currentChapter(state) {
      return state.statusSnapshot?.activeChunk?.chapters?.[0] || null
    },
  },
  actions: {
    async loadHome() {
      this.loadingHome = true
      this.error = ''

      try {
        const [projectResponse, homeResponse] = await Promise.all([api.getCurrentProject(), api.getHomeDashboard()])

        if (projectResponse?.project) {
          this.applyProject(projectResponse.project)
        } else if (!this.project) {
          this.project = null
          this.activeWorkId = ''
        }

        this.homeSummary = homeResponse?.summary || null
        this.connection = 'connected'
      } catch (error) {
        this.connection = 'disconnected'
        this.error = getErrorMessage(error)
        this.logs = eventsToLogs([
          {
            level: 'error',
            message: `首页数据加载失败：${this.error}`,
          },
        ])
      } finally {
        this.loadingHome = false
      }
    },
    async loadStyleSkills() {
      this.forgeError = ''

      try {
        const response = await api.getStyleSkills()
        this.styleSkills = response?.items || []
      } catch (error) {
        this.forgeError = getErrorMessage(error)
        this.styleSkills = []
      }
    },
    async generateOutlineDraft(payload) {
      this.loadingForge = true
      this.forgeError = ''

      try {
        const response = await api.createOutlineDraft(buildForgePayload(payload))
        this.outlineDraft = response?.draft?.outlineMarkdown || ''
        return response?.draft || null
      } catch (error) {
        this.forgeError = getErrorMessage(error)
        throw error
      } finally {
        this.loadingForge = false
      }
    },
    async createNovel(payload) {
      this.loadingForge = true
      this.forgeError = ''

      try {
        const forgePayload = buildForgePayload(payload)
        let outlineMarkdown = (payload.outlineMarkdown || this.outlineDraft || '').trim()

        if (!outlineMarkdown) {
          const draft = await api.createOutlineDraft(forgePayload)
          outlineMarkdown = draft?.draft?.outlineMarkdown || ''
          this.outlineDraft = outlineMarkdown
        }

        const created = await api.createProject({
          ...forgePayload,
          outlineMarkdown,
          chunkSize: Number(payload.chunkSize) || 1,
        })

        this.savedForge = created

        const projectId = created?.saved?.projectId

        this.applyProject({
          projectId,
          projectRoot: created?.saved?.projectRoot || forgePayload.projectRoot,
          title: forgePayload.title,
          genre: forgePayload.genre,
          targetChapters: forgePayload.targetChapters,
          targetVolumes: forgePayload.targetVolumes,
          styleSkillId: forgePayload.authorStyleSkill,
          status: created?.initialized?.status || 'ready',
        })

        if (!projectId) {
          throw new Error('项目创建成功但未返回 projectId，无法启动 Runner。')
        }

        await api.startRunner(projectId, {
          maxSteps: 200000,
          sleepSeconds: 1,
        })

        this.applyProject({
          projectId,
          status: 'running',
        })

        return created
      } catch (error) {
        this.forgeError = getErrorMessage(error)
        throw error
      } finally {
        this.loadingForge = false
      }
    },
    async loadStatus(options = {}) {
      this.loadingStatus = !options.silent
      this.statusError = ''

      try {
        if (!this.project && !options.projectId) {
          await this.loadHome()
        }

        const projectId = options.projectId || this.project?.projectId || this.activeWork.projectId
        const response = await api.getStatus(projectId)

        this.statusSnapshot = response
        this.applyProject(response?.project)
        this.homeSummary = {
          ...(this.homeSummary || {}),
          nextChapterNumber: response?.project?.nextChapterNumber ?? this.homeSummary?.nextChapterNumber,
          currentVolume: response?.project?.currentVolume ?? this.homeSummary?.currentVolume,
          status: response?.project?.status ?? this.homeSummary?.status,
          queuePending: response?.runtime?.queuePending ?? this.homeSummary?.queuePending,
          promptFeedbackPending: response?.runtime?.promptFeedbackPending ?? this.homeSummary?.promptFeedbackPending,
          latestScore: response?.latestScore?.score ?? this.homeSummary?.latestScore,
        }
        this.logs = eventsToLogs(response?.recentEvents)
        this.connection = 'connected'
        this.lastUpdatedAt = clock()
        await Promise.all([
          this.loadChapterPreview(),
          this.loadRunnerState({ projectId, silent: true }),
        ])
      } catch (error) {
        this.connection = 'disconnected'
        this.statusError = getErrorMessage(error)
        this.logs = eventsToLogs([
          {
            level: 'error',
            message: `运行状态加载失败：${this.statusError}`,
          },
        ])
      } finally {
        this.loadingStatus = false
      }
    },
    async loadRunnerState(options = {}) {
      const projectId = options.projectId || this.project?.projectId
      if (!projectId) {
        this.runnerState = null
        return null
      }

      try {
        const state = await api.getRunnerState(projectId)
        this.runnerState = state
        return state
      } catch (error) {
        if (!options.silent) {
          this.statusError = getErrorMessage(error)
        }
        this.runnerState = null
        return null
      }
    },
    async loadChapterPreview() {
      const projectId = this.project?.projectId
      const chapterNumber = previewChapterNumber(this.statusSnapshot)

      if (!projectId || !chapterNumber) {
        this.chapterPreview = null
        return
      }

      this.loadingPreview = true

      try {
        let response = null

        if (shouldLoadDraft(this.statusSnapshot)) {
          try {
            response = await api.getChapterDraft(projectId, chapterNumber)
          } catch {
            response = await api.getChapter(projectId, chapterNumber)
          }
        } else {
          response = await api.getChapter(projectId, chapterNumber)
        }

        this.chapterPreview = response
      } catch {
        this.chapterPreview = {
          chapterNumber,
          title: `第${chapterNumber}章`,
          status: this.statusSnapshot?.activeChunk?.status || 'pending',
          content: '',
        }
      } finally {
        this.loadingPreview = false
      }
    },
    applyProject(project) {
      if (!project) return

      this.project = {
        ...(this.project || {}),
        ...project,
      }
      this.activeWorkId = this.project.projectId || this.project.projectRoot || 'current-project'
    },
    selectWork(id) {
      this.activeWorkId = id
      return this.loadStatus()
    },
    async startAgent() {
      if (!this.project) {
        await this.loadHome()
      }

      if (!this.project?.projectId) {
        this.statusError = '缺少 projectId，无法启动 Runner。'
        return
      }

      this.runnerBusy = true
      this.statusError = ''

      try {
        await api.startRunner(this.project.projectId, {
          maxSteps: 200000,
          sleepSeconds: 1,
        })
        await this.loadStatus()
        this.startPolling()
      } catch (error) {
        this.statusError = getErrorMessage(error)
        throw error
      } finally {
        this.runnerBusy = false
      }
    },
    async pauseAgent() {
      if (!this.project?.projectId) return

      this.runnerBusy = true
      this.statusError = ''

      try {
        await api.stopRunner(this.project.projectId)
        await this.loadStatus()
        this.stopPolling()
      } catch (error) {
        this.statusError = getErrorMessage(error)
        throw error
      } finally {
        this.runnerBusy = false
      }
    },
    async resumeAgent() {
      if (!this.project?.projectId) return

      this.runnerBusy = true
      this.statusError = ''

      try {
        await api.resumeRunner(this.project.projectId, {
          maxSteps: 200000,
          sleepSeconds: 1,
        })
        await this.loadStatus()
        this.startPolling()
      } catch (error) {
        this.statusError = getErrorMessage(error)
        throw error
      } finally {
        this.runnerBusy = false
      }
    },
    async reconnectAgent() {
      await this.loadHome()
      await this.loadStatus()
      this.startPolling()
    },
    async cleanupCurrentFailure() {
      if (!this.project?.projectId) return

      this.runnerBusy = true
      this.statusError = ''

      try {
        await api.resetToLastCommitted(this.project.projectId)
        await this.loadHome()
        await this.loadStatus()
      } catch (error) {
        this.statusError = getErrorMessage(error)
        throw error
      } finally {
        this.runnerBusy = false
      }
    },
    startPolling(intervalMs = 5000) {
      this.stopPolling()

      if (typeof window === 'undefined') return

      this.pollTimer = window.setInterval(() => {
        void this.loadStatus({ silent: true })
      }, intervalMs)
    },
    stopPolling() {
      if (this.pollTimer) {
        window.clearInterval(this.pollTimer)
      }
      this.pollTimer = null
    },
  },
})
