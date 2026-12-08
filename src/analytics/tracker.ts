import SlsTracker from '@aliyun-sls/web-track-browser'
import { ANALYTICS } from './config'
import { randomId, usageIdentity, UsageIdentity } from './identity'

export type AnalyticsEvent = 'app_open' | 'video_play' | 'video_heartbeat'
type Props = Record<string, string | number | undefined>
type LogRecord = Record<string, string | number>

const SESSION_KEY = 'ai_edu_session'
const SESSION_TTL_MS = 30 * 60 * 1000
const FLUSH_MS = 10_000
const BATCH_SIZE = 10

let tracker: SlsTracker | null = null
let identity: UsageIdentity | null = null
let queue: LogRecord[] = []
let flushTimer: number | null = null

interface StoredSession {
  id: string
  last: number
}

let memorySession: StoredSession | null = null

function readSession(): StoredSession | null {
  try {
    return JSON.parse(sessionStorage.getItem(SESSION_KEY) ?? 'null') as StoredSession | null
  } catch {
    return memorySession
  }
}

function writeSession(session: StoredSession): void {
  memorySession = session
  try {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(session))
  } catch {}
}

function currentSessionId(): string {
  const now = Date.now()
  let session = readSession()
  if (!session || typeof session.id !== 'string' || now - session.last > SESSION_TTL_MS) {
    session = { id: randomId(), last: now }
  } else {
    session.last = now
  }
  writeSession(session)
  return session.id
}

function flush(): void {
  if (flushTimer !== null) {
    window.clearTimeout(flushTimer)
    flushTimer = null
  }
  if (queue.length === 0) return
  const batch = queue
  queue = []
  try {
    tracker?.sendBatchLogsImmediate(batch)
  } catch {}
}

export function initAnalytics(): void {
  if (!ANALYTICS.enabled || tracker) return
  try {
    identity = usageIdentity()
    tracker = new SlsTracker({
      host: ANALYTICS.host,
      project: ANALYTICS.project,
      logstore: ANALYTICS.logstore,
      topic: ANALYTICS.topic,
      time: 10,
      count: 10,
      onPutlogsError: import.meta.env.DEV
        ? (_payload, response) => console.warn('[analytics] 上报失败', response)
        : undefined,
    })
  } catch {
    tracker = null
    return
  }

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') flush()
  })
  window.addEventListener('pagehide', flush)
}

export function track(event: AnalyticsEvent, props: Props = {}, immediate = false): void {
  if (!ANALYTICS.enabled || !tracker || !identity) return

  const record: LogRecord = {
    event,
    session_id: currentSessionId(),
    usage_id: identity.usage_id,
    run_mode: identity.run_mode,
  }
  for (const [key, value] of Object.entries(props)) {
    if (value !== undefined) record[key] = value
  }

  queue.push(record)
  if (immediate || queue.length >= BATCH_SIZE) {
    flush()
    return
  }
  if (flushTimer === null) {
    flushTimer = window.setTimeout(flush, FLUSH_MS)
  }
}
