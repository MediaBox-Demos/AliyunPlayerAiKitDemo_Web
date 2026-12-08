/**
 * 示例层入口，两个组件分工：
 * - `App`：启动准备 —— 先拉播单（第一集即初始视频），再取 playAuth，都就绪后交给 `Demo`
 * - `Demo`：装配处 —— 创建播放器适配器与 `EpisodeManager`，接上页面布局与侧栏
 */
import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { AiChapter, PlaylistItem } from '../data/types'
import { EpisodeManager } from '../episode/episode-controller'
import { buildDefaultAdapter, Player } from '../player/aliplayer-adapter'
import { buildDefaultLoader, Loader } from '../data/loader'
import { PlayerArea } from './components/PlayerArea'
import { TopNav } from './components/TopNav'
import { AiAnalysisPanel } from './components/AiAnalysisPanel'
import { CourseInfoPanel } from './components/CourseInfoPanel'
import { SidebarPanel } from './components/SidebarPanel'
import { CodeDialog } from './components/CodeDialog'
import { CodeSampleKey } from './code-samples'
import { ANALYTICS, track } from '../analytics'

// App Server 地址来自 .env.local 的 VITE_APP_SERVER，AI 分析 / 播单 / 播放凭证三个端点都在这里
const APP_SERVER = (import.meta.env.VITE_APP_SERVER as string | undefined)?.trim() || ''

// 强制要求 License，缺了直接报「未配置License」播放失败。
// 示例自带的证书仅供调试，生产环境必须换正式证书，且 domain 与部署域名一致
const TEST_LICENSE = {
  key: 'nonXvqjNUXJJ43V2Y29e217ae60c449b89c1d8b2df8314998',
  domain: 'video.aliyuncs.com',
}

/** 毫秒 → 秒（播放器接受秒）。AI 侧全是毫秒、播放器全是秒，转换只发生在本文件 */
function msToSeconds(ms: number): number {
  return Math.floor(ms / 1000)
}

/**
 * 当前播放时间落在第几个章节。
 * 两侧都先换算成整秒再比较：章节起点也按整秒向下取整，与 seek 的目标值同一口径，
 * 否则起点 929.4 秒的章节在 seek 到 929 后永远「还没开始」，高亮会退回上一章。
 */
function computeActiveIndex(chapters: AiChapter[], currentTimeSec: number): number | null {
  if (chapters.length === 0) return null
  let idx: number | null = null
  chapters.forEach((c, i) => {
    if (msToSeconds(c.startMs) <= currentTimeSec) idx = i
  })
  return idx
}

/** 播单三态：未显式指定 vid 时，初始视频只能来自它；name 用作页面标题 */
type PlaylistState =
  | { status: 'loading' }
  | { status: 'ready'; name: string; items: PlaylistItem[] }
  | { status: 'failed'; message: string }

/** 启动准备阶段的整页提示 —— 还没拿到可播放的视频时使用 */
function StatusScreen({ message }: { message: string }) {
  return (
    <div className="app-shell">
      <TopNav />
      <main className="app-status">
        <div className="section-card status-card">{message}</div>
      </main>
    </div>
  )
}

/**
 * 启动准备：先拉播单（第一集即初始视频，`VITE_VOD_VID` 显式指定时优先），
 * 再取 playAuth（1 小时过期，取一次即可开播），都就绪后交给 `Demo` 装配。
 * 显式指定了 vid 就不等播单 —— 播单失败只影响侧边栏，播放器照常起。
 */
