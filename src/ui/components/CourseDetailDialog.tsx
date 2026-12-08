import { Modal } from './Modal'

interface Props {
  /** AI 生成的整片详细介绍，Markdown 格式 */
  markdown: string
  onClose: () => void
}

type Block =
  | { type: 'heading'; level: 1 | 2; text: string }
  | { type: 'list'; ordered: boolean; items: string[] }
  | { type: 'paragraph'; text: string }

/**
 * AI 详情的 Markdown 只用到标题、有序/无序列表、段落和加粗，
 * 这里按行解析成上述块级结构，不引第三方渲染器。
 */
function parseMarkdown(markdown: string): Block[] {
  const blocks: Block[] = []
  let paragraph: string[] = []
  let list: { ordered: boolean; items: string[] } | null = null

  const flushParagraph = () => {
    if (paragraph.length > 0) {
      blocks.push({ type: 'paragraph', text: paragraph.join('') })
      paragraph = []
    }
  }
  const flushList = () => {
    if (list) {
      blocks.push({ type: 'list', ...list })
      list = null
    }
  }

  markdown.split('\n').forEach((rawLine) => {
    const line = rawLine.trim()
    if (!line) {
      flushParagraph()
      flushList()
      return
    }

    // 三级及以下标题也按二级样式渲染，避免 ### 原样出现在正文里
    const heading = /^(#{1,6})\s+(.*)$/.exec(line)
    if (heading) {
      flushParagraph()
      flushList()
      blocks.push({ type: 'heading', level: heading[1].length === 1 ? 1 : 2, text: heading[2] })
      return
    }

    const ordered = /^\d+\.\s+(.*)$/.exec(line)
    const bullet = /^-\s+(.*)$/.exec(line)
    const itemText = ordered?.[1] ?? bullet?.[1]
    if (itemText !== undefined) {
      flushParagraph()
      const isOrdered = ordered !== null
      if (!list || list.ordered !== isOrdered) {
        flushList()
        list = { ordered: isOrdered, items: [] }
      }
      list.items.push(itemText)
      return
    }

    // 不带编号的续行属于列表项的折行，中文直接拼接
    if (list) {
      list.items[list.items.length - 1] += line
      return
    }
    paragraph.push(line)
  })

  flushParagraph()
  flushList()
  return blocks
}

/** 行内只处理 **加粗** */
function InlineText({ text }: { text: string }) {
  return (
    <>
      {text.split(/(\*\*[^*]+\*\*)/g).map((part, index) =>
        part.startsWith('**') && part.endsWith('**') ? (
          <strong key={index}>{part.slice(2, -2)}</strong>
        ) : (
          <span key={index}>{part}</span>
        ),
      )}
    </>
  )
}

/** 课程详细介绍弹窗 —— 点击「查看详细介绍」打开 */
export function CourseDetailDialog({ markdown, onClose }: Props) {
  return (
    <Modal title="课程详细介绍" onClose={onClose}>
      {parseMarkdown(markdown).map((block, index) => {
        if (block.type === 'heading') {
          const Tag = block.level === 1 ? 'h3' : 'h4'
          return (
            <Tag key={index} className={block.level === 1 ? 'dialog__heading' : 'dialog__subheading'}>
              <InlineText text={block.text} />
            </Tag>
          )
        }
        if (block.type === 'list') {
          const List = block.ordered ? 'ol' : 'ul'
          return (
            <List key={index} className="dialog__list">
              {block.items.map((item, itemIndex) => (
                <li key={itemIndex}>
                  <InlineText text={item} />
                </li>
              ))}
            </List>
          )
        }
        return (
          <p key={index} className="dialog__paragraph">
            <InlineText text={block.text} />
          </p>
        )
      })}
    </Modal>
  )
}
