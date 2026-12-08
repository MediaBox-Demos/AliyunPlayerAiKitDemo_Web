# AI 教育 Web 示例（阿里云视频点播）

AI教育场景是阿里云基于AliPlayer与视频点播VOD打造的一体化AI视频解决方案，适用于在线教育、课程培训和知识传播等业务。本文介绍该方案在Web端的核心能力、快速接入、架构、服务端接口与数据模型。

本项目是一个示例工程，您可以直接运行，也可以作为参考将部分功能集成到自己的系统中。本项目页面包含：

- **顶栏**：播单名、阿里云视频点播品牌标识，以及「最佳实践指南」入口
- **播放器**：进度条按 AI 章节分段；右上角「代码」入口展示播放器接入示例
- **AI 解析**：把思维导图渲染成一行可展开的知识卡片
- **课程介绍**：当前单集标题与 AI 摘要，可打开 Markdown 详细介绍
- **侧栏**：课程列表 / 视频章节两个页签；当前章节跟随播放进度高亮，换集时条目显示「切换中」
- **代码示例**：每个模块的「代码」按钮打开对应的最小集成示例（`examples/` 目录）

## 场景介绍

AI教育场景以播放器为统一入口，由视频点播 VOD 提供视频内容与服务支撑，并融合 AI 内容理解能力，可自动生成摘要、章节和知识点，帮助用户快速了解内容脉络、定位重点片段并随时回看，使长视频从“从头看到尾”转变为“按需浏览、快速学习”。

无论是在线课程、职业培训、企业学习，还是知识付费和学术讲座，均可借助该方案提升学习效率与观看体验，盘活存量视频内容，并降低播放器与 AI 功能的接入和建设成本。

Web 端方案中，视频点播侧通过 AI 工作流为媒资生成**章节**、**摘要**与**知识点**，Web 页面从 App Server 获取这些结果，与播放器 UI 结合，实现章节跳转、内容预览与课程切换。

