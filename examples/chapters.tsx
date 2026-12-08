// 视频章节接入示例 —— 对应 src/data/assembler.ts 与 src/ui/App.tsx 里的换算
// 章节同样来自 GetMediaAiAnalysisByResultType，只是取 ResultType === 'Chapter' 的项。

const chapterItem = AiAnalysisResult.find((item) => item.ResultType === 'Chapter')
const chapters = (chapterItem?.chapterContentItems ?? []).map((c) => ({
  title: c.ChapterTitle,
  startMs: c.StartTime, // 毫秒
  thumbnailUrl: c.ThumbnailUrl, // 带签名的临时地址，1 小时过期
}))

// 1) 把章节交给播放器，进度条出现分段
player.setChapters(
  chapters.map((c) => ({
    startTime: Math.floor(c.startMs / 1000),
    title: c.title,
    thumbnailUrl: c.thumbnailUrl,
  })),
)

// 2) 高亮跟随播放进度：取最后一个起点不晚于当前时间的章节
//    两侧都先取整秒，否则起点 929.4s 的章节在 seek 到 929s 后会被判成「还没开始」
function activeIndex(chapters, currentTimeSec) {
  let index = null
  chapters.forEach((c, i) => {
    if (Math.floor(c.startMs / 1000) <= currentTimeSec) index = i
  })
  return index
}

player.on('timeupdate', () => {
  setActiveIndex(activeIndex(chapters, player.getCurrentTime()))
})
