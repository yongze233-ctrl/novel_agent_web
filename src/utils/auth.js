const AUTH_STORAGE_KEY = 'novel-agent-authenticated'

function canUseStorage() {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined'
}

export function isAuthenticated() {
  if (!canUseStorage()) return false
  return window.localStorage.getItem(AUTH_STORAGE_KEY) === 'true'
}

export function persistAuthSession() {
  if (!canUseStorage()) return
  window.localStorage.setItem(AUTH_STORAGE_KEY, 'true')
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