![screenshot](https://img.alicdn.com/imgextra/i3/O1CN01cCuicsmLZ2G2vGuN_!!6000000002940-0-tps-1440-927.jpg)

## 核心能力

AI 教育场景围绕"**快速理解、精准导航、高效复习**"提供以下能力：

| 能力 | 描述 |
| :--- | :--- |
| **内容摘要** | 获取视频整体摘要（段落摘要、角色对话摘要、思维导图、Markdown 全文），集中展示以便预览或复习 |
| **智能章节** | 获取 AI 生成的章节时间分段与标题，在进度条分段展示、在章节列表同步高亮；点击章节跳转到对应片段 |
| **章节缩略图** | 章节携带代表性画面缩略图（带签名的临时 URL），用于章节列表展示 |
| **知识点提炼** | 获取各章节的关键知识点（标题 + 描述），结构化展示，免自建标注流程 |
| **播单与换集** | 拉取课程列表（播单），切换单集时重新加载播放凭证与 AI 内容，各面板同步更新 |


## 前提条件

开始集成前，请完成以下准备工作：

| 准备项 | 要求 |
| :--- | :--- |
| **阿里云服务** | 已开通 [视频点播控制台](https://vod.console.aliyun.com/) 和 [智能媒体服务控制台](https://ice.console.aliyun.com/) |
| **媒体资源** | 已准备测试视频，并完成 AI 内容分析（章节、摘要至少其一），参见《[AI 教育服务端开发 - 快速开始](https://help.aliyun.com/zh/vod/use-cases/ai-education-quick-start)》 |
| **App Server** | 已完成部署，可正常提供播放凭证、AI 分析与播单数据（参考开源项目 [VodAppServer](https://github.com/MediaBox-Demos/VodAppServer)） |
| **播放器 SDK** | 已引入 [Web 播放器 SDK](https://help.aliyun.com/zh/vod/developer-reference/sdk-download)（npm 包 `aliyun-aliplayer`，**版本必须 2.41.0 及以上**，章节功能依赖该版本的 `setChapters`），并完成 [License 授权](https://help.aliyun.com/zh/vod/developer-reference/license-authorization-and-management) |
| **浏览器跨域** | App Server 需允许您的页面域名跨域访问（`Access-Control-Allow-Origin`） |

## 快速开始

[Github 地址](https://github.com/MediaBox-Demos/AliyunPlayerAiKitDemo_Web)

示例项目已包含完整实现（播放器 + AI 面板 + 播单换集），推荐先运行看效果，再按需替换为自己的实现。

```bash
npm install
npm run dev
```

页面启动后：视频自动加载，进度条显示章节分段，右侧展示课程列表与视频章节；点击章节跳转到对应片段，点击课程列表中的其他单集切换视频。

### 配置 App Server 与测试视频

示例的初始视频与播单来自 `.env.local`（复制 `.env.example` 得到）：

```bash
# 复制 .env.example 为 .env.local
# App Server 地址，AI 分析 / 播单 / 播放凭证三个端点都从这里取（必填）
VITE_APP_SERVER=

# 播单 ID，配置后会请求播单 -> 取第一个视频 -> 取该视频的AI分析 -> 播放/展示
VITE_VOD_PLAYLIST_ID=

# （或者）初始视频 ID，如果您尚未接入播单，想快速体验 AI 能力，可以只配置一个视频 ID，此时会跳过播单请求
VITE_VOD_VID=
```

播单和视频两项不能都为空：都没配时页面提示先配置其中一项，不发请求。只配置 `VITE_VOD_VID` 时跳过播单请求，侧栏默认打开「视频章节」页签。

App Server 地址通过 `.env.local` 的 `VITE_APP_SERVER` 配置，代码里不再写死；接入时换成自己的后端即可。

**说明**：建议优先部署自有服务。播放器 License 同样需要替换：`src/ui/App.tsx` 中的 `TEST_LICENSE` 仅供调试，生产环境必须换成您申请的正式证书，且 `domain` 与部署域名一致。

### 验证接入

| 项目 | 值 |
| :--- | :--- |
| **页面** | `npm run dev` 输出为准（默认 `http://localhost:5173`） |
| **播放器容器** | `<div id="player-con">` |
| **AI 内容面板** | AI 解析、课程介绍、课程列表 / 视频章节（`src/ui/components/`） |

验证现象：页面启动后视频自动播放，进度条出现章节分段；点击章节，播放器跳转到对应位置且列表高亮同步；点击课程列表中的其他单集，视频与 AI 内容（章节、摘要）同步更新。

## 架构概览

AI 教育场景由端侧、App Server、ICE / AI 工作流与视频点播 VOD 服务共同组成。

整体链路分两个阶段：

1. **生产阶段**：App Server 触发 AI 分析工作流；ICE 拉取媒体资产并完成章节提取、摘要生成、知识点分析，将结构化结果回写至 VOD。
2. **消费阶段**：Web 页面请求 App Server，获取播放凭证与 AI 分析结果；页面用凭证初始化播放器，将 AI 内容渲染为章节列表、摘要与进度条分段；用户交互（跳转、换集）由页面处理。

AI 分析为异步过程，媒资尚未产出结果时，页面按「无 AI 内容」处理，播放不受影响。

### 全局业务流程

全局业务流程描述 AI 分析结果从生产、存储到端侧消费的完整链路。

VOD 负责媒体资产与 AI 分析结果的统一存储；ICE / AI 工作流负责内容理解与结构化分析；App Server 封装服务端能力，向端侧提供统一接口。

![flow](https://img.alicdn.com/imgextra/i3/O1CN018sOzH6fdwHCCOXHt_!!6000000001261-2-tps-6105-7760.png)

### 客户端分层

示例项目按职责分为四层，依赖方向单向（`ui → episode → {player, data}`）：

| 分层 | 目录 | 职责 |
| :--- | :--- | :--- |
| **UI 层** | `src/ui/` | 页面布局与面板渲染（React 示例），整个目录可删除重写 |
| **换集编排层** | `src/episode/` | 课程单集切换编排；纯逻辑，零 IO 零 DOM，可整体复用 |
| **数据层** | `src/data/` | 取数与归一化：loader（HTTP 请求）+ assembler（响应转内部结构）+ types |
| **播放器控制层** | `src/player/` | 对播放器 SDK 的唯一依赖点；控制与状态查询，逻辑可整体复用 |

![module](https://img.alicdn.com/imgextra/i3/O1CN01rzyjsFS9AQG3swTW_!!6000000000057-0-tps-1914-1588.jpg)

实线是分层依赖规则，虚线是启动时的装配接线（取凭证、创建播放器实例）。

加载流程：页面启动时获取播放凭证与 AI 内容，凭证用于初始化播放器，AI 内容经数据层归一化后渲染到面板；换集时重新走一遍「取凭证 → 重载播放器 → 重取 AI 内容」流程。

## 服务端接口

Web 页面需要三个接口，都来自 App Server。示例项目对三个接口的调用集中在 `src/data/loader.ts`。

### 获取播放凭证

- **请求**：`GET {AppServerBaseURL}/appServer/GetVideoPlayAuth?videoId={vid}`
- **参数**：

| 参数 | 类型 | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `videoId` | String | 是 | 视频点播媒资 ID |

- **响应示例**：

```json
{
  "code": 0,
  "success": true,
  "data": {
    "videoId": "your-video-id",
    "playAuth": "eyJ..."
  }
}
```

- **字段说明**：

| 字段 | 类型 | 说明 |
| :--- | :--- | :--- |
| `code` | Integer | 0 表示成功 |
| `success` | Boolean | 是否成功 |
| `data.playAuth` | String | 播放凭证（JWT）|

### 获取 AI 分析内容

- **请求**：`GET {AppServerBaseURL}/GetMediaAiAnalysisByResultType?MediaId={vid}`
- **参数**：

| 参数 | 类型 | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `MediaId` | String | 是 | 视频点播媒资 ID（与播放凭证的 `videoId` 同值） |
| `ResultType` | String | 否 | `Chapter`（章节）或 `Summary`（摘要）；**不传则返回全部类型** |

- **响应结构**：顶层 `AiAnalysisResult` 数组，元素含 `Title` / `ResultType` / `Extra`，按 `ResultType` 二选一携带内容。

> **注意大小写**：容器键是 camelCase（`chapterContentItems` / `summaryContent`），容器内部字段才是 PascalCase（`ChapterId` / `StartTime` 等）。

**章节（`ResultType = "Chapter"`）**

```json
{
  "AiAnalysisResult": [
    {
      "Title": "视频章节",
      "ResultType": "Chapter",
      "Extra": "",
      "chapterContentItems": [
        {
          "ChapterId": 1,
          "ChapterTitle": "第一章：引言",
          "StartTime": 0,
          "EndTime": 120000,
          "Summary": "本章介绍了背景知识...",
          "ThumbnailUrl": "https://xxx.jpg",
          "KnowledgePoints": [
            { "PointId": 1, "Point": "核心概念", "Description": "详细描述" }
          ]
        }
      ]
    }
  ]
}
```

**摘要（`ResultType = "Summary"`）**

```json
{
  "AiAnalysisResult": [
    {
      "Title": "视频摘要",
      "ResultType": "Summary",
      "Extra": "",
      "summaryContent": {
        "ParagraphSummary": "本视频主要介绍了...",
        "ConversationalSummary": [
          { "SpeakerId": "1", "SpeakerName": "主持人", "Summary": "开场介绍了本次节目的主题..." }
        ],
        "MindMapSummary": [
          { "Title": "核心主题", "Topic": ["子主题 1", "子主题 2"] }
        ],
        "MarkdownContent": "# 视频摘要\n\n本视频主要介绍了..."
      }
    }
  ]
}
```

- **字段说明**：

| 字段 | 类型 | 说明 |
| :--- | :--- | :--- |
| `ResultType` | String | `Chapter` 或 `Summary` |
| `chapterContentItems[].ChapterId` | Integer | 章节序号 |
| `chapterContentItems[].ChapterTitle` | String | 章节标题 |
| `chapterContentItems[].StartTime` / `EndTime` | Long | 起止时间，**单位毫秒** |
| `chapterContentItems[].Summary` | String | 章节小结 |
| `chapterContentItems[].ThumbnailUrl` | String | 章节缩略图，带签名的临时 OSS URL |
| `chapterContentItems[].KnowledgePoints[]` | Array | 知识点：`PointId` / `Point` / `Description` |
| `summaryContent.ParagraphSummary` | String | 段落摘要 |
| `summaryContent.ConversationalSummary[]` | Array | 角色对话摘要：`SpeakerId` / `SpeakerName` / `Summary` |
| `summaryContent.MindMapSummary[]` | Array | 思维导图：`Title` / `Topic[]`，与章节无关联字段 |
| `summaryContent.MarkdownContent` | String | Markdown 格式全文摘要，**可能为空串** |

**注意**：章节时间为毫秒，播放器接口（`setChapters`、`seek`、`currentTime`）为秒，对接时必须换算（除以 1000），否则进度条错位。示例项目的换算只发生在 `src/ui/App.tsx`。

### 获取播单

- **请求**：`POST {AppServerBaseURL}/appServer/getPlaylist`
- **请求体**：

```json
{ "playlistId": "your-playlist-id" }
```

- **参数**：

| 参数 | 类型 | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `playlistId` | String | 是 | 播单 ID |

- **响应结构**：响应**不带统一包装**，顶层直接是播单字段；`playlistVideos` 数组为单集列表。

```json
{
  "playlistId": "your-playlist-id",
  "playlistName": "课程名称",
  "total": 4,
  "playlistVideos": [
    {
      "videoId": "your-video-id",
      "title": "第一课",
      "description": "课程简介",
      "coverUrl": "https://xxx.jpg"
    }
  ]
}
```

- **字段说明**：

| 字段 | 类型 | 说明 |
| :--- | :--- | :--- |
| `playlistId` | String | 播单 ID |
| `playlistName` | String | 播单名称，示例用作页面标题 |
| `total` | Integer | 单集数量 |
| `playlistVideos[].videoId` | String | 单集视频 ID，取 AI 分析与播放凭证都用它（对应 `videoId` / `MediaId`） |
| `playlistVideos[].title` | String | 单集标题 |
| `playlistVideos[].description` | String | 单集简介 |
| `playlistVideos[].coverUrl` | String | 单集封面，带签名的临时 OSS 地址 |
| `playlistVideos[].playAuth` | String | 单集自带的播放凭证，**可能为空串或不存在**，换集时应重新调「获取播放凭证」 |



## 数据模型与映射

### 数据映射

App Server 响应除容器键外均为 PascalCase，经 `src/data/assembler.ts` 归一化为 camelCase 的内部结构（`AiAnalysis` / `AiChapter` / `AiSummary`）：

| 服务端字段 | 归一化字段 | 说明 |
| :--- | :--- | :--- |
| `chapterContentItems[]` | `chapters` | 按 `StartTime` 升序排列 |
| `ChapterId` / `ChapterTitle` | `chapterId` / `chapterTitle` | |
| `StartTime` / `EndTime` | `startMs` / `endMs` | **单位仍是毫秒**，单位进字段名 |
| `Summary` | `summary` | 章节小结 |
| `KnowledgePoints[]` | `knowledgePoints` | `pointId` / `point` / `description` |
| `ThumbnailUrl` | `thumbnailUrl` | 带签名临时 URL |
| `summaryContent` | `summary` | `paragraphSummary` / `conversationalSummary[]` / `mindMapSummary[]` / `markdownContent` |
| `playlistName` / `playlistVideos[].videoId` 等 | `Playlist` / `PlaylistItem` | `name` / `items[]`：`entityMediaId` / `title` / `description` / `coverUrl` |

### 单位约定

AI 侧时间为毫秒，播放器侧时间为秒。为避免混淆，两侧字段名均带单位后缀：

| 侧 | 字段 | 单位 |
| :--- | :--- | :--- |
| AI 数据 | `startMs` / `endMs` | 毫秒 |
| 播放器状态 | `currentTimeSec` / `durationSec` | 秒 |
| 播放器章节标记 | `setChapters` 入参 `startSec` | 秒 |

## 集成到已有页面

示例项目是一个完整页面，您可以按以下步骤将其中的数据层与播放器控制层接入已有项目。

### 1. 引入播放器 SDK

```shell
npm install aliyun-aliplayer --save
```

```javascript
import Aliplayer from 'aliyun-aliplayer';
import 'aliyun-aliplayer/build/aliplayer-v2-min.css';
```

```javascript
const player = new Aliplayer({
  id: 'player-con',        // 播放器容器 id
  vid: '<your video ID>',
  playauth: '<your PlayAuth>',
  license: { key: '<your license key>', domain: '<your domain>' },
  autoSize: true,
});
```

**注意**：

- 播放器版本必须 **2.41.0 及以上**，章节功能依赖该版本的 `setChapters`；示例项目在 `package.json` 中精确 pin 2.41.0，该版本默认使用新版 UI，无需再传 `uiVersion`。版本要求参见 [SDK 下载](https://help.aliyun.com/zh/vod/developer-reference/sdk-download) 文档。
- npm 包的默认导出即 `Aliplayer` 构造器，直接 `import` 使用；npm 与 script 两种接入方式的差异参见《[快速接入 Web 播放器](https://help.aliyun.com/zh/vod/developer-reference/integration)》。

### 2. 接入数据层与换集编排

数据层（`src/data/`）与换集编排层（`src/episode/`）不依赖前端框架，可整体拷贝使用，只需替换 `src/data/loader.ts` 中的 App Server 地址与接口路径。

```javascript
import { buildDefaultLoader } from './data/loader';
import { buildDefaultAdapter } from './player/aliplayer-adapter';
import { EpisodeManager } from './episode/episode-controller';

const loader = buildDefaultLoader('<AppServerBaseURL>');

// 启动准备：拉播单（第一集即初始视频）→ 取播放凭证 → 创建播放器
// loadPlaylist 返回 { name, items }：name 是播单名，可直接用作页面标题
const { items } = await loader.loadPlaylist('<playlistId>');
const vid = items[0].entityMediaId;
const playAuth = await loader.loadPlayAuth(vid);

const adapter = buildDefaultAdapter({ containerId: 'player-con', vid, playAuth, license: { key: '<key>', domain: '<domain>' } });
const manager = new EpisodeManager(adapter, loader);

// 订阅播放器状态与换集状态（返回退订函数，在组件卸载时调用）
adapter.subscribe(onPlayerState);
manager.subscribe(onEpisodeState);

// 首集 AI 内容
await manager.loadInitial(vid);

// 章节标记到进度条（毫秒 → 秒）
adapter.setChapters(analysis.chapters.map((c) => ({ startSec: Math.floor(c.startMs / 1000), title: c.chapterTitle, thumbnailUrl: c.thumbnailUrl })));

// 点击章节跳转
adapter.seek(chapter.startSec);

// 切换单集
await manager.switchEpisode(nextVideoId);
```

**注意**：

- 先取得播放凭证再创建播放器，播放器构造时即需要凭证。
- 播放器实例、订阅的生命周期与所属组件一致；重复挂载（如开发模式的重复渲染）下订阅退订必须正确交接，避免重复监听。
- 换集为全量重载，没有「加载完成」事件；示例在播放器适配器内将 `ready` / `error` 合成为 Promise 并带 30 秒超时。
- 换集瞬间，旧视频在途的 AI 请求必须被丢弃（示例在 `EpisodeManager` 内按待换目标核对，迟到结果不写入状态）。
- 播放器创建时按容器实际高度初始化，避免首帧前控制栏停在错误位置；后续尺寸变化交给 SDK 的 `autoSize`。

### 3. 重写 UI

UI 层（`src/ui/`）为 React 示例，可整体删除，按站点风格自行实现。渲染所需数据全部来自 `EpisodeManager` 与播放器适配器发布的状态：

| 区域 | 数据来源 |
| :--- | :--- |
| 页面标题 | `loader.loadPlaylist()` 返回的 `name` |
| 课程列表 | `playlist.items`；当前单集与「切换中」来自 `EpisodeManager` 的 `mediaId` / `pendingMediaId` |
| 视频章节 | `analysis.chapters`（`chapterTitle` / `startMs` / `knowledgePoints`），当前章节由 `currentTimeSec` 与章节起点比对得出 |
| AI 解析 | `analysis.summary.mindMapSummary`（`title` / `topic[]`） |
| 课程介绍 | `analysis.summary.paragraphSummary` / `markdownContent` |
| 进度条章节分段 | 播放器 SDK `setChapters`，入参时间为秒 |

## 代码示例

页面里每个模块的「代码」按钮会打开该模块的最小集成示例，内容来自仓库根目录的 `examples/`：

| 入口 | 示例文件 | 说明 |
| :--- | :--- | :--- |
| 播放器右上角 | `examples/player.tsx` | 播放器初始化、章节标记、换集重载 |
| AI 解析 | `examples/ai-analysis.tsx` | 取 AI 分析、渲染知识卡片 |
| 课程介绍 | `examples/course-intro.tsx` | 段落摘要与 Markdown 详细介绍 |
| 侧栏·课程列表 | `examples/playlist.tsx` | 播单请求、列表渲染、换集取凭证 |
| 侧栏·视频章节 | `examples/chapters.tsx` | 章节归一化、`setChapters`、按进度算高亮 |

这些文件不参与编译，通过 `?raw` 在构建期读成字符串，由 `src/ui/code-samples.ts` 注册、`CodeDialog` 展示（Prism 语法高亮，支持复制）。它们只调用各层的公开导出，可直接拷贝到自己的项目里改造；公开 API 变更时需同步这几个文件。

## 集成 FAQ

| 问题 | 解决方案 |
| :--- | :--- |
| 播放凭证获取失败 | 检查 App Server 地址、网络连通性与 `videoId` 有效性；凭证有效期 1 小时，长时间停留后需重新获取 |
| AI 内容为空 | 确认视频已完成 AI 分析；无结果时页面按「无 AI 内容」处理，播放不受影响 |
| 「查看详细介绍」入口不显示 | 详细介绍来自 `MarkdownContent`，该字段可能为空串；示例在为空时不显示入口 |
| 章节跳转位置不对 | 检查毫秒与秒的换算：AI 数据为毫秒，播放器接口为秒 |
| 章节缩略图裂图 | `ThumbnailUrl` 为带签名的临时 URL（1 小时过期），长时间停留后需重新获取 AI 内容 |
| 播放器报错「未配置License」/ 播放失败 | 播放器强制要求 License，确认已传入且 `domain` 与部署域名一致 |
| 播放器无章节按钮 / 章节不显示 | Web 播放器无内置章节入口，章节 UI 由页面实现，需将 AI 章节转换为 `setChapters` 入参（秒） |
| 换集后 AI 内容仍是旧视频的 | 换集流程需在播放器重载成功后清空旧数据并重新请求；直接调 `replayByVidAndPlayAuth` 不会更新 AI 面板 |
| App Server 请求被浏览器跨域拦截 | 确认 App Server 返回 `Access-Control-Allow-Origin`；注意带凭据的请求不能使用通配符 |
| SDK 版本兼容性 | 播放器版本必须 **2.41.0 及以上**（章节功能依赖 `setChapters`）；示例项目的 npm 依赖已精确 pin 版本（`package.json`），升级需同步更新依赖版本与 UI 样式引入 |

## 仓库结构

| 路径 | 职责 |
| :--- | :--- |
| `src/data/loader.ts` | 三个接口的请求实现，接入时替换 App Server 地址与接口路径 |
| `src/data/assembler.ts` | 响应归一化（PascalCase → camelCase、类型保护） |
| `src/player/aliplayer-adapter.ts` | 播放器创建、章节标记、换集重载 |
| `src/episode/episode-controller.ts` | 换集编排与竞态丢弃 |
| `src/ui/App.tsx` | 启动准备、装配与毫秒/秒换算 |
| `src/ui/components/` | 顶栏、播放器容器、AI 解析、课程介绍、侧栏、弹窗 |
| `src/ui/code-samples.ts` / `highlight.ts` | 代码示例注册与语法高亮 |
| `examples/` | 各模块最小集成示例（「代码」弹窗内容） |
| `package.json` | 播放器 SDK 依赖（npm 精确 pin 版本） |

## 相关文档

**服务端**：
- [AI 教育服务端开发 - 快速开始](https://help.aliyun.com/zh/vod/use-cases/ai-education-quick-start)
- [AI 教育服务端开发 - API 参考](https://help.aliyun.com/zh/vod/use-cases/ai-education-api-reference)
- [VodAppServer 开源实现](https://github.com/MediaBox-Demos/VodAppServer)

**客户端**：
- [AI 教育客户端开发 - 综述](https://help.aliyun.com/zh/vod/use-cases/ai-education-client)
- [AI 教育客户端开发 - Android 集成](https://help.aliyun.com/zh/vod/use-cases/ai-education-solution-android)
- [AI 教育客户端开发 - iOS 集成](https://help.aliyun.com/zh/vod/use-cases/ai-education-solution-ios)

**播放器**：
- [快速接入 Web 播放器](https://help.aliyun.com/zh/vod/developer-reference/integration)
- [下载播放器 SDK](https://help.aliyun.com/zh/vod/developer-reference/sdk-download)
- [License 授权与管理](https://help.aliyun.com/zh/vod/developer-reference/license-authorization-and-management)
- [Aliplayer API 说明](https://help.aliyun.com/zh/vod/developer-reference/api-operations)
