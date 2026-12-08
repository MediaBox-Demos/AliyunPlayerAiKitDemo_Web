import Prism from 'prismjs'
import 'prismjs/components/prism-typescript'
import 'prismjs/components/prism-jsx'
import 'prismjs/components/prism-tsx'

/**
 * 代码高亮 —— 只注册 tsx（示例文件都是 tsx），不引全量语言包。
 * 返回的 HTML 只来自仓库内的静态示例文件，可以安全注入 DOM。
 */
export function highlightTsx(code: string): string {
  return Prism.highlight(code, Prism.languages.tsx, 'tsx')
}
