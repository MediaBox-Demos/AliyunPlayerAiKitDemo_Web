import Aliplayer from 'aliyun-aliplayer'
import 'aliyun-aliplayer/build/aliplayer-v2-min.css'
import { PlayerState } from './types'

export interface PlayerBootstrapOptions {
  containerId: string
  vid: string
  playAuth: string
  /** 强制要求 License，缺失会直接播放失败 */
  license: { key: string; domain: string }
}

/**
 * Aliplayer 默认适配器 —— 核心唯一依赖 Aliplayer 的地方。
 *
 * 播放器在首次 subscribe/switchEpisode 时按需创建（此时容器已挂载，StrictMode 下也只会建一次）。
 *
 * replayByVidAndPlayAuth 是全量重载（loadByVod(true)），没有「加载完成」事件：
 * 换集会再次触发 ready，凭证无效则很快触发 error。所以「换集完成」以 ready 为准，
 * error 先到即快速失败，不干等超时。
 */
export function buildDefaultAdapter(options: PlayerBootstrapOptions) {
  const listeners = new Set<(state: PlayerState) => void>()
  let player: any = null
  // 当前已载入的视频：换集以 ready 为界更新，失败时保持旧值，便于调用方归属播放数据
  let currentMediaId = options.vid

  function getState(): PlayerState {
    // 播放器还没创建（无人订阅过）时返回默认值
    if (!player) {
      return { currentTimeSec: 0, durationSec: 0, isLive: false, isPlaying: false }
    }
    return {
      currentTimeSec: player.getCurrentTime(),
      durationSec: player.getDuration(),
      isLive: false, // 示例只跑点播；字段保留给直播场景
      isPlaying: !player.paused(),
    }
  }

  function ensurePlayer(): any {
    if (player) return player
    // 创建时按容器实际高度初始化：容器是 16:9，写死尺寸会让控制栏在首帧前停在错误位置
    const containerHeight = document.getElementById(options.containerId)?.getBoundingClientRect().height
    player = new Aliplayer({
      id: options.containerId,
      width: '100%',
      height: containerHeight ? `${Math.round(containerHeight)}px` : '100%',
      vid: options.vid,
      playauth: options.playAuth,
      license: options.license,
      autoSize: true,
    })
    const emit = () => {
      const state = getState()
      listeners.forEach((fn) => fn(state))
    }
    ;['ready', 'timeupdate', 'play', 'pause', 'ended', 'seeked'].forEach((ev) => {
      player.on(ev, emit)
    })
    return player
  }

  return {
    getState,

    /** 当前已载入的视频；换集成功（ready）后才更新 */
    getMediaId() {
      return currentMediaId
    },

    /** 首次订阅时才创建播放器实例（此时容器已挂载）；返回退订函数 */
    subscribe(listener: (state: PlayerState) => void) {
      listeners.add(listener)
      ensurePlayer()
      return () => {
        listeners.delete(listener)
      }
    },

    seek(seconds: number) {
      ensurePlayer().seek(seconds)
    },

    /** 入参是秒；播放器 SDK 自己的字段名叫 startTime */
    setChapters(chapters: { startSec: number; title?: string; thumbnailUrl?: string }[]) {
      ensurePlayer().setChapters(
        chapters.map((c) => ({ startTime: c.startSec, title: c.title, thumbnailUrl: c.thumbnailUrl })),
      )
    },

    /**
     * 换集 = replayByVidAndPlayAuth 全量重载。SDK 没有「加载完成」事件，
     * 所以同时挂 ready 与 error：谁先到算谁，30 秒没动静按超时失败。
     */
    switchEpisode(mediaId: string, playAuth: string) {
      const p = ensurePlayer()
      return new Promise<void>((resolve, reject) => {
        function cleanup() {
          clearTimeout(timer)
          p.off('ready', onReady)
          p.off('error', onError)
        }
        const onReady = () => {
          currentMediaId = mediaId
          cleanup()
          resolve()
        }
        const onError = (e: any) => {
          cleanup()
          // SDK 错误载荷是 paramData.error_msg（snake_case），如 error_code 4012 "playauth decoded failed."
          const msg = e?.paramData?.error_msg ?? e?.paramData?.display_msg ?? e?.message ?? '播放器报错'
          reject(new Error(`换集失败：${msg}`))
        }
        const timer = setTimeout(() => {
          cleanup()
          reject(new Error('换集超时：30s 内未收到 ready'))
        }, 30000)
        p.on('ready', onReady)
        p.on('error', onError)
        p.replayByVidAndPlayAuth(mediaId, playAuth)
      })
    },
  }
}

/** 播放器控制层的对外类型 —— 由实现派生，不是留给别人实现的接口 */
export type Player = ReturnType<typeof buildDefaultAdapter>
