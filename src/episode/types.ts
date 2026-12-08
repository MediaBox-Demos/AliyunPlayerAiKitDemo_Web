import { AiAnalysis } from '../data/types';

/** ── 换集状态（由 episode-controller 对外发布） ── */

export interface EpisodeState {
  /** 已对齐 AI 数据的当前集；换集成功前保持旧值 */
  mediaId: string | null;
  /** 在途换集的目标集；null 表示无在途换集 */
  pendingMediaId: string | null;
  /** 当前集的 AI 分析；换集过程中会短暂为空 */
  analysis: AiAnalysis | null;
  /** 最近一次换集失败的原因；重新发起换集后清空 */
  error: string | null;
}
