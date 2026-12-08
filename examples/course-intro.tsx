// 课程介绍接入示例 —— 对应 src/ui/components/CourseInfoPanel.tsx
// 课程介绍与 AI 解析同源，都是 Summary 项里的字段。

const summary = AiAnalysisResult.find((item) => item.ResultType === 'Summary')?.summaryContent

// 1) 整片摘要：纯文本段落
<p>{summary?.ParagraphSummary}</p>

// 2) 详细介绍：Markdown 字符串，可直接交给自己的 Markdown 渲染器；
//    字段为空时不要显示入口（不同视频产出不一定都有）
{summary?.MarkdownContent && <Markdown source={summary.MarkdownContent} />}
