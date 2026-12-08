const LOCAL_HOST = /^(localhost|127\.0\.0\.1|\[::1\]|0\.0\.0\.0)$/
const UID_KEY = 'ai_edu_uid'

export interface UsageIdentity {
  usage_id: string
  run_mode: 'local' | 'deploy'
}

export function randomId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
}

function hash(input: string): string {
  let value = 0x811c9dc5
  for (let index = 0; index < input.length; index += 1) {
    value ^= input.charCodeAt(index)
    value = Math.imul(value, 0x01000193)
  }
  return (value >>> 0).toString(16).padStart(8, '0')
}

let memoryId: string | null = null

function localInstallId(): string {
  const cookie = document.cookie.match(/(?:^|;\s*)ai_edu_uid=([^;]+)/)
  if (cookie) return cookie[1]

  let id: string | null = null
  try {
    id = localStorage.getItem(UID_KEY)
    if (!id) {
      id = randomId()
      localStorage.setItem(UID_KEY, id)
    }
  } catch {
    memoryId ??= randomId()
    id = memoryId
  }

  try {
    document.cookie = `${UID_KEY}=${id}; max-age=31536000; path=/; SameSite=Lax`
  } catch {}
  return id
}

export function usageIdentity(): UsageIdentity {
  const isLocal = location.protocol === 'file:' || LOCAL_HOST.test(location.hostname)
  if (isLocal) {
    return { usage_id: `local_${localInstallId()}`, run_mode: 'local' }
  }
  return { usage_id: `site_${hash(location.origin)}`, run_mode: 'deploy' }
}
