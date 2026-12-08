import aiAnalysisSample from '../../examples/ai-analysis.tsx?raw'
import chaptersSample from '../../examples/chapters.tsx?raw'
import courseIntroSample from '../../examples/course-intro.tsx?raw'
import playerSample from '../../examples/player.tsx?raw'
import playlistSample from '../../examples/playlist.tsx?raw'

export type CodeSampleKey = 'player' | 'playlist' | 'chapters' | 'ai-analysis' | 'course-intro'

interface CodeSample {
  title: string
  filename: string
  code: string
}

/**
 * 代码弹窗的内容来源：每个模块一份最小集成示例。
 * 示例放在 examples/ 目录（不参与编译），是给客户拷贝改造的接入片段；
 * 公开 API 变更时同步这几个文件。
 */
export const CODE_SAMPLES: Record<CodeSampleKey, CodeSample> = {
  player: { title: '播放器接入', filename: 'examples/player.tsx', code: playerSample },
  playlist: { title: '课程列表接入', filename: 'examples/playlist.tsx', code: playlistSample },
  chapters: { title: '视频章节接入', filename: 'examples/chapters.tsx', code: chaptersSample },
  'ai-analysis': {
    title: 'AI 解析接入',
    filename: 'examples/ai-analysis.tsx',
    code: aiAnalysisSample,
  },
  'course-intro': {
    title: '课程介绍接入',
    filename: 'examples/course-intro.tsx',
    code: courseIntroSample,
  },
}
