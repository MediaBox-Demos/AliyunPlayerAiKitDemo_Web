import { IconAliyunLogo, IconBook, IconExternalLink, IconSparkle } from './icons'

/** 顶部导航 —— 左侧页面标题，右侧品牌标识与最佳实践入口 */
export function TopNav({ title = 'AI 教育方案示例' }: { title?: string }) {
  return (
    <header className="app-nav">
      <div className="app-nav__inner">
        <div className="nav-heading">
          <span className="nav-title">{title}</span>
          <span className="nav-heading__bar" aria-hidden="true">
            |
          </span>
          <span className="nav-subtitle">
            由阿里云视频点播 AI 提供视频总结、知识脉络、智能章节、知识点、播单等能力
          </span>
        </div>
        <div className="nav-brand">
          <IconAliyunLogo className="nav-brand__logo" />
          <span className="nav-brand__name">视频点播</span>
          <span className="nav-badge-ai">
            <IconSparkle size={10} />
            AI
          </span>
          <span className="nav-divider" aria-hidden="true" />
          <a
            className="nav-link"
            href="https://help.aliyun.com/zh/vod/use-cases/ai-education-solution"
            target="_blank"
            rel="noopener noreferrer"
          >
            <IconBook size={16} />
            最佳实践指南
            <IconExternalLink size={12} />
          </a>
        </div>
      </div>
    </header>
  )
}
