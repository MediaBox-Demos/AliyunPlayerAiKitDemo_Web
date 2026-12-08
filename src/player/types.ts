/** ── 播放器控制层的数据结构 ── */

export interface PlayerState {
  /** 当前播放时间，秒 */
  currentTimeSec: number;
  /** 总时长，秒 */
  durationSec: number;
  /** 是否为直播 */
  isLive: boolean;
  /** 是否正在播放（含缓冲期 true） */
  isPlaying: boolean;
}
