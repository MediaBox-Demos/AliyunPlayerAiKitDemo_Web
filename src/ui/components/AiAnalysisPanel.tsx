import { useEffect, useRef, useState } from 'react'
import { AiMindMap } from '../../data/types'
import { IconArrowRight, IconChevronDown, IconCode, IconNetwork } from './icons'

interface Props {
  /** 思维导图：一级标题 + 主题列表；没有数据时为 null */
  mindMap: AiMindMap[] | null
  /** 打开代码弹窗 */
  onShowCode: () => void
}

/** 数据里没有颜色字段：圆点按调色板顺序依次分配，超过 7 张卡从头轮换 */
const DOT_COLORS = [
  'var(--color-dot-1)',
  'var(--color-dot-2)',
  'var(--color-dot-3)',
  'var(--color-dot-4)',
  'var(--color-dot-5)',
  'var(--color-dot-6)',
  'var(--color-dot-7)',
]

/** AI 解析面板 —— 把思维导图渲染成一行可横向滚动的知识卡片，卡片点击展开主题要点 */
export function AiAnalysisPanel({ mindMap, onShowCode }: Props) {
  const items = mindMap ?? []
  const scrollerRef = useRef<HTMLDivElement>(null)
  const [canScrollLeft, setCanScrollLeft] = useState(false)
  const [canScrollRight, setCanScrollRight] = useState(false)
  const [openIndex, setOpenIndex] = useState<number | null>(null)

  useEffect(() => {
    const el = scrollerRef.current
    if (!el) return
    const update = () => {
      setCanScrollLeft(el.scrollLeft > 1)
      setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 1)
    }
    update()
    el.addEventListener('scroll', update)
    const observer = new ResizeObserver(update)
    observer.observe(el)
    return () => {
      el.removeEventListener('scroll', update)
      observer.disconnect()
    }
  }, [items.length])

  // 一页滚动一张卡：宽度与间距都从实际渲染结果量，不跟 CSS 里的尺寸各写一份
  const scrollByCard = (direction: 1 | -1) => {
    const scroller = scrollerRef.current
    const card = scroller?.firstElementChild
    if (!scroller || !(card instanceof HTMLElement)) return
    const gap = Number.parseFloat(getComputedStyle(scroller).columnGap) || 0
    scroller.scrollBy({ left: direction * (card.offsetWidth + gap), behavior: 'smooth' })
  }

  return (
    <section className="section-card ai-panel">
      <div className="ai-panel__header">
        <span className="ai-panel__icon">
          <IconNetwork size={16} />
        </span>
        <h2 className="ai-panel__title">AI解析</h2>
        <p className="ai-panel__subtitle">AI 提炼的核心知识结构</p>
        <button type="button" className="code-chip code-chip--button" onClick={onShowCode}>
          <IconCode size={12} />
          <span>代码</span>
        </button>
      </div>
      <div className="ai-panel__body">
        {canScrollLeft && (
          <button
            type="button"
            className="ai-panel__more ai-panel__more--prev"
            aria-label="上一组知识卡片"
            onClick={() => scrollByCard(-1)}
          >
            <IconArrowRight size={20} />
          </button>
        )}
        <div className="ai-cards" ref={scrollerRef}>
          {items.length === 0 ? (
            <div className="ai-panel__empty">暂无 AI 解析</div>
          ) : (
            items.map((item, index) => {
              const extra = item.topic.length > 1 ? `+${item.topic.length - 1}` : ''
              const expanded = index === openIndex
              return (
                <article
                  className={`ai-card${expanded ? ' ai-card--open' : ''}`}
                  key={`${item.title}-${index}`}
                >
                  <button
                    type="button"
                    className="ai-card__head"
                    aria-expanded={expanded}
                    onClick={() => setOpenIndex(expanded ? null : index)}
                  >
                    <span
                      className="ai-card__dot"
                      style={{ background: DOT_COLORS[index % DOT_COLORS.length] }}
                    />
                    <span className="ai-card__title">{item.title}</span>
                    <IconChevronDown
                      size={16}
                      className={`ai-card__chevron${expanded ? ' ai-card__chevron--up' : ''}`}
                    />
                  </button>
                  {expanded ? (
                    <>
                      <ul className="ai-card__topics">
                        {item.topic.map((topic, topicIndex) => (
                          <li key={`${topic}-${topicIndex}`}>{topic}</li>
                        ))}
                      </ul>
                    </>
                  ) : (
                    item.topic.length > 0 && (
                      <p className="ai-card__desc">
                        <span className="ai-card__desc-text">{item.topic[0]}</span>
                        {extra && <span className="ai-card__desc-extra">{extra}</span>}
                      </p>
                    )
                  )}
                </article>
              )
            })
          )}
        </div>
        {canScrollRight && (
          <button
            type="button"
            className="ai-panel__more"
            aria-label="查看更多知识卡片"
            onClick={() => scrollByCard(1)}
          >
            <IconArrowRight size={20} />
          </button>
        )}
      </div>
    </section>
  )
}
