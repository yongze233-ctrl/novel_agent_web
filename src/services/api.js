const DEFAULT_BASE_URL = 'http://127.0.0.1:8000/api/v1'

export const API_BASE_URL = normalizeBaseUrl(import.meta.env.VITE_API_BASE_URL || DEFAULT_BASE_URL)

function normalizeBaseUrl(value) {
  const baseUrl = String(value || DEFAULT_BASE_URL).trim()
  return baseUrl.endsWith('/') ? baseUrl.slice(0, -1) : baseUrl
}

function buildUrl(path, query) {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`
  const url = `${API_BASE_URL}${normalizedPath}`

  if (!query) return url

  const params = new URLSearchParams()
  Object.entries(query).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      params.set(key, value)
    }
  })

  const queryString = params.toString()
  return queryString ? `${url}?${queryString}` : url
}

async function request(path, options = {}) {
  const { body, headers, query, ...fetchOptions } = options
  const response = await fetch(buildUrl(path, query), {
    ...fetchOptions,
    headers: {
      Accept: 'application/json',
      ...(body ? { 'Content-Type': 'application/json' } : {}),
      ...headers,
    },
    body: body ? JSON.stringify(body) : undefined,
  })

  const text = await response.text()
  const payload = text ? parseJson(text) : null

  if (!response.ok) {
    const apiError = payload?.error
    const error = new Error(apiError?.message || response.statusText || '请求失败')
    error.code = apiError?.code
    error.details = apiError?.details
    error.status = response.status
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

function projectPath(projectId, suffix = '') {
  return `/projects/${encodeURIComponent(projectId)}${suffix}`
}

export const api = {
  getCurrentProject() {
    return request('/projects/current')
  },
  getHomeDashboard() {
    return request('/dashboard/home')
  },
  getStyleSkills() {
    return request('/forge/style-skills')
  },
  createOutlineDraft(payload) {
    return request('/forge/outline-draft', {
      method: 'POST',
      body: payload,
    })
  },
  saveForge(payload) {
    return request('/forge/save', {
      method: 'POST',
      body: payload,
    })
  },
  initProject(payload) {
    return request('/projects/init', {
      method: 'POST',
      body: payload,
    })
  },
  getStatus(projectRoot) {
    return request('/dashboard/status', {
      query: { projectRoot },
    })
  },
  getScore(projectId, chapterNumber) {
    return request(projectPath(projectId, `/chapters/${encodeURIComponent(chapterNumber)}/score`))
  },
  getChapters(projectId, params = {}) {
    return request(projectPath(projectId, '/chapters'), {
      query: params,
    })
  },
  getEvents(projectId, limit = 50) {
    return request(projectPath(projectId, '/events'), {
      query: { limit },
    })
  },
  getChapter(projectId, chapterNumber) {
    return request(projectPath(projectId, `/chapters/${encodeURIComponent(chapterNumber)}`))
  },
  getChapterDraft(projectId, chapterNumber) {
    return request(projectPath(projectId, `/chapters/${encodeURIComponent(chapterNumber)}/draft`))
  },
  startRunner(projectId, payload = { maxSteps: 200000, sleepSeconds: 1 }) {
    return request(projectPath(projectId, '/runner/start'), {
      method: 'POST',
      body: payload,
    })
  },
  stopRunner(projectId) {
    return request(projectPath(projectId, '/runner/stop'), {
      method: 'POST',
    })
  },
  tickRunner(projectId) {
    return request(projectPath(projectId, '/runner/tick'), {
      method: 'POST',
    })
  },
  resetToLastCommitted(projectId) {
    return request(projectPath(projectId, '/cleanup/reset-to-last-committed'), {
      method: 'POST',
    })
  },
}
