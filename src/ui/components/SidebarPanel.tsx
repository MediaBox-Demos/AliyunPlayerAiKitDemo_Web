import { useEffect, useRef, useState } from 'react'
import { EpisodeState } from '../../episode/types'
import { AiKnowledgePoint, PlaylistItem } from '../../data/types'
import { IconChevronDown, IconChevronRight, IconCode } from './icons'

/** 侧栏章节条目，时间已由调用方换算成秒 */
export interface SidebarChapter {
  startSec: number
  title: string
  thumbnailUrl: string
  knowledgePoints: AiKnowledgePoint[]
}

interface Props {
  /** 播单条目（启动准备已拉好） */
  items: PlaylistItem[]
  /** 播单没正常拿到条目时的状态行；正常时为 null */
  notice: string | null
  /** 换集状态（高亮当前集 / 切换中 / 失败提示） */
  episode: EpisodeState
  /** 直播场景不允许换集；本示例是点播，恒为 false */
  disabled: boolean
  onSelectEpisode: (mediaId: string) => void
  chapters: SidebarChapter[]
  /** 当前章节下标，由父组件按播放时间算好 */
  activeChapterIndex: number | null
  /** 已点击、播放器还没进入的章节下标；null 表示没有正在切换的章节 */
  switchingChapterIndex: number | null
  onSeekChapter: (index: number) => void
  /** 打开代码弹窗；传当前页签对应模块，课程列表与视频章节各有自己的示例 */
  onShowCode: (sample: 'playlist' | 'chapters') => void
  /** 初始页签：没配置播单时直接落到视频章节 */
  defaultTab: 'playlist' | 'chapters'
}

type TabKey = 'playlist' | 'chapters'

/** 秒 → mm:ss（超过一小时显示 h:mm:ss） */
function formatTime(totalSeconds: number): string {
  const total = Math.max(0, Math.floor(totalSeconds))
  const hours = Math.floor(total / 3600)
  const minutes = Math.floor((total % 3600) / 60)
  const seconds = total % 60
  const mm = String(minutes).padStart(2, '0')
  const ss = String(seconds).padStart(2, '0')
  return hours > 0 ? `${hours}:${mm}:${ss}` : `${mm}:${ss}`
}

/** 缩略图：地址缺失或加载失败时保留灰色底块，不出现破图图标 */
function Thumb({ url, className = 'sidebar-item__thumb' }: { url: string; className?: string }) {
  return (
    <span className={className}>
      {url && (
        <img
          src={url}
          alt=""
          loading="lazy"
          onError={(event) => {
            event.currentTarget.style.display = 'none'
          }}
        />
      )}
    </span>
  )
}