function App() {
  // loader 建在启动准备里（不在 Demo）：拉播单、取凭证都靠它，之后原样传给 Demo
  const [loader] = useState<Loader>(() => buildDefaultLoader(APP_SERVER))
  // 两项配置都来自 .env.local，留空时取到的是空串，按「未配置」处理
  const explicitVid = (import.meta.env.VITE_VOD_VID as string | undefined) || undefined
  const playlistId = (import.meta.env.VITE_VOD_PLAYLIST_ID as string | undefined) || undefined
  // 没配播单 ID 时停在 loading —— 空列表，页面直接给配置提示，不发必然落空的请求
  const [playlist, setPlaylist] = useState<PlaylistState>({ status: 'loading' })
  const [playAuth, setPlayAuth] = useState<string | null>(null)
  const [authError, setAuthError] = useState<string | null>(null)

  useEffect(() => {
    if (!playlistId || !APP_SERVER) return
    let cancelled = false
    loader
      .loadPlaylist(playlistId)
      .then(({ name, items }) => {
        if (!cancelled) setPlaylist({ status: 'ready', name, items })
      })
      .catch((err) => {
        if (!cancelled) {
          setPlaylist({ status: 'failed', message: err instanceof Error ? err.message : String(err) })
        }
      })
    return () => {
      cancelled = true
    }
  }, [loader, playlistId])

  // 初始视频：显式配置的 vid 优先，否则取播单第一集
  const vid = explicitVid ?? (playlist.status === 'ready' ? playlist.items[0]?.entityMediaId : undefined)

  useEffect(() => {
    if (!vid || !APP_SERVER) return
    let cancelled = false
    loader
      .loadPlayAuth(vid)
      .then((token) => {
        if (!cancelled) setPlayAuth(token)
      })
      .catch((err) => {
        if (!cancelled) setAuthError(err instanceof Error ? err.message : String(err))
      })
    return () => {
      cancelled = true
    }
  }, [loader, vid])

  if (!APP_SERVER) {
    return (
      <StatusScreen message="请先配置 .env.local 中的 VITE_APP_SERVER（App Server 地址），三个数据接口都从这里取。" />
    )
  }

  // 走到这里说明没显式配 vid，初始视频只能来自播单
  if (!vid) {
    if (playlist.status === 'failed') {
      return <StatusScreen message={`无法加载播单（${playlistId}）：${playlist.message}`} />
    }
    if (playlist.status === 'ready') {
      return (
        <StatusScreen
          message={`播单（${playlistId}）为空，无法确定初始视频；可用 VITE_VOD_VID 指定视频。`}
        />
      )
    }
    return (
      <StatusScreen message="请先配置 .env.local 中的 VITE_VOD_VID（只看单个视频）或 VITE_VOD_PLAYLIST_ID（课程列表），两项不能都为空。" />
    )
  }

  if (authError) return <StatusScreen message={`无法开播：${authError}`} />
  if (!playAuth) return <StatusScreen message="正在获取播放凭证…" />
  return <Demo vid={vid} playAuth={playAuth} playlistId={playlistId} playlist={playlist} loader={loader} />
}

/** 侧边栏状态行 —— 只在播单没正常拿到条目时出现 */
function playlistNotice(playlistId: string | undefined, state: PlaylistState): string | null {
  if (!playlistId) return '未配置播单'
  if (state.status === 'loading') return '播单加载中…'
  if (state.status === 'failed') return `播单加载失败：${state.message}`
  return state.items.length === 0 ? '播单为空' : null
}

/** 本次页面已经上报过首播的视频；放模块级，StrictMode 重挂载不会重复上报 */
const playedMedia = new Set<string>()

/** 视频归属：播单名与视频标题来自播单，未接入播单时留空 */
function mediaProps(playlist: PlaylistState, playlistId: string | undefined, mediaId: string) {
  const items = playlist.status === 'ready' ? playlist.items : []
  const index = items.findIndex((item) => item.entityMediaId === mediaId)
  return {
    playlist_id: playlistId ?? '',
    playlist_name: (playlist.status === 'ready' ? playlist.name : '').slice(0, 100),
    media_id: mediaId,
    media_title: (index >= 0 ? items[index].title : '').slice(0, 100),
    media_index: index,
  }
}

/**
 * 装配处：创建播放器适配器与 `EpisodeManager`，订阅状态后渲染面板。
 * 客户重写 UI 时，下面三件事要注意（类型系统兜不住）：
 * 1. 先拿到 playAuth 再创建播放器 —— 启动准备已保证这个顺序，构造时就要凭证；
 * 2. 章节毫秒转秒后才能传给 `setChapters` —— 错了进度条错位 1000 倍；
 * 3. 订阅的退订函数要作为 `useEffect` 的返回值交给 React —— 否则 StrictMode 双挂载会留下重复监听。
 */
