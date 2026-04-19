# AI 小说协同创作平台

一个基于 Vue 3 的 AI 小说协同创作前端。项目聚焦“可观测的 AI 写作过程”，通过创作大厅、灵感孵化器和写作观测站展示小说作品管理、创作参数配置、Agent 事件流、章节进度、评分结果和 Runner 控制状态。

## 功能概览

- 创作大厅：通过 `GET /api/v1/projects/current` 和 `GET /api/v1/dashboard/home` 展示当前项目、章节进度和 Runner 心跳。
- 灵感孵化器：通过 Forge API 获取风格 Skill、生成大纲草案、保存立项信息并初始化工作流。
- 写作观测站：轮询 `GET /api/v1/dashboard/status`，展示事件流、章节结构、最新评分、运行队列和章节正文。
- Runner 控制：调用 start、stop 和 cleanup API 启动、停止或清理当前失败现场。
- 状态管理：使用 Pinia 维护后端项目数据、运行快照、事件流、章节预览和接口错误状态。
- 响应式界面：使用 Tailwind CSS 构建深色模式 UI，适配桌面端和移动端基础布局。

## 技术栈

- Vue 3
- Vite
- Vue Router
- Pinia
- Tailwind CSS
- PostCSS / Autoprefixer

## 快速开始

确保本地已安装 Node.js 和 npm。

```bash
npm install
npm run dev
```

开发服务默认由 Vite 启动，终端会输出本地访问地址，通常为：

```text
http://localhost:5173/
```

## 后端对接

前端默认请求同源接口：

```text
/api/v1
```

如果你希望在启动时预设接口地址，可以复制 `.env.example` 为 `.env.local`，再按需填写：

```bash
# VITE_API_BASE_URL=http://127.0.0.1:8000/api/v1
# VITE_API_PROXY_TARGET=http://127.0.0.1:8000
```

这些变量现在默认不会预填。你也可以直接在页面右下角打开“API 设置”，运行时修改基地址和单个接口模板。只有显式填写 `VITE_API_PROXY_TARGET` 时，Vite 才会启用 `/api` 代理。接口契约见 `frontend-api-v1.md`。

## 可用脚本

```bash
npm run dev
```

启动开发服务器，支持热更新。

```bash
npm run build
```

构建生产版本，输出到 `dist/`。

```bash
npm run preview
```

本地预览生产构建结果。

## 页面路由

| 路由 | 页面 | 说明 |
| --- | --- | --- |
| `/` | 创作大厅 | 作品管理、状态概览和快捷入口 |
| `/creation` | 灵感孵化器 | 小说创建与 Agent 参数配置 |
| `/observation` | 写作观测站 | Agent 日志、正文生成和资源指标观测 |

## 目录结构

```text
.
├── index.html
├── package.json
├── vite.config.js
├── tailwind.config.js
├── postcss.config.js
├── 需求文档.md
└── src
    ├── App.vue
    ├── main.js
    ├── router
    │   └── index.js
    ├── services
    │   └── api.js
    ├── stores
    │   └── studio.js
    ├── styles
    │   └── main.css
    ├── views
    │   ├── HomeView.vue
    │   ├── CreationView.vue
    │   └── ObservationView.vue
    └── components
        ├── AppSidebar.vue
        ├── ChapterMap.vue
        ├── LivePreview.vue
        ├── MetricPill.vue
        ├── ProgressBar.vue
        ├── StatusBadge.vue
        ├── TerminalStream.vue
        └── WorkCard.vue
```

## 当前说明

当前前端已经按 `frontend-api-v1.md` 对接 HTTP API。最小联调需要后端至少实现：

- `GET /api/v1/projects/current`
- `GET /api/v1/dashboard/home`
- `GET /api/v1/dashboard/status`
- `GET /api/v1/forge/style-skills`
- `POST /api/v1/forge/outline-draft`
- `POST /api/v1/forge/save`
- `POST /api/v1/projects/init`
- `POST /api/v1/projects/{projectId}/runner/start`
- `POST /api/v1/projects/{projectId}/runner/stop`
- `POST /api/v1/projects/{projectId}/cleanup/reset-to-last-committed`

章节正文预览会优先按运行快照尝试读取当前草稿或最新章节正文；如果后端暂未实现章节正文接口，页面会保留运行状态与事件流展示。

## 后续扩展方向

- 接入真实 AI Agent 后端，支持日志和正文内容流式推送。
- 增加作品持久化能力，例如本地存储、数据库或后端 API。
- 为日志区引入虚拟滚动或终端渲染组件，提升大量日志下的性能。
- 增加人工干预、版本回溯、多模型对比和创作模板等能力。