/** 章节卡片 —— 缩略图 + 标题定位到章节；下方知识点可逐个展开看解释 */
function ChapterCard({
  chapter,
  active,
  switching,
  onSeek,
}: {
  chapter: SidebarChapter
  active: boolean
  switching: boolean
  onSeek: () => void
}) {
  const [openPoints, setOpenPoints] = useState<Set<number>>(new Set())

  const togglePoint = (index: number) => {
    setOpenPoints((prev) => {
      const next = new Set(prev)
      if (next.has(index)) next.delete(index)
      else next.add(index)
      return next
    })
  }

  return (
    <article
      className={`chapter-card${active ? ' chapter-card--active' : ''}${
        switching ? ' chapter-card--switching' : ''
      }`}
      aria-busy={switching}
    >
      <button type="button" className="chapter-card__info" onClick={onSeek}>
        <Thumb url={chapter.thumbnailUrl} className="chapter-card__thumb" />
        <span className="chapter-card__body">
          <span className="chapter-card__title">{chapter.title}</span>
          <span className="chapter-card__meta">
            <span>{formatTime(chapter.startSec)}</span>
            {chapter.knowledgePoints.length > 0 && (
              <span className="chapter-card__points">· {chapter.knowledgePoints.length} 个知识点</span>
            )}
            {switching && <span className="switching-hint">切换中</span>}
          </span>
        </span>
      </button>
      {chapter.knowledgePoints.length > 0 && (
        <ul className="chapter-points">
          {chapter.knowledgePoints.map((point, index) => {
            const open = openPoints.has(index)
            return (
              <li key={`${point.point}-${index}`}>
                <button
                  type="button"
                  className={`chapter-point${open ? ' chapter-point--open' : ''}`}
                  aria-expanded={open}
                  onClick={() => togglePoint(index)}
                >
                  <span className="chapter-point__star" aria-hidden="true">
                    ✦
                  </span>
                  <span className="chapter-point__body">
                    <span className="chapter-point__title">{point.point}</span>
                    {open && <span className="chapter-point__desc">{point.description}</span>}
                  </span>
                  <IconChevronDown
                    size={12}
                    className={`chapter-point__chevron${open ? ' chapter-point__chevron--up' : ''}`}
                  />
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </article>
  )
}

/** 侧栏面板 —— 课程列表 / 视频章节两个页签，都支持点击切换 */
export function SidebarPanel({
  items,
  notice,
  episode,
  disabled,
  onSelectEpisode,
  chapters,
  activeChapterIndex,
  switchingChapterIndex,
  onSeekChapter,
  onShowCode,
  defaultTab,
}: Props) {
  const [tab, setTab] = useState<TabKey>(defaultTab)
  const asideRef = useRef<HTMLElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)

  // 面板内部按 380px 画布等比缩放：容器不足 380 时整体缩小，任何宽度都保持 380 画布的比例
  useEffect(() => {
    const aside = asideRef.current
    const stage = stageRef.current
    if (!aside || !stage) return
    const update = () => {
      // 用 border-box 尺寸对齐 380（含描边），该宽度下不缩放
      const rect = aside.getBoundingClientRect()
      const scale = Math.min(1, rect.width / 380)
      if (scale >= 1) {
        stage.style.zoom = ''
        stage.style.height = ''
      } else {
        stage.style.zoom = String(scale)
        stage.style.height = `${rect.height / scale}px`
      }
    }
    update()
    const observer = new ResizeObserver(update)
    observer.observe(aside)
    return () => observer.disconnect()
  }, [])

  // 换集在途时先高亮目标条目：等 mediaId 真正切过去要经历取凭证 + 换源 + 重取 AI
  const activeMediaId = episode.pendingMediaId ?? episode.mediaId

  const tabs: { key: TabKey; label: string; count: number | null }[] = [
    { key: 'playlist', label: '课程列表', count: items.length },
    { key: 'chapters', label: '视频章节', count: chapters.length },
  ]

  return (
    <aside className="sidebar" ref={asideRef}>
      <div className="sidebar__stage" ref={stageRef}>
        <div className="sidebar__header">
        <div className="sidebar__tabs" role="tablist">
          {tabs.map((t) => (
            <button
              key={t.key}
              type="button"
              role="tab"
              aria-selected={tab === t.key}
              className={`sidebar-tab${t.count !== null ? ' sidebar-tab--counted' : ''}${
                tab === t.key ? ' sidebar-tab--active' : ''
              }`}
              onClick={() => setTab(t.key)}
            >
              <span>{t.label}</span>
              {t.count !== null && <span className="sidebar-tab__count">{t.count}</span>}
            </button>
          ))}
        </div>
        <button type="button" className="code-chip code-chip--button" onClick={() => onShowCode(tab)}>
          <IconCode size={12} />
          <span>代码</span>
        </button>
      </div>

      <div
        className={`sidebar__list${tab === 'chapters' ? ' sidebar__list--chapters' : ''}`}
        role="tabpanel"
      >
        {tab === 'playlist' &&
          (items.length === 0 ? (
            // 没有条目时，播单状态（未配置 / 加载中 / 失败 / 为空）本身就是空态提示
            <div className="sidebar__empty">{notice ?? '暂无课程'}</div>
          ) : (
            items.map((item) => {
              const switching = episode.pendingMediaId === item.entityMediaId
              return (
                <button
                  key={item.entityMediaId}
                  type="button"
                  className={`sidebar-item${activeMediaId === item.entityMediaId ? ' sidebar-item--active' : ''}`}
                  disabled={disabled}
                  aria-busy={switching}
                  onClick={() => onSelectEpisode(item.entityMediaId)}
                >
                  <Thumb url={item.coverUrl} />
                  <span className="sidebar-item__body">
                    <span className="sidebar-item__title">{item.title}</span>
                    {switching && <span className="switching-hint">切换中</span>}
                  </span>
                  <IconChevronRight size={14} className="sidebar-item__chevron" />
                </button>
              )
            })
          ))}

        {tab === 'chapters' &&
          (chapters.length === 0 ? (
            <div className="sidebar__empty">暂无章节</div>
          ) : (
            chapters.map((chapter, index) => (
              <ChapterCard
                key={`${chapter.startSec}-${index}`}
                chapter={chapter}
                active={index === activeChapterIndex}
                switching={index === switchingChapterIndex}
                onSeek={() => onSeekChapter(index)}
              />
            ))
          ))}
      </div>

      {tab === 'playlist' && episode.error && (
        <div className="sidebar__status">
          <span className="sidebar__status--error">{episode.error}</span>
        </div>
      )}
      </div>
    </aside>
  )
}
