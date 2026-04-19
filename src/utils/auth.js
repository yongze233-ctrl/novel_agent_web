const AUTH_STORAGE_KEY = 'novel-agent-auth-session'

function canUseStorage() {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined'
}

export function isAuthenticated() {
  if (!canUseStorage()) return false
  const raw = window.localStorage.getItem(AUTH_STORAGE_KEY)
  if (!raw) return false
  try {
    const session = JSON.parse(raw)
    return !!session?.token
  } catch {
    return raw === 'true'
  }
}

export function getAuthSession() {
  if (!canUseStorage()) return null
  const raw = window.localStorage.getItem(AUTH_STORAGE_KEY)
  if (!raw) return null
  try {
    return JSON.parse(raw)
  } catch {
    return raw === 'true' ? { token: '', tokenType: 'bearer' } : null
  }
}

export function getAuthToken() {
  return getAuthSession()?.token || ''
}

export function persistAuthSession(session = {}) {
  if (!canUseStorage()) return
  window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(session))
}

export function clearAuthSession() {
  if (!canUseStorage()) return
  window.localStorage.removeItem(AUTH_STORAGE_KEY)
}

export function resolveAuthRedirect(target) {
  const redirect = Array.isArray(target) ? target[0] : target

  if (typeof redirect !== 'string' || !redirect.startsWith('/')) {
    return '/studio'
  }

  if (redirect === '/login' || redirect.startsWith('//')) {
    return '/studio'
  }

  return redirect
}
