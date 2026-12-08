import { Playlist, RawAiAnalysisItem } from './types'
import { assembleAiContent } from './assembler'

/**
 * 默认数据获取实现 —— AI 内容、播单、播放凭证都打同一个 App Server
 * （客户可整体替换为自己的后端 / 缓存实现）。
 *
 * AI 分析：GET {appServerBase}/GetMediaAiAnalysisByResultType?MediaId={id}
 *   —— 路径与参数大小写敏感；省略 ResultType 一次返回全部类型（Chapter + Summary），
 *   由同目录 assembler 的 assembleAiContent 按 ResultType 归一并合并。
 * 
 * 播单：POST {appServerBase}/appServer/getPlaylist，body {"playlistId": id}。
 *   响应不带统一包装，顶层是 playlistName 与 playlistVideos[]；条目自带的 playAuth
 *   可能为空串，所以换集不能省掉取凭证这一步。
 * 
 * 播放凭证：GET {appServerBase}/appServer/GetVideoPlayAuth?videoId={id}，统一包装，
 *   data.playAuth 是 JWT（payload 含 playContentInfo.formats="mp4"，1 小时过期）。
 */
export function buildDefaultLoader(appServerBase: string) {
  // 统一取 JSON：5 秒超时；非 2xx 直接抛错，消息带状态码与 URL
  async function fetchJson<T>(url: string, init?: RequestInit): Promise<T> {
    const res = await fetch(url, { ...init, signal: AbortSignal.timeout(5000) })
    if (!res.ok) throw new Error(`HTTP ${res.status} ${url}`)
    return res.json() as Promise<T>
  }

  return {
    loadAiAnalysis: async (mediaId: string) => {
      // 省略 ResultType 即一次返回全部类型（Summary + Chapter 两项）。端点名是
      // ...ByResultType，若服务端将来把该参数改为必填，这里要拆回两次请求。
      const data = await fetchJson<{ AiAnalysisResult?: RawAiAnalysisItem[] }>(
        `${appServerBase}/GetMediaAiAnalysisByResultType?MediaId=${encodeURIComponent(mediaId)}`,
      )
      return assembleAiContent(data.AiAnalysisResult ?? [])
    },

    loadPlayAuth: async (mediaId: string) => {
      const res = await fetchJson<{
        code?: number
        success?: boolean
        message?: string
        data?: { videoId?: string; playAuth?: string }
      }>(`${appServerBase}/appServer/GetVideoPlayAuth?videoId=${encodeURIComponent(mediaId)}`)
      const playAuth = res.data?.playAuth
      if (!playAuth) throw new Error(`获取播放凭证失败：${res.message ?? '响应中没有 playAuth'}`)
      return playAuth
    },

    loadPlaylist: async (playlistId: string): Promise<Playlist> => {
      const res = await fetchJson<{
        playlistName?: string
        playlistVideos?: {
          videoId?: string
          title?: string
          description?: string
          coverUrl?: string
        }[]
      }>(`${appServerBase}/appServer/getPlaylist`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ playlistId }),
      })
      return {
        name: res.playlistName ?? '',
        // videoId 即 AI 接口里的 MediaId
        items: (res.playlistVideos ?? []).map((v) => ({
          entityMediaId: v.videoId ?? '',
          title: v.title ?? '',
          description: v.description ?? '',
          coverUrl: v.coverUrl ?? '',
        })),
      }
    },
  }
}

/** 数据层的对外类型 —— 由实现派生，不是留给别人实现的接口 */
export type Loader = ReturnType<typeof buildDefaultLoader>
