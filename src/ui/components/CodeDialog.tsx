import { useCallback, useMemo, useState } from 'react'
import { Modal } from './Modal'
import { CODE_SAMPLES, CodeSampleKey } from '../code-samples'
import { highlightTsx } from '../highlight'

interface Props {
  /** 当前模块对应的示例 */
  sample: CodeSampleKey
  onClose: () => void
}

/** 代码弹窗 —— 展示当前模块的最小集成示例（examples/ 目录下随仓库发布的文件） */
export function CodeDialog({ sample, onClose }: Props) {
  const { title, filename, code } = CODE_SAMPLES[sample]
  const [copied, setCopied] = useState(false)

  // 高亮只在切换模块时算一次；行号与代码同一个行高，用两侧容器对齐。
  // 去掉文件末尾的换行，避免多出一行空行号
  const source = useMemo(() => code.replace(/\n$/, ''), [code])
  const highlighted = useMemo(() => highlightTsx(source), [source])
  const lineCount = useMemo(() => source.split('\n').length, [source])

  const copy = useCallback(() => {
    navigator.clipboard.writeText(code).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    })
  }, [code])

  return (
    <Modal title={title} className="dialog--code" onClose={onClose}>
      <div className="code-editor">
        <div className="code-editor__bar">
          <span className="code-editor__dots" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          <span className="code-editor__filename">{filename}</span>
          <button type="button" className="code-editor__copy" onClick={copy}>
            {copied ? '已复制' : '复制'}
          </button>
        </div>
        <div className="code-editor__body">
          <div className="code-editor__gutter" aria-hidden="true">
            {Array.from({ length: lineCount }, (_, index) => (
              <span key={index}>{index + 1}</span>
            ))}
          </div>
          <pre className="code-editor__pre">
            <code dangerouslySetInnerHTML={{ __html: highlighted }} />
          </pre>
        </div>
      </div>
    </Modal>
  )
}
