import { useCallback, useState } from 'react'
import { IconCode } from './icons'
import { CourseDetailDialog } from './CourseDetailDialog'

interface Props {
  /** 当前单集标题（取播单条目）；没有时课程介绍页签不显示标题行 */
  title: string | null
  /** AI 生成的整片摘要；没有时课程介绍页签显示空态 */
  summary: string | null
  /** AI 生成的详细介绍（Markdown）；没有时不显示「查看详细介绍」入口 */
  detailMarkdown: string | null
  /** 打开代码弹窗 */
  onShowCode: () => void
}

/** 课程介绍面板 —— 当前单集标题 + AI 摘要 */
export function CourseInfoPanel({ title, summary, detailMarkdown, onShowCode }: Props) {
  const [detailOpen, setDetailOpen] = useState(false)
  const closeDetail = useCallback(() => setDetailOpen(false), [])

  return (
    <>
      <section className="section-card course-card">
        <div className="course-tabs">
          <span className="course-tab course-tab--active">课程介绍</span>
        </div>
        <div className="course-card__body">
          <div className="course-intro">
            <div className="course-intro__head">
              {title && <h3 className="course-intro__title">{title}</h3>}
              <div className="course-intro__actions">
                <button type="button" className="code-chip code-chip--button" onClick={onShowCode}>
                  <IconCode size={12} />
                  <span>代码</span>
                </button>
                {detailMarkdown && (
                  <button
                    type="button"
                    className="code-chip code-chip--auto code-chip--button"
                    onClick={() => setDetailOpen(true)}
                  >
                    <IconCode size={12} />
                    <span>查看详细介绍</span>
                  </button>
                )}
              </div>
            </div>
            <div className="course-intro__body">
              {summary ? (
                <p className="course-intro__desc">{summary}</p>
              ) : (
                <p className="course-empty">暂无课程介绍</p>
              )}
            </div>
          </div>
        </div>
      </section>
      {detailOpen && detailMarkdown && (
        <CourseDetailDialog markdown={detailMarkdown} onClose={closeDetail} />
      )}
    </>
  )
}
