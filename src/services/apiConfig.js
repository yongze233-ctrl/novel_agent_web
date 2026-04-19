const DEFAULT_BASE_URL = '/api/v1'
const STORAGE_KEY = 'novel-agent-api-config'
const UPDATE_EVENT = 'novel-agent:api-config-updated'

const DEFAULT_ENDPOINTS = Object.freeze({
  authLogin: '/auth/login',
  authRegister: '/auth/register',
  authMe: '/auth/me',
  authLogout: '/auth/logout',
  currentProject: '/projects/current',
  homeDashboard: '/dashboard/home',
  styleSkills: '/skills',
  outlineDraft: '/forge/outline-draft',
  forgeSave: '/forge/save',
  initProject: '/projects/init',
  createProject: '/projects/create',
  dashboardStatus: '/dashboard/status',
  projectStatus: '/projects/:projectId/status',
  runnerState: '/projects/:projectId/runner/state',
  chapterScore: '/projects/:projectId/chapters/:chapterNumber/score',
  chapters: '/projects/:projectId/chapters',
  events: '/projects/:projectId/events',
  chapter: '/projects/:projectId/chapters/:chapterNumber',
  chapterDraft: '/projects/:projectId/chapters/:chapterNumber/draft',
  runnerStart: '/projects/:projectId/runner/start',
  runnerStop: '/projects/:projectId/runner/stop',
  runnerResume: '/projects/:projectId/runner/resume',
  runnerTick: '/projects/:projectId/runner/tick',
  resetToLastCommitted: '/projects/:projectId/cleanup/reset-to-last-committed',
})

const TOKEN_ALIASES = Object.freeze({
  projectid: 'projectId',
  project_id: 'projectId',
  chapternumber: 'chapterNumber',
  chapter_number: 'chapterNumber',
})

function parseJson(text, fallback) {
  if (!text) return fallback
  try {
    return JSON.parse(text)
  } catch {
    return fallback
  }
}

function isBrowser() {
  return typeof window !== 'undefined'
}

function readEnvValue(key) {
  const env = typeof import.meta !== 'undefined' && import.meta.env ? import.meta.env : {}
  return env[key]
}

export function normalizeBaseUrl(value) {
  const baseUrl = String(value || DEFAULT_BASE_URL).trim()
  if (!baseUrl) return DEFAULT_BASE_URL
  return baseUrl.endsWith('/') ? baseUrl.slice(0, -1) : baseUrl
}

export function normalizeEndpointPath(value, fallback) {
  const candidate = normalizeTemplateCandidate(String(value || fallback || '').trim(), fallback)
  if (!candidate) return String(fallback || '')
  if (candidate === '/') return candidate
  const normalized = candidate.startsWith('/') ? candidate : `/${candidate}`
  if (fallback && !isTemplateCompatible(normalized, fallback)) {
    return fallback
  }
  return normalized
}

function normalizeTemplateCandidate(value, fallback) {
  if (!value) return ''

  let normalized = value
    .replace(/\{\s*([A-Za-z0-9_]+)\s*[\}\]]?/g, (_, token) => `:${canonicalTokenName(token)}`)
    .replace(/:([A-Za-z0-9_]+)/g, (_, token) => `:${canonicalTokenName(token)}`)
    .replace(/\/+/g, '/')

  if (fallback) {
    const fallbackSegments = splitSegments(fallback)
    const candidateSegments = splitSegments(normalized)
    const repairedSegments = repairTemplateSegments(candidateSegments, fallbackSegments)
    normalized = `/${repairedSegments.join('/')}`
  }

  return normalized
}

function canonicalTokenName(token) {
  const normalized = String(token || '').trim()
  const key = normalized.toLowerCase()
  return TOKEN_ALIASES[key] || normalized
}

function splitSegments(path) {
  return String(path || '')
    .trim()
    .replace(/^\/+|\/+$/g, '')
    .split('/')
    .filter(Boolean)
}

function repairTemplateSegments(candidateSegments, fallbackSegments) {
  if (!candidateSegments.length) return fallbackSegments

  const repaired = []
  let sourceIndex = 0

  for (const fallbackSegment of fallbackSegments) {
    const source = candidateSegments[sourceIndex]
    if (source === undefined) {
      return fallbackSegments
    }

    if (isDynamicSegment(fallbackSegment)) {
      const token = extractDynamicToken(source)
      if (!token) {
        return fallbackSegments
      }
      repaired.push(`:${canonicalTokenName(token)}`)

      const remaining = source.slice(source.indexOf(token) + token.length).trim()
      if (remaining) {
        candidateSegments.splice(sourceIndex + 1, 0, remaining)
      }
      sourceIndex += 1
      continue
    }

    if (source.toLowerCase() === fallbackSegment.toLowerCase()) {
      repaired.push(fallbackSegment)
      sourceIndex += 1
      continue
    }

    if (source.toLowerCase().endsWith(fallbackSegment.toLowerCase())) {
      const prefix = source.slice(0, source.length - fallbackSegment.length).trim()
      if (!prefix) {
        return fallbackSegments
      }
      repaired.push(fallbackSegment)
      candidateSegments[sourceIndex] = prefix
      continue
    }

    return fallbackSegments
  }

  return sourceIndex === candidateSegments.length ? repaired : fallbackSegments
}

