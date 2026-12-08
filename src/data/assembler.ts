import {
  AiAnalysis,
  AiChapter,
  AiKnowledgePoint,
  AiSummary,
  RawAiAnalysisItem,
  RawAiChapter,
  RawAiKnowledgePoint,
  RawAiSummaryContent,
} from './types';

/**
 * App Server 原始响应 → 归一化。
 *
 * 服务端字段是 PascalCase 且可能缺失，这里统一转 camelCase 并补默认值
 * （预期数组拿到 null 补 []，预期字符串拿到 null 补 ''）。
 * 时间仍是毫秒（服务端契约），转秒由调用方完成（示例里是 ui/App.tsx 的 msToSeconds）。
 * 未知字段/未知 ResultType 一律忽略，不抛错。
 *
 * 只做类型保护，**不做内容级回退**：章节缺 KnowledgePoints 时 knowledgePoints 就是
 * 空数组，不会拿 Summary 顶上去 —— UI 显示空是有意为之，不是缺陷。
 */
export function assembleAiContent(items: RawAiAnalysisItem[]): AiAnalysis {
  const chapterItems = items.filter((i) => i.ResultType === 'Chapter');
  const summaryItem = items.find((i) => i.ResultType === 'Summary');

  const chapters = chapterItems
    .flatMap((i) => i.chapterContentItems ?? [])
    .map(toChapter)
    .sort((a, b) => a.startMs - b.startMs);

  return {
    chapters,
    summary: summaryItem?.summaryContent ? toSummary(summaryItem.summaryContent) : null,
  };
}

function toChapter(raw: RawAiChapter): AiChapter {
  return {
    chapterId: raw.ChapterId ?? 0,
    chapterTitle: raw.ChapterTitle ?? '',
    startMs: raw.StartTime ?? 0,
    endMs: raw.EndTime ?? 0,
    summary: raw.Summary ?? '',
    knowledgePoints: (raw.KnowledgePoints ?? []).map(toKnowledgePoint),
    thumbnailUrl: raw.ThumbnailUrl ?? '',
  };
}

function toKnowledgePoint(raw: RawAiKnowledgePoint): AiKnowledgePoint {
  return {
    pointId: raw.PointId ?? 0,
    point: raw.Point ?? '',
    description: raw.Description ?? '',
  };
}

function toSummary(raw: RawAiSummaryContent): AiSummary {
  return {
    paragraphSummary: raw.ParagraphSummary ?? '',
    conversationalSummary: (raw.ConversationalSummary ?? []).map((c) => ({
      speakerId: c.SpeakerId ?? '',
      speakerName: c.SpeakerName ?? '',
      summary: c.Summary ?? '',
    })),
    mindMapSummary: (raw.MindMapSummary ?? []).map((m) => ({
      title: m.Title ?? '',
      topic: m.Topic ?? [],
    })),
    markdownContent: raw.MarkdownContent ?? '',
  };
}
