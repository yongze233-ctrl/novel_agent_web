# AI 小说协同创作平台

一个基于 Vue 3 的 AI 小说协同创作前端原型。项目聚焦“可观测的 AI 写作过程”，通过创作大厅、灵感孵化器和写作观测站展示小说作品管理、创作参数配置、Agent 日志、正文流式输出、章节进度和资源消耗等核心体验。

## 功能概览

- 创作大厅：展示作品列表、作品状态、累计字数、创作进度，并提供继续写作和进入观测入口。
- 灵感孵化器：通过分步表单配置书名、类型、受众、世界观、角色、梗概和 Agent 创作策略。
- 写作观测站：模拟实时 Agent 写作过程，展示思考日志、正文预览、章节结构、进度指标和连接状态。
- 状态管理：使用 Pinia 维护作品数据、当前作品、日志流、模拟生成进度和运行指标。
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

当前项目是前端交互原型，Agent 写作、日志、连接状态和资源消耗均由 `src/stores/studio.js` 中的本地模拟数据驱动。后续接入真实后端时，可将该 store 中的定时模拟逻辑替换为 WebSocket 或 SSE 事件流。

## 后续扩展方向

- 接入真实 AI Agent 后端，支持日志和正文内容流式推送。
- 增加作品持久化能力，例如本地存储、数据库或后端 API。
- 为日志区引入虚拟滚动或终端渲染组件，提升大量日志下的性能。
- 增加人工干预、版本回溯、多模型对比和创作模板等能力。
