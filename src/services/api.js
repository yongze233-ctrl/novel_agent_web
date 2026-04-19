import { getApiConfig, resolveEndpointPath, resolveEndpointUrl } from '@/services/apiConfig'
import { clearAuthSession, getAuthToken, persistAuthSession } from '@/utils/auth'

export function getApiBaseUrl() {
  return getApiConfig().baseUrl
}

function buildUrl(endpointKey, { params, query } = {}) {
  const config = getApiConfig()
  const url = resolveEndpointUrl(endpointKey, params, config)

  if (!query) return url

  const search = new URLSearchParams()
  Object.entries(query).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      search.set(key, String(value))
    }
  })

  const queryString = search.toString()
  return queryString ? `${url}?${queryString}` : url
}

async function request(endpointKey, options = {}) {
  const { body, headers, query, params, ...fetchOptions } = options
  const token = getAuthToken()
  const response = await fetch(buildUrl(endpointKey, { params, query }), {
    ...fetchOptions,
    headers: {
      Accept: 'application/json',
      ...(body ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
    body: body ? JSON.stringify(body) : undefined,
  })

  const text = await response.text()
  const payload = text ? parseJson(text) : null

  if (!response.ok) {
    const apiError = payload?.error
    const error = new Error(apiError?.message || payload?.detail || response.statusText || 'Request failed')
    error.code = apiError?.code
    error.details = apiError?.details || payload?.detail
    error.status = response.status
    error.endpointKey = endpointKey
    error.endpointPath = resolveEndpointPath(endpointKey, params, getApiConfig())
    throw error
  }

  return payload
}

function parseJson(text) {
  try {
    return JSON.parse(text)
  } catch {
    return text
  }
}

function pickFirst(...values) {
  for (const value of values) {
    if (value !== undefined && value !== null) {
      return value
    }
  }
  return undefined
}

function pickNumber(...values) {
  for (const value of values) {
    if (value === undefined || value === null || value === '') continue

    const number = Number(value)
    if (!Number.isNaN(number)) {
      return number
    }
  }
  return undefined
}

function sanitizeProjectSegment(value) {
  return String(value || '')
    .trim()
    .replace(/[<>:"/\\|?*\u0000-\u001F]/g, '')
    .replace(/\s+/g, '-')
    .replace(/\.+$/g, '')
}

function buildDefaultProjectRoot(payload = {}) {
  const title = pickFirst(payload.title, payload.projectName, payload.project_name, '')
  const segment = sanitizeProjectSegment(title)
  return segment ? `AI小说测试/${segment}` : 'AI小说测试/未命名项目'
}

function normalizeProject(project) {
  if (!project) return null

  return {
    ...project,
    projectId: pickFirst(project.projectId, project.project_id),
    projectRoot: pickFirst(project.projectRoot, project.project_root),
    styleSkillId: pickFirst(project.styleSkillId, project.style_skill_id),
    currentVolume: pickFirst(project.currentVolume, project.current_volume),
    nextChapterNumber: pickNumber(project.nextChapterNumber, project.next_chapter_number),
    targetChapters: pickNumber(project.targetChapters, project.target_chapters),
    targetVolumes: pickNumber(project.targetVolumes, project.target_volumes),
    writerPromptVersion: pickNumber(project.writerPromptVersion, project.writer_prompt_version),
    lastRunnerHeartbeat: pickFirst(project.lastRunnerHeartbeat, project.last_runner_heartbeat),
  }
}

function normalizeSummary(summary) {
  if (!summary) return null

  return {
    ...summary,
    stableChapterCount: pickNumber(summary.stableChapterCount, summary.stable_chapter_count),
    nextChapterNumber: pickNumber(summary.nextChapterNumber, summary.next_chapter_number),
    currentVolume: pickFirst(summary.currentVolume, summary.current_volume),
    queuePending: pickNumber(summary.queuePending, summary.queue_pending),
    promptFeedbackPending: pickNumber(summary.promptFeedbackPending, summary.prompt_feedback_pending),
    latestScore: pickNumber(summary.latestScore, summary.latest_score),
  }
}

function normalizeStyleSkill(item) {
  if (!item) return null

  const id = pickFirst(item.id, item.skillId, item.skill_id, item.name, item.slug, item.key)
  const label = pickFirst(item.label, item.title, item.displayName, item.display_name, item.name, id)
  const description = pickFirst(item.description, item.summary, item.prompt, item.prompt_summary, '')
  const status = pickFirst(item.status, item.state, item.availability, item.readiness)

  return {
    ...item,
    id,
    label,
    description,
    author: pickFirst(item.author, item.owner, item.created_by, item.createdBy, ''),
    status,
    genreBias: pickFirst(item.genreBias, item.genre_bias, item.tags, item.categories) || [],
  }
}

function normalizeOutlineDraft(draft) {
  if (!draft) return null

  return {
    ...draft,
    outlineMarkdown: pickFirst(draft.outlineMarkdown, draft.outline_markdown, ''),
  }
}

function normalizeRuntime(runtime) {
  if (!runtime) return {}

  return {
    ...runtime,
    queuePending: pickNumber(runtime.queuePending, runtime.queue_pending),
    pendingHumanCommands: pickNumber(runtime.pendingHumanCommands, runtime.pending_human_commands),
    promptFeedbackPending: pickNumber(runtime.promptFeedbackPending, runtime.prompt_feedback_pending),
    latestChunkPack: pickFirst(runtime.latestChunkPack, runtime.latest_chunk_pack),
  }
}

function normalizeActiveChunkChapter(chapter) {
  if (!chapter) return null

  return {
    ...chapter,
    chapterNumber: pickNumber(chapter.chapterNumber, chapter.chapter_number),
    chapterId: pickFirst(chapter.chapterId, chapter.chapter_id),
    rewriteAttempt: pickNumber(chapter.rewriteAttempt, chapter.rewrite_attempt),
    rewriteNotes: pickFirst(chapter.rewriteNotes, chapter.rewrite_notes) || [],
  }
}

function normalizeActiveChunk(activeChunk) {
  if (!activeChunk) return null

  const chapters = (activeChunk.chapters || []).map(normalizeActiveChunkChapter).filter(Boolean)

  return {
    ...activeChunk,
    chunkId: pickFirst(activeChunk.chunkId, activeChunk.chunk_id),
    windowId: pickFirst(activeChunk.windowId, activeChunk.window_id),
    volumeId: pickFirst(activeChunk.volumeId, activeChunk.volume_id),
    chapterNumbers: pickFirst(activeChunk.chapterNumbers, activeChunk.chapter_numbers) || [],
    chapters,
  }
}

function normalizeLatestScore(score) {
  if (!score) return null

  return {
    ...score,
    chapterId: pickFirst(score.chapterId, score.chapter_id),
    chapterNumber: pickNumber(score.chapterNumber, score.chapter_number),
    technicalGate: pickFirst(score.technicalGate, score.technical_gate),
  }
}

function normalizeTimelineItem(item) {
  if (!item) return null

  return {
    ...item,
    chapterNumber: pickNumber(item.chapterNumber, item.chapter_number),
  }
}

function normalizeChapter(chapter) {
  if (!chapter) return null

  return {
    ...chapter,
    chapterNumber: pickNumber(chapter.chapterNumber, chapter.chapter_number),
    chapterId: pickFirst(chapter.chapterId, chapter.chapter_id),
  }
}

function normalizeChapterScore(score) {
  if (!score) return null

  return {
    ...score,
    chapterId: pickFirst(score.chapterId, score.chapter_id),
    chapterNumber: pickNumber(score.chapterNumber, score.chapter_number),
    technicalGate: pickFirst(score.technicalGate, score.technical_gate),
    strictnessProfile: pickFirst(score.strictnessProfile, score.strictness_profile),
    blockingIssues: pickFirst(score.blockingIssues, score.blocking_issues) || [],
    strictLowSignals: pickFirst(score.strictLowSignals, score.strict_low_signals) || [],
    reviewerAnalysis: pickFirst(score.reviewerAnalysis, score.reviewer_analysis) || null,
  }
}

function normalizeRunnerState(state) {
  if (!state) return null

  return {
    ...state,
    pid: pickNumber(state.pid),
    alive: pickFirst(state.alive, state.is_alive),
    startedAt: pickFirst(state.startedAt, state.started_at),
    logPath: pickFirst(state.logPath, state.log_path),
  }
}

function normalizeStatusResponse(payload) {
  if (!payload) return null

  return {
    ...payload,
    project: normalizeProject(payload.project),
    activeChunk: normalizeActiveChunk(pickFirst(payload.activeChunk, payload.active_chunk)),
    runtime: normalizeRuntime(payload.runtime),
    latestScore: normalizeLatestScore(pickFirst(payload.latestScore, payload.latest_score)),
    recentTimeline: (pickFirst(payload.recentTimeline, payload.recent_timeline) || [])
      .map(normalizeTimelineItem)
      .filter(Boolean),
    recentEvents: pickFirst(payload.recentEvents, payload.recent_events) || [],
  }
}

function normalizeCreateProjectResponse(payload) {
  if (!payload) return null

  const saved = payload.saved
    ? {
        ...payload.saved,
        projectId: pickFirst(payload.saved.projectId, payload.saved.project_id),
        projectRoot: pickFirst(payload.saved.projectRoot, payload.saved.project_root),
      }
    : null

  return {
    ...payload,
    saved,
    styleBinding: pickFirst(payload.styleBinding, payload.style_binding),
  }
}

function buildForgePayload(payload = {}) {
  const targetChapters = Number(pickFirst(payload.targetChapters, payload.target_chapters, 500)) || 500
  const targetVolumes = Number(pickFirst(payload.targetVolumes, payload.target_volumes, 10)) || 10
  const projectRoot = pickFirst(payload.projectRoot, payload.project_root, '') || buildDefaultProjectRoot(payload)

  return {
    project_root: projectRoot,
    title: pickFirst(payload.title, ''),
    genre: pickFirst(payload.genre, ''),
    author_style_skill: pickFirst(payload.authorStyleSkill, payload.author_style_skill, ''),
    target_chapters: targetChapters,
    target_volumes: targetVolumes,
    intro: pickFirst(payload.intro, ''),
  }
}

function buildCreateProjectPayload(payload = {}) {
  const chunkSize = Number(pickFirst(payload.chunkSize, payload.chunk_size, 1)) || 1

  return {
    ...buildForgePayload(payload),
    outline_markdown: pickFirst(payload.outlineMarkdown, payload.outline_markdown, ''),
    chunk_size: chunkSize,
  }
}

function buildRunnerPayload(payload = {}) {
  const maxSteps = Number(pickFirst(payload.maxSteps, payload.max_steps, 200000)) || 200000
  const sleepSeconds = Number(pickFirst(payload.sleepSeconds, payload.sleep_seconds, 1)) || 1

  return {
    max_steps: maxSteps,
    sleep_seconds: sleepSeconds,
  }
}

export const api = {
  async login(payload) {
    const response = await request('authLogin', {
      method: 'POST',
      body: {
        email: pickFirst(payload.email, ''),
        password: pickFirst(payload.password, ''),
      },
    })

    if (response?.token) {
      persistAuthSession({
        token: response.token,
        tokenType: response.token_type || 'bearer',
        expiresAt: response.expires_at || '',
        user: response.user || null,
      })
    }

    return response
  },
  async register(payload) {
    const response = await request('authRegister', {
      method: 'POST',
      body: {
        email: pickFirst(payload.email, ''),
        password: pickFirst(payload.password, ''),
        display_name: pickFirst(payload.displayName, payload.display_name, payload.email, ''),
      },
    })

    if (response?.token) {
      persistAuthSession({
        token: response.token,
        tokenType: response.token_type || 'bearer',
        expiresAt: response.expires_at || '',
        user: response.user || null,
      })
    }

    return response
  },
  async me() {
    return request('authMe')
  },
  async logout() {
    try {
      await request('authLogout', { method: 'POST' })
    } finally {
      clearAuthSession()
    }
  },
  async getCurrentProject() {
    const response = await request('currentProject')
    return {
      ...response,
      project: normalizeProject(response?.project),
    }
  },
  async getHomeDashboard() {
    const response = await request('homeDashboard')
    return {
      ...response,
      summary: normalizeSummary(response?.summary),
    }
  },
  async getStyleSkills() {
    const response = await request('styleSkills')
    const items = Array.isArray(response)
      ? response
      : Array.isArray(response?.items)
        ? response.items
        : Array.isArray(response?.data)
          ? response.data
          : Array.isArray(response?.skills)
            ? response.skills
            : []

    return {
      ...response,
      items: items.map(normalizeStyleSkill).filter((item) => item?.id),
    }
  },
  async createOutlineDraft(payload) {
    const response = await request('outlineDraft', {
      method: 'POST',
      body: buildForgePayload(payload),
    })

    return {
      ...response,
      draft: normalizeOutlineDraft(response?.draft),
    }
  },
  async saveForge(payload) {
    return request('forgeSave', {
      method: 'POST',
      body: {
        ...buildForgePayload(payload),
        outline_markdown: pickFirst(payload.outlineMarkdown, payload.outline_markdown, ''),
      },
    })
  },
  async initProject(payload) {
    return request('initProject', {
      method: 'POST',
      body: {
        project_root: pickFirst(payload.projectRoot, payload.project_root, ''),
        title: pickFirst(payload.title, ''),
        genre: pickFirst(payload.genre, ''),
        target_chapters: pickFirst(payload.targetChapters, payload.target_chapters, 500),
        target_volumes: pickFirst(payload.targetVolumes, payload.target_volumes, 10),
        chunk_size: pickFirst(payload.chunkSize, payload.chunk_size, 1),
      },
    })
  },
  async createProject(payload) {
    const response = await request('createProject', {
      method: 'POST',
      body: buildCreateProjectPayload(payload),
    })

    return normalizeCreateProjectResponse(response)
  },
  async getStatus(projectId) {
    const response = projectId
      ? await request('projectStatus', { params: { projectId } })
      : await request('dashboardStatus')

    return normalizeStatusResponse(response)
  },
  async getRunnerState(projectId) {
    const response = await request('runnerState', { params: { projectId } })
    return normalizeRunnerState(response)
  },
  async getScore(projectId, chapterNumber) {
    const response = await request('chapterScore', {
      params: { projectId, chapterNumber },
    })
    return normalizeChapterScore(response)
  },
  async getChapters(projectId, params = {}) {
    const response = await request('chapters', {
      params: { projectId },
      query: params,
    })

    return {
      ...response,
      items: (response?.items || []).map(normalizeChapter).filter(Boolean),
    }
  },
  getEvents(projectId, limit = 50) {
    return request('events', {
      params: { projectId },
      query: { limit },
    })
  },
  async getChapter(projectId, chapterNumber) {
    const response = await request('chapter', {
      params: { projectId, chapterNumber },
    })
    return normalizeChapter(response)
  },
  async getChapterDraft(projectId, chapterNumber) {
    const response = await request('chapterDraft', {
      params: { projectId, chapterNumber },
    })
    return normalizeChapter(response)
  },
  startRunner(projectId, payload = { maxSteps: 200000, sleepSeconds: 1 }) {
    return request('runnerStart', {
      method: 'POST',
      params: { projectId },
      body: buildRunnerPayload(payload),
    })
  },
  stopRunner(projectId) {
    return request('runnerStop', {
      method: 'POST',
      params: { projectId },
    })
  },
  resumeRunner(projectId, payload = { maxSteps: 200000, sleepSeconds: 1 }) {
    return request('runnerResume', {
      method: 'POST',
      params: { projectId },
      body: buildRunnerPayload(payload),
    })
  },
  tickRunner(projectId) {
    return request('runnerTick', {
      method: 'POST',
      params: { projectId },
    })
  },
  resetToLastCommitted(projectId) {
    return request('resetToLastCommitted', {
      method: 'POST',
      params: { projectId },
    })
  },
}
