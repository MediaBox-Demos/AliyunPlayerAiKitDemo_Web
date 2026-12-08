// AI 解析接入示例 —— 对应 src/data/loader.ts 与 src/data/assembler.ts
// 接口：GET {APP_SERVER}/GetMediaAiAnalysisByResultType?MediaId={videoId}
// 省略 ResultType 时一次返回全部类型（Summary + Chapter 两项）。

const res = await fetch(`${APP_SERVER}/GetMediaAiAnalysisByResultType?MediaId=${videoId}`)
const { AiAnalysisResult = [] } = await res.json()

// 注意大小写：容器键是 camelCase（summaryContent），容器内字段才是 PascalCase
const summary = AiAnalysisResult.find((item) => item.ResultType === 'Summary')?.summaryContent

// 知识卡片就是思维导图：Title 是一级标题，Topic 是主题列表（与章节没有关联字段）
const mindMap = summary?.MindMapSummary ?? []

{mindMap.map(({ Title, Topic }) => (
  <article key={Title}>
    <h3>{Title}</h3>
    <ul>
      {Topic.map((topic) => (
        <li key={topic}>{topic}</li>
      ))}
    </ul>
  </article>
))}
