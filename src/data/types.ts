/** ── 归一化后的 AI 分析（数据层对外提供的数据结构，由 assembleAiContent 产出） ── */

export interface AiAnalysis {
  chapters: AiChapter[];
  summary: AiSummary | null;
}

export interface AiChapter {
  chapterId: number;
  chapterTitle: string;
  /** 毫秒 */
  startMs: number;
  /** 毫秒 */
  endMs: number;
  /** 本章节的小结 */
  summary: string;
  knowledgePoints: AiKnowledgePoint[];
  /** 带签名的临时 OSS URL，1 小时过期 */
  thumbnailUrl: string;
}

export interface AiKnowledgePoint {
  pointId: number;
  point: string;
  description: string;
}

export interface AiSummary {
  paragraphSummary: string;
  conversationalSummary: AiConversationalSummary[];
  mindMapSummary: AiMindMap[];
  markdownContent: string;
}

export interface AiConversationalSummary {
  speakerId: string;
  speakerName: string;
  summary: string;
}

export interface AiMindMap {
  title: string;
  topic: string[];
}

/** ── App Server 原始响应（字段为服务端 PascalCase 原名，整形由 assembleAiContent 负责） ── */

export interface RawAiAnalysisItem {
  Title?: string;
  /** 'Chapter' 或 'Summary'；未知取值会被 assembleAiContent 忽略 */
  ResultType?: string;
  /** 服务端补充字段（章节项里是全片总述的转义 JSON），本示例未使用 */
  Extra?: string;
  chapterContentItems?: RawAiChapter[];
  summaryContent?: RawAiSummaryContent;
}

export interface RawAiChapter {
  ChapterId?: number;
  ChapterTitle?: string;
  StartTime?: number;
  EndTime?: number;
  Summary?: string;
  KnowledgePoints?: RawAiKnowledgePoint[];
  ThumbnailUrl?: string;
}

export interface RawAiKnowledgePoint {
  PointId?: number;
  Point?: string;
  Description?: string;
}

export interface RawAiSummaryContent {
  ParagraphSummary?: string;
  ConversationalSummary?: RawAiConversationalSummary[];
  MindMapSummary?: RawAiMindMap[];
  MarkdownContent?: string;
}

export interface RawAiConversationalSummary {
  SpeakerId?: string;
  SpeakerName?: string;
  Summary?: string;
}

export interface RawAiMindMap {
  Title?: string;
  Topic?: string[];
}

/** ── 播单 DTO ── */

/** 播单：页面标题用的播单名 + 课时列表 */
export interface Playlist {
  name: string
  items: PlaylistItem[]
}

/** 播单里的一个课时。服务端条目还带 playAuth，本示例未保留 —— 换集时现取 */
export interface PlaylistItem {
  /** 视频 id，取 AI 分析与播放凭证都用它（服务端字段名是 videoId） */
  entityMediaId: string;
  title: string;
  description: string;
  coverUrl: string;
}