function Demo({
  vid,
  playAuth,
  playlistId,
  playlist,
  loader,
}: {
  vid: string
  playAuth: string
  playlistId: string | undefined
  playlist: PlaylistState
  loader: Loader
}) {
  // 实例都建在 useState 初始化器里：整个组件生命周期只有一个，重复渲染不会重建
  const [adapter] = useState<Player>(() =>
    buildDefaultAdapter({ containerId: 'player-con', vid, playAuth, license: TEST_LICENSE }),
  )
  const [manager] = useState(() => new EpisodeManager(adapter, loader))
  const [playerState, setPlayerState] = useState(() => adapter.getState())
  const [episode, setEpisode] = useState(() => manager.getState())
  // 代码弹窗：null 表示关闭；否则展示对应模块的最小集成示例
  const [codeSample, setCodeSample] = useState<CodeSampleKey | null>(null)
  const showCode = useCallback((sample: CodeSampleKey) => setCodeSample(sample), [])
  const closeCode = useCallback(() => setCodeSample(null), [])

  // subscribe 返回的退订函数直接作为 effect cleanup —— 卸载时自动断开监听
  useEffect(() => adapter.subscribe(setPlayerState), [adapter])
  useEffect(() => manager.subscribe(setEpisode), [manager])

  // 首播上报：以 adapter 当前视频为准，换集失败不会把旧视频记成新视频
  useEffect(() => {
    const state = adapter.getState()
    // metadata 未就绪时 getDuration() 可能是 NaN，NaN <= 0 为 false，必须单独挡掉
    if (!state.isPlaying || !Number.isFinite(state.durationSec) || state.durationSec <= 0) return
    const mediaId = adapter.getMediaId() ?? vid
    if (playedMedia.has(mediaId)) return
    playedMedia.add(mediaId)
    track('video_play', {
      ...mediaProps(playlist, playlistId, mediaId),
      duration_sec: Math.round(state.durationSec),
    })
  }, [adapter, episode.mediaId, episode.pendingMediaId, playerState.durationSec, playerState.isPlaying, playlist, playlistId, vid])

  // 观看时长：播放中每 30s 记一段；暂停、换集、切后台时补最后一段
  useEffect(() => {
    if (!playerState.isPlaying) return
    let mediaId = adapter.getMediaId() ?? vid
    let position = playerState.currentTimeSec
    let duration = playerState.durationSec
    let tickAt = Date.now()

    const emitSegment = () => {
      const elapsed = Math.round((Date.now() - tickAt) / 1000)
      tickAt = Date.now()
      if (elapsed < 1 || !Number.isFinite(duration) || duration <= 0) return
      track('video_heartbeat', {
        ...mediaProps(playlist, playlistId, mediaId),
        position_sec: Number.isFinite(position) ? Math.round(position) : 0,
        duration_sec: Math.round(duration),
        interval_sec: elapsed,
      })
    }

    const timer = window.setInterval(() => {
      // 后台时间不算使用时长
      if (document.visibilityState !== 'visible') {
        tickAt = Date.now()
        return
      }
      const state = adapter.getState()
      if (!state.isPlaying) return
      mediaId = adapter.getMediaId() ?? mediaId
      position = state.currentTimeSec
      duration = state.durationSec
      emitSegment()
    }, ANALYTICS.heartbeatSec * 1000)

    const onVisibility = () => {
      if (document.visibilityState === 'hidden') {
        const state = adapter.getState()
        if (state.isPlaying && Number.isFinite(state.durationSec) && state.durationSec > 0) {
          mediaId = adapter.getMediaId() ?? mediaId
          position = state.currentTimeSec
          duration = state.durationSec
          emitSegment()
        }
      }
      tickAt = Date.now()
    }
    document.addEventListener('visibilitychange', onVisibility)

    return () => {
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', onVisibility)
      // 暂停/换集时用同一视频的最后状态补齐，避免把新视频进度记到旧视频上
      const state = adapter.getState()
      if ((adapter.getMediaId() ?? mediaId) === mediaId) {
        position = state.currentTimeSec
        duration = state.durationSec
      }
      emitSegment()
    }
  }, [adapter, episode.pendingMediaId, playerState.isPlaying, playlist, playlistId, vid])

  // 首集的 AI 分析单独拉取；失败只打日志，播放不受影响
  useEffect(() => {
    manager.loadInitial(vid).catch((err) => console.error('拉取 AI 分析失败：', err))
  }, [manager, vid])

  // 章节只在 AI 数据变化时重算：一次换算同时喂进度条与侧栏，避免每次渲染都产生新数组
  const chapters = useMemo(() => episode.analysis?.chapters ?? [], [episode.analysis])
  const sidebarChapters = useMemo(
    () =>
      chapters.map((c) => ({
        startSec: msToSeconds(c.startMs),
        title: c.chapterTitle,
        thumbnailUrl: c.thumbnailUrl,
        knowledgePoints: c.knowledgePoints,
      })),
    [chapters],
  )

  // AI 数据变化（首次加载 / 换集后重取 / 换集清空）时重画进度条章节分段，毫秒转秒在这里发生
  useEffect(() => {
    adapter.setChapters(
      sidebarChapters.map(({ startSec, title, thumbnailUrl }) => ({ startSec, title, thumbnailUrl })),
    )
  }, [adapter, sidebarChapters])

  const summary = episode.analysis?.summary ?? null
  // 高亮完全由播放器进度决定，点击章节不再提前改高亮
  const activeIndex = computeActiveIndex(chapters, playerState.currentTimeSec)
  // 点击后到播放器真正进入目标章节之前，该条目显示「切换中」
  const [switchingChapterIndex, setSwitchingChapterIndex] = useState<number | null>(null)

  useEffect(() => {
    if (switchingChapterIndex !== null && switchingChapterIndex === activeIndex) {
      setSwitchingChapterIndex(null)
    }
  }, [switchingChapterIndex, activeIndex])

  // 换集后章节列表会重建，旧下标不再有意义
  useEffect(() => {
    setSwitchingChapterIndex(null)
  }, [episode.mediaId])

  const seekChapter = (index: number) => {
    const target = sidebarChapters[index]
    if (!target) return
    if (index !== activeIndex) setSwitchingChapterIndex(index)
    adapter.seek(target.startSec)
  }
  // 课程介绍页签的标题 = 当前单集在播单里的条目名；播单不可用时标题行隐藏
  const episodeTitle =
    playlist.status === 'ready'
      ? (playlist.items.find((item) => item.entityMediaId === episode.mediaId)?.title ?? null)
      : null
  // 页面标题 = 播单名；播单还没拿到（或只配了 vid）时用默认标题
  const playlistName = playlist.status === 'ready' ? playlist.name : ''

  return (
    <div className="app-shell">
      <TopNav title={playlistName || undefined} />
      <main className="app-main">
        <div className="content-column">
          {/* 播放器：样式由外层容器负责，播放器本身单独实现 */}
          <PlayerArea onShowCode={() => showCode('player')} />
          {/* AI 解析：思维导图渲染成知识卡片 */}
          <AiAnalysisPanel
            key={episode.mediaId}
            mindMap={summary?.mindMapSummary ?? null}
            onShowCode={() => showCode('ai-analysis')}
          />
          {/* 课程介绍 / 讲师信息 */}
          <CourseInfoPanel
            title={episodeTitle}
            summary={summary?.paragraphSummary || null}
            detailMarkdown={summary?.markdownContent || null}
            onShowCode={() => showCode('course-intro')}
          />
        </div>
        {/* 课程列表 / 视频章节 */}
        <SidebarPanel
          items={playlist.status === 'ready' ? playlist.items : []}
          notice={playlistNotice(playlistId, playlist)}
          episode={episode}
          disabled={playerState.isLive}
          onSelectEpisode={(mediaId) => void manager.switchEpisode(mediaId)}
          chapters={sidebarChapters}
          activeChapterIndex={activeIndex}
          switchingChapterIndex={switchingChapterIndex}
          onSeekChapter={seekChapter}
          onShowCode={showCode}
          defaultTab={playlistId ? 'playlist' : 'chapters'}
        />
      </main>
      {codeSample && <CodeDialog sample={codeSample} onClose={closeCode} />}
    </div>
  )
}

export default App
