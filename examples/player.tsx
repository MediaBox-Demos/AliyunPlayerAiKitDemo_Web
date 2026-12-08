// 播放器接入示例 —— 对应 src/player/aliplayer-adapter.ts
// SDK 由 npm 包引入，同时引入新版 UI 样式。
// 下面出现的 vid / playauth / chapters 是上下文变量：来自播单与 AI 数据接口。

import Aliplayer from 'aliyun-aliplayer'
import 'aliyun-aliplayer/build/aliplayer-v2-min.css'

const player = new Aliplayer({
  id: 'player-con', // 容器元素 id，容器要有确定的宽高
  width: '100%',
  height: '100%',
  vid,
  playauth, // 播放凭证：由自己的后端签发，1 小时有效
  license: { key: LICENSE_KEY, domain: LICENSE_DOMAIN }, // 强制校验 License
  autoSize: true,
})

// 章节标记：播放器接受秒，AI 数据是毫秒
player.setChapters(
  chapters.map((c) => ({
    startTime: Math.floor(c.startMs / 1000),
    title: c.chapterTitle,
    thumbnailUrl: c.thumbnailUrl,
  })),
)

// 换集是全量重载，SDK 没有「加载完成」事件：用 ready / error 自己合成结果
function replay(vid: string, playauth: string) {
  return new Promise<void>((resolve, reject) => {
    const cleanup = () => {
      player.off('ready', onReady)
      player.off('error', onError)
    }
    const onReady = () => {
      cleanup()
      resolve()
    }
    const onError = (e: any) => {
      cleanup()
      // 错误载荷在 paramData.error_msg，如 4012 "playauth decoded failed."
      reject(new Error(e?.paramData?.error_msg ?? '播放失败'))
    }
    player.on('ready', onReady)
    player.on('error', onError)
    player.replayByVidAndPlayAuth(vid, playauth)
  })
}
