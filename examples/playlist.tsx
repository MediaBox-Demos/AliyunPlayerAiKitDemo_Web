// 课程列表（播单）接入示例 —— 对应 src/data/loader.ts 的 loadPlaylist / loadPlayAuth
// 接口：POST {APP_SERVER}/appServer/getPlaylist，body {"playlistId": "..."}

const res = await fetch(`${APP_SERVER}/appServer/getPlaylist`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ playlistId }),
})

// 响应没有统一包装：播单名与条目都在顶层
const { playlistName, playlistVideos = [] } = await res.json()

// 条目字段：videoId / title / coverUrl（coverUrl 是带签名的临时地址，1 小时过期）
<h2>{playlistName}</h2>
<ul>
  {playlistVideos.map((item) => (
    <li key={item.videoId}>
      <button type="button" onClick={() => switchEpisode(item.videoId)}>
        <img src={item.coverUrl} alt="" />
        {item.title}
      </button>
    </li>
  ))}
</ul>

// 换集前现取凭证：播单条目不带 playAuth
async function switchEpisode(videoId: string) {
  const auth = await fetch(
    `${APP_SERVER}/appServer/GetVideoPlayAuth?videoId=${videoId}`,
  ).then((r) => r.json())
  await replay(videoId, auth.data.playAuth)
}
