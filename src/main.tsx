import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './ui/App'
import { initAnalytics, track } from './analytics'
import './ui/styles/tokens.css'
import './ui/styles.css'

initAnalytics()
track(
  'app_open',
  {
    entry: import.meta.env.VITE_VOD_VID
      ? 'vid'
      : import.meta.env.VITE_VOD_PLAYLIST_ID
        ? 'playlist'
        : 'none',
  },
  true,
)

// 入口：把示例应用挂到 #root。
// StrictMode 会让组件在开发模式下挂载两次 —— App 里用 useState 初始化器创建实例、
// 用 useEffect 返回值退订，正是为了扛住这一点。
ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)