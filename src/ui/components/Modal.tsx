import { ReactNode, useCallback, useEffect, useId, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { IconClose } from './icons'

/** 退场动画时长，与 styles.css 里 dialog-out / dialog-overlay-out 的 150ms 一致；到点再卸载 */
const EXIT_MS = 150

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

function focusableIn(root: HTMLElement | null): HTMLElement[] {
  return root ? Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE)) : []
}

interface Props {
  title: string
  /** 面板附加类名，用于暗色代码弹窗等变体 */
  className?: string
  children: ReactNode
  onClose: () => void
}

/** 弹窗外壳 —— 遮罩 + 标题栏 + 关闭；Esc、点遮罩、焦点回收都在这里 */
export function Modal({ title, className, children, onClose }: Props) {
  const titleId = useId()
  const dialogRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const restoreFocusRef = useRef<HTMLElement | null>(null)
  const [closing, setClosing] = useState(false)
  const closingRef = useRef(false)

  // 先播放退场动画，再通知父组件卸载；系统关掉了动效就不必空等
  const requestClose = useCallback(() => {
    if (closingRef.current) return
    closingRef.current = true
    setClosing(true)
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    window.setTimeout(onClose, reduced ? 0 : EXIT_MS)
  }, [onClose])

  useEffect(() => {
    const active = document.activeElement
    restoreFocusRef.current = active instanceof HTMLElement ? active : null
    closeRef.current?.focus()

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        requestClose()
        return
      }
      // 焦点陷阱：Tab 只在弹窗内循环，不跑到遮罩后面的页面上
      if (event.key !== 'Tab') return
      const focusable = focusableIn(dialogRef.current)
      if (focusable.length === 0) return
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      const focused = document.activeElement
      const outside = !dialogRef.current?.contains(focused)
      if (event.shiftKey && (focused === first || outside)) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && (focused === last || outside)) {
        event.preventDefault()
        first.focus()
      }
    }
    document.addEventListener('keydown', onKeyDown)
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = previousOverflow
      restoreFocusRef.current?.focus()
    }
  }, [requestClose])

  return createPortal(
    <div
      className={`dialog-overlay${closing ? ' dialog-overlay--closing' : ''}`}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) requestClose()
      }}
    >
      <div
        ref={dialogRef}
        className={`dialog${className ? ` ${className}` : ''}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
      >
        <header className="dialog__header">
          <h2 className="dialog__title" id={titleId}>
            {title}
          </h2>
          <button
            ref={closeRef}
            type="button"
            className="dialog__close"
            aria-label="关闭"
            onClick={requestClose}
          >
            <IconClose size={16} />
          </button>
        </header>
        <div className="dialog__body">{children}</div>
      </div>
    </div>,
    document.body,
  )
}
