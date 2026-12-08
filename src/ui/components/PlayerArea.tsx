import { IconCode } from './icons'

/**
 * 播放器容器 —— 客户用 Aliplayer SDK 创建播放器，ID="player-con"。
 * 本组件提供 16:9、圆角裁切的容器和右上角的代码入口，不管理播放器生命周期。
 */
export function PlayerArea({ onShowCode }: { onShowCode: () => void }) {
  return (
    <div className="player-frame">
      <div id="player-con" className="prism-player" />
      <button
        type="button"
        className="code-chip code-chip--button player-code"
        onClick={onShowCode}
      >
        <IconCode size={12} />
        <span>代码</span>
      </button>
    </div>
  )
}