function isDynamicSegment(segment) {
  return String(segment || '').startsWith(':')
}

function extractDynamicToken(segment) {
  const match = String(segment || '').match(/^:?\s*([A-Za-z0-9_]+)/)
  return match ? canonicalTokenName(match[1]) : ''
}

function isTemplateCompatible(candidate, fallback) {
  const candidateSegments = splitSegments(candidate)
  const fallbackSegments = splitSegments(fallback)
  if (candidateSegments.length !== fallbackSegments.length) {
    return false
  }

  return fallbackSegments.every((fallbackSegment, index) => {
    const candidateSegment = candidateSegments[index]
    if (isDynamicSegment(fallbackSegment)) {
      return (
        isDynamicSegment(candidateSegment)
        && extractDynamicToken(candidateSegment) === extractDynamicToken(fallbackSegment)
      )
    }
    return candidateSegment.toLowerCase() === fallbackSegment.toLowerCase()
  })
}

function normalizedEndpointMap(overrides = {}) {
  return Object.fromEntries(
    Object.entries(DEFAULT_ENDPOINTS).map(([key, fallback]) => [
      key,
      normalizeEndpointPath(overrides[key], fallback),
    ]),
  )
}

function readEnvOverrides() {
  const payload = parseJson(readEnvValue('VITE_API_ENDPOINTS_JSON'), {})
  return payload && typeof payload === 'object' ? payload : {}
}

export function getDefaultApiConfig() {
  return {
    baseUrl: normalizeBaseUrl(readEnvValue('VITE_API_BASE_URL') || DEFAULT_BASE_URL),
    endpoints: normalizedEndpointMap(readEnvOverrides()),
  }
}

export function getApiConfig() {
  const defaults = getDefaultApiConfig()
  if (!isBrowser()) return defaults

  const stored = parseJson(window.localStorage.getItem(STORAGE_KEY), {})
  return {
    baseUrl: normalizeBaseUrl(stored?.baseUrl || defaults.baseUrl),
    endpoints: normalizedEndpointMap({
      ...defaults.endpoints,
      ...(stored?.endpoints || {}),
    }),
  }
}

function persistApiConfig(config) {
  if (!isBrowser()) return
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(config))
  window.dispatchEvent(
    new CustomEvent(UPDATE_EVENT, {
      detail: config,
    }),
  )
}

export function updateApiConfig(partial = {}) {
  const current = getApiConfig()
  const next = {
    baseUrl: normalizeBaseUrl(partial.baseUrl ?? current.baseUrl),
    endpoints: normalizedEndpointMap({
      ...current.endpoints,
      ...(partial.endpoints || {}),
    }),
  }
  persistApiConfig(next)
  return next
}

export function resetApiConfig() {
  const defaults = getDefaultApiConfig()
  if (isBrowser()) {
    window.localStorage.removeItem(STORAGE_KEY)
    window.dispatchEvent(
      new CustomEvent(UPDATE_EVENT, {
        detail: defaults,
      }),
    )
  }
  return defaults
}

export function subscribeApiConfig(handler) {
  if (!isBrowser()) return () => {}

  const listener = (event) => handler(event.detail || getApiConfig())
  window.addEventListener(UPDATE_EVENT, listener)
  window.addEventListener('storage', listener)
  return () => {
    window.removeEventListener(UPDATE_EVENT, listener)
    window.removeEventListener('storage', listener)
  }
}

export function resolveEndpointPath(key, params = {}, config = getApiConfig()) {
  const template = normalizeEndpointPath(config.endpoints[key], DEFAULT_ENDPOINTS[key])
  if (!template) {
    throw new Error(`Unknown API endpoint key: ${key}`)
  }

  return template.replace(/:([A-Za-z0-9_]+)/g, (_, token) => {
    const value = params[token]
    if (value === undefined || value === null || value === '') {
      throw new Error(`Missing API path parameter: ${token}`)
    }
    return encodeURIComponent(String(value))
  })
}

export function resolveEndpointUrl(key, params = {}, config = getApiConfig()) {
  return `${config.baseUrl}${resolveEndpointPath(key, params, config)}`
}

export { DEFAULT_ENDPOINTS, DEFAULT_BASE_URL, STORAGE_KEY as API_CONFIG_STORAGE_KEY }
