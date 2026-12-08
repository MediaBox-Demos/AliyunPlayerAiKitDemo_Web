import { EpisodeState } from './types';
import type { Loader } from '../data/loader';
import type { Player } from '../player/aliplayer-adapter';

/**
 * 换集编排 —— 用于切换播单中的不同视频，然后更新 AI 分析数据
 *
 * 播单面板是第一个调用者；客户用自己的课程列表时，`switchEpisode` 是唯一必须调的方法。
 * 直接依赖 player 与 data 两个模块的具体实现（不做注入）：依赖方向单向，
 * player 与 data 互不感知，也不知道本层的存在。
 *
 * 流程：取 playAuth → 换源（等适配器合成 ready）→ 清空旧集 AI 数据 → 重取 AI → 广播。
 * 每个 await 之后都检查「本次操作是否仍是最新」——被新换集取代的旧流程直接丢弃，
 * 在途竞态保护集中在这里，播放器层只负责把事件合成 promise。
 *
 * 失败时：停在「无在途换集」并广播 error，`mediaId` / `analysis` 保持旧值 ——
 * 播放器此时也还在旧集上，UI 继续展示旧集数据是对的。
 */
export class EpisodeManager {
  private adapter: Player;
  private loader: Loader;
  private listeners = new Set<(state: EpisodeState) => void>();
  private state: EpisodeState = {
    mediaId: null,
    pendingMediaId: null,
    analysis: null,
    error: null,
  };

  constructor(adapter: Player, loader: Loader) {
    this.adapter = adapter;
    this.loader = loader;
  }

  getState(): EpisodeState {
    return this.state;
  }

  subscribe(listener: (state: EpisodeState) => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  /**
   * 加载首集：播放器构造时已载入该集，这里只取 AI 数据并进入状态。
   * 加载期间若用户发起换集，本次结果丢弃。
   */
  async loadInitial(mediaId: string): Promise<void> {
    const analysis = await this.loader.loadAiAnalysis(mediaId);
    if (this.state.pendingMediaId || this.state.mediaId) {
      return;
    }
    this.setState({ mediaId, pendingMediaId: null, analysis, error: null });
  }

  /**
   * 换到另一集：取凭证 → 重载播放器 → 清空旧 AI 数据 → 重取 AI → 广播完成。
   * 每一步 await 后都要核对目标是否仍是最新，被取代的流程直接丢弃。
   */
  async switchEpisode(mediaId: string): Promise<void> {
    // 点击在途目标 = 重复点击；点击当前集 = 无需换集
    if (mediaId === this.state.pendingMediaId) return;
    if (mediaId === this.state.mediaId && !this.state.pendingMediaId) return;

    this.setState({ pendingMediaId: mediaId, error: null });
    try {
      const playAuth = await this.loader.loadPlayAuth(mediaId);
      if (this.state.pendingMediaId !== mediaId) return;

      await this.adapter.switchEpisode(mediaId, playAuth);
      if (this.state.pendingMediaId !== mediaId) return;

      // 新视频已加载：先清空旧集数据，避免旧章节对应到新视频的时间轴
      this.setState({ analysis: null });

      const analysis = await this.loader.loadAiAnalysis(mediaId);
      if (this.state.pendingMediaId !== mediaId) return;

      this.setState({ mediaId, pendingMediaId: null, analysis, error: null });
    } catch (err) {
      if (this.state.pendingMediaId !== mediaId) return; // 失败也已过期，丢弃
      this.setState({
        pendingMediaId: null,
        error: err instanceof Error ? err.message : String(err),
      });
    }
  }

  private setState(patch: Partial<EpisodeState>): void {
    this.state = { ...this.state, ...patch };
    this.listeners.forEach((fn) => fn(this.state));
  }
}
