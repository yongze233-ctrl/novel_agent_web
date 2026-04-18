# 前端开发清单（v1）

本文档是给前端同学直接对接后端用的，不是给后端自己看的设计稿。  
目标只有一个：

`前端拿着这份文档，就能知道每个页面要调用什么接口、展示什么状态、怎么处理 loading / error / 空态。`

当前后端服务根地址默认是：

- 本地开发：`http://localhost:8000`
- Swagger 文档：`http://localhost:8000/docs`

统一 API 前缀：

- `/api/v1`

---

## 1. 当前产品范围

这一版后端已经支持 3 条主链：

1. 小说创建
2. 风格 Skill 选择与绑定
3. 小说写作运行与状态查看

当前不在前端必须处理范围内的：

- 登录 / 注册 / 用户权限
- 数据库细节
- Docker / 部署细节
- Nginx / HTTPS

也就是说，前端现在可以先按“单用户可用后台”来开发。

---

## 2. 前端必须完成的页面

建议最少完成这 6 个页面。

| 页面 | 目的 | 是否必须 |
|---|---|---|
| 首页 | 展示当前项目总览和快速入口 | 必须 |
| 小说创建页 | 创建新小说项目、生成大纲、保存并初始化 | 必须 |
| 运行状态页 | 看当前写到哪、当前卡在哪、能开始/暂停/继续 | 必须 |
| 章节列表页 | 看已有章节列表、分数、decision | 必须 |
| 章节详情页 | 看某章正文、对应章评 | 必须 |
| Style Skill 页 | 看可选 Skill 列表与详情 | 必须 |

可以后补的页面：

- Jobs 页面（异步任务监控）
- 被拒稿草稿页
- 事件流全量页

---

## 3. 后端统一错误格式

前端所有接口都应该按这个错误结构处理，不要只写 `alert(error)`。

```json
{
  "error": {
    "code": "HTTP_ERROR",
    "message": "Request failed.",
    "details": null
  }
}
```

字段说明：

- `code`：机器可读错误码
- `message`：给用户看的错误信息
- `details`：可选，调试时使用

前端建议：

- 页面级错误：展示在页面顶部或主卡片区域
- 按钮级错误：展示 toast 或按钮下方错误文案
- 不要直接把 `details` 原样展示给普通用户

---

## 4. 通用状态定义

这几个状态在多个页面里都会出现，前端需要统一视觉语言。

### 4.1 项目状态 `project.status`

常见值：

- `ready`
- `running`
- `paused`
- `awaiting_human`
- `error`
- `unknown`

建议文案映射：

| 状态值 | 前端文案 |
|---|---|
| `ready` | 待运行 |
| `running` | 运行中 |
| `paused` | 已暂停 |
| `awaiting_human` | 等待人工确认 |
| `error` | 运行异常 |
| `unknown` | 未知状态 |

### 4.2 当前章节状态 `active_chunk.chapters[].status`

常见值：

- `planned`
- `writing`
- `written`
- `reviewing`
- `reviewed`
- `rejected`
- `committed`

建议文案映射：

| 状态值 | 前端文案 |
|---|---|
| `planned` | 已规划 |
| `writing` | 写作中 |
| `written` | 已写出 |
| `reviewing` | 审核中 |
| `reviewed` | 审核通过 |
| `rejected` | 被打回 |
| `committed` | 已提交入库 |

### 4.3 章节 decision

常见值：

- `pass`
- `pass_with_notes`
- `revise_same_chapter`
- `replan_next_window`
- `human_review_required`

建议颜色：

- `pass`：绿色
- `pass_with_notes`：琥珀色
- `revise_same_chapter`：红色
- `replan_next_window`：橙色
- `human_review_required`：紫红或高亮警告色

---

## 5. 页面开发清单

---

## 5.1 首页

### 页面目标

首页不是文档页，而是产品入口页。  
应该让用户一眼看到：

- 当前有没有项目
- 当前项目跑到哪一章
- 当前运行状态
- 当前风格 Skill
- 最近一次评分

### 必须展示的信息

- 当前项目名称
- 项目目录
- 当前状态
- 当前卷
- 下一章
- 当前绑定的 Skill
- 最近章节评分
- 最近 5 条事件

### 需要调用的接口

#### 1. 获取首页总览

`GET /api/v1/dashboard/home`

返回示例：

```json
{
  "summary": {
    "stableChapterCount": 24,
    "nextChapterNumber": 25,
    "currentVolume": "vol-01",
    "status": "ready",
    "queuePending": 1,
    "latestScore": 78
  }
}
```

#### 2. 获取当前项目

`GET /api/v1/projects/current`

返回示例：

```json
{
  "project": {
    "project_id": "ai-xiao-shuo",
    "title": "AI小说",
    "project_root": "F:\\my-vault\\CN\\AI小说",
    "genre": "都市灵异悬疑",
    "style_skill_id": "style-tian-can-tu-dou-wxzw",
    "status": "ready",
    "current_volume": "vol-01",
    "next_chapter_number": 25,
    "target_chapters": 500,
    "target_volumes": 10,
    "writer_prompt_version": 3,
    "last_runner_heartbeat": "2026-04-17T09:00:00+08:00"
  }
}
```

#### 3. 获取当前项目运行状态详情

`GET /api/v1/dashboard/status`

如果前端已有 `project_id`，也可以直接调：

`GET /api/v1/projects/{project_id}/status`

### 刷新策略

- 首页建议每 `10~15 秒` 自动刷新一次
- 手动刷新按钮必须有

### UI 建议

- 顶部主卡显示：书名 / 当前卷 / 下一章 / 状态
- 下方两个小卡：
  - 最近评分
  - 当前 Skill
- 右侧或底部放最近事件流

---

## 5.2 小说创建页

### 页面目标

完成这条闭环：

`填写信息 -> 生成大纲 -> 编辑大纲 -> 创建项目 -> 初始化项目 -> 绑定风格 Skill`

### 页面字段

左侧表单：

- 项目目录 `project_root`
- 书名 `title`
- 题材 `genre`
- 作者风格 Skill `author_style_skill`
- 目标章数 `target_chapters`
- 目标卷数 `target_volumes`
- 介绍文本 `intro`

右侧：

- 可编辑大纲 Markdown 文本框 `outline_markdown`

### 需要调用的接口

#### 1. 获取 Style Skill 下拉

`GET /api/v1/forge/style-skills`

返回示例：

```json
{
  "items": [
    {
      "id": "style-tian-can-tu-dou-wxzw",
      "label": "Skill·天蚕土豆·万相之王",
      "author": "天蚕土豆",
      "status": "needs_review",
      "version": "1.0.0",
      "genre_bias": ["玄幻", "升级流"],
      "description": "天蚕土豆风格单书 Skill",
      "path": "F:\\..."
    }
  ]
}
```

#### 2. 生成大纲草稿

`POST /api/v1/forge/outline-draft`

请求体：

```json
{
  "project_root": "F:\\my-vault\\CN\\新小说A",
  "title": "新小说A",
  "genre": "都市灵异悬疑",
  "author_style_skill": "style-tian-can-tu-dou-wxzw",
  "target_chapters": 500,
  "target_volumes": 10,
  "intro": "这里写主角、故事方向、剧情介绍。"
}
```

返回：

```json
{
  "draft": {
    "title": "新小说A",
    "outline_markdown": "# 新小说A 总纲\n..."
  }
}
```

#### 3. 只保存立项文件

`POST /api/v1/forge/save`

请求体：

```json
{
  "project_root": "F:\\my-vault\\CN\\新小说A",
  "title": "新小说A",
  "genre": "都市灵异悬疑",
  "author_style_skill": "style-tian-can-tu-dou-wxzw",
  "target_chapters": 500,
  "target_volumes": 10,
  "intro": "这里写介绍",
  "outline_markdown": "# 新小说A 总纲\n..."
}
```

#### 4. 一步创建项目（推荐前端主用）

`POST /api/v1/projects/create`

请求体与上面几乎一致，只是多一个：

- `chunk_size`

示例：

```json
{
  "project_root": "F:\\my-vault\\CN\\新小说A",
  "title": "新小说A",
  "genre": "都市灵异悬疑",
  "author_style_skill": "style-tian-can-tu-dou-wxzw",
  "target_chapters": 500,
  "target_volumes": 10,
  "intro": "这里写介绍",
  "outline_markdown": "# 新小说A 总纲\n...",
  "chunk_size": 1
}
```

返回：

```json
{
  "saved": {
    "saved": true,
    "projectRoot": "F:\\my-vault\\CN\\新小说A",
    "overview": "F:\\...\\00_立项总览.md",
    "outline": "F:\\...\\forge\\outline.md",
    "styleBinding": "F:\\...\\forge\\style_binding.yaml",
    "projectId": "xin-xiao-shuo-a"
  },
  "initialized": {
    "ok": true,
    "status": "ready",
    "message": "..."
  },
  "styleBinding": {
    "bound": true,
    "projectId": "xin-xiao-shuo-a",
    "skillId": "style-tian-can-tu-dou-wxzw",
    "styleBindingPath": "F:\\...\\forge\\style_binding.yaml",
    "updatedPrompts": [
      "F:\\...\\prompts\\planner_prompt.md",
      "F:\\...\\prompts\\writer_prompt.md",
      "F:\\...\\prompts\\reviewer_prompt.md"
    ]
  }
}
```

### 前端交互建议

- `产出大纲` 按钮：
  - 点击后请求 `/forge/outline-draft`
  - 返回结果填入右侧大纲编辑器

- `创建小说` 按钮：
  - 直接调 `/projects/create`
  - 成功后跳到运行状态页或章节页

### 表单校验建议

前端至少校验：

- 目录不能为空
- 书名不能为空
- 题材不能为空
- 介绍不能为空
- 大纲不能为空

---

## 5.3 运行状态页

### 页面目标

这是最重要的一页。  
它应该像一个“小说作战监控台”，不是后台表格。

用户在这页应该能知道：

- 系统现在是不是在写
- 当前写到哪一章
- 当前章节处于哪个阶段
- 当前有没有卡审核 / 卡人工确认
- 接下来会发生什么

### 需要调用的接口

#### 1. 获取状态总览

`GET /api/v1/dashboard/status`

或：

`GET /api/v1/projects/{project_id}/status`

返回结构核心字段：

```json
{
  "project": {
    "project_id": "ai-xiao-shuo",
    "title": "AI小说",
    "status": "running",
    "current_volume": "vol-02",
    "next_chapter_number": 101,
    "style_skill_id": "style-tian-can-tu-dou-wxzw"
  },
  "active_chunk": {
    "chunk_id": "chunk-0101",
    "window_id": "window-0101",
    "volume_id": "vol-02",
    "status": "writing",
    "chapter_numbers": [101],
    "chapters": [
      {
        "chapter_number": 101,
        "chapter_id": "ch-0101",
        "status": "writing",
        "rewrite_attempt": 2,
        "rewrite_notes": [
          "paragraph_cohesion",
          "scene_embodiment"
        ]
      }
    ]
  },
  "runtime": {
    "queue_pending": 1,
    "pending_human_commands": 0,
    "prompt_feedback_pending": 2,
    "latest_chunk_pack": "chunk-0100"
  },
  "latest_score": {
    "chapter_id": "ch-0100",
    "chapter_number": 100,
    "score": 78,
    "decision": "pass_with_notes",
    "technical_gate": "pass"
  },
  "recent_timeline": [
    {"chapterNumber": 96, "status": "committed"},
    {"chapterNumber": 97, "status": "committed"},
    {"chapterNumber": 98, "status": "committed"},
    {"chapterNumber": 99, "status": "committed"},
    {"chapterNumber": 100, "status": "committed"},
    {"chapterNumber": 101, "status": "pending"}
  ],
  "recent_events": [
    {
      "ts": "2026-04-17T10:00:00+08:00",
      "type": "wrote_chapter",
      "level": "info",
      "message": "wrote chapter ch-0100 in chunk-0100",
      "chapter_id": "ch-0100",
      "chunk_id": "chunk-0100"
    }
  ]
}
```

#### 2. 获取 Runner 进程状态

`GET /api/v1/projects/{project_id}/runner/state`

用途：

- 判断后台 runner 是否真在跑
- 展示 `pid`、`started_at`、`log_path`、`alive`

### 运行控制接口

#### 1. 开始运行

`POST /api/v1/projects/{project_id}/runner/start`

请求体：

```json
{
  "max_steps": 200000,
  "sleep_seconds": 1
}
```

返回：

```json
{
  "ok": true,
  "status": "running",
  "message": "Runner started",
  "pid": 12345
}
```

#### 2. 暂停运行

`POST /api/v1/projects/{project_id}/runner/stop`

#### 3. 继续运行

`POST /api/v1/projects/{project_id}/runner/resume`

请求体同 `start`

#### 4. 单步推进

`POST /api/v1/projects/{project_id}/runner/tick`

适合调试，不建议给普通用户做成主按钮。

#### 5. 后台单步任务

`POST /api/v1/projects/{project_id}/runner/tick-job`

适合需要异步任务卡片的页面。

### 刷新策略

- 状态页建议每 `3~5 秒` 刷新一次
- 正在运行时：
  - `dashboard/status` 高频轮询
  - `runner/state` 低频轮询（例如 10 秒）
- 已暂停 / 待确认时：
  - 可以降到每 `10~15 秒`

### 页面必须展示的模块

1. 顶部状态条
- 书名
- 当前卷
- 下一章
- 状态
- 当前风格 Skill

2. 当前章节主卡
- 当前章号
- 当前阶段
- 当前重写次数
- 当前 rewrite notes

3. 最近评分卡
- 分数
- decision
- technical_gate

4. 章节推进轨道
- 最近 10 章状态

5. 事件流
- 最近 10~20 条事件

### 按钮禁用规则建议

| 当前状态 | 开始运行 | 暂停运行 | 继续运行 |
|---|---|---|---|
| `ready` | 可点 | 不可点 | 不可点 |
| `running` | 不可点 | 可点 | 不可点 |
| `paused` | 不可点 | 不可点 | 可点 |
| `awaiting_human` | 不可点 | 不可点 | 可点（等后端补人工确认接口后再细化） |

---

## 5.4 章节列表页

### 页面目标

快速浏览当前项目已经提交的章节。

### 需要调用的接口

`GET /api/v1/projects/{project_id}/chapters?offset=0&limit=20`

返回：

```json
{
  "items": [
    {
      "chapterNumber": 1,
      "chapterId": "ch-0001",
      "status": "committed",
      "score": 76,
      "decision": "pass_with_notes"
    }
  ]
}
```

### 页面字段

- 章号
- 状态
- 分数
- decision
- 点击进入详情

### 分页建议

- 先做最简单的 `上一页 / 下一页`
- 后续再做滚动加载

---

## 5.5 章节详情页

### 页面目标

让用户能看：

- 这一章的正文
- 这一章的章评
- 如果被打回，还能看失败稿

### 需要调用的接口

#### 1. 读取章节正文

`GET /api/v1/projects/{project_id}/chapters/{chapter_number}`

返回：

```json
{
  "chapterNumber": 20,
  "chapterId": "ch-0020",
  "status": "committed",
  "title": "第20章",
  "content": "章节正文..."
}
```

#### 2. 读取章节评分

`GET /api/v1/projects/{project_id}/chapters/{chapter_number}/score`

返回：

```json
{
  "chapter_id": "ch-0020",
  "chapter_number": 20,
  "score": 78,
  "decision": "pass_with_notes",
  "technical_gate": "pass",
  "strictness_profile": "balanced_gate_v1",
  "recorded_at": "2026-04-17T12:00:00+08:00",
  "story_rubric": {
    "movement": "good",
    "choice_pressure": "adequate",
    "emotion_delta": "good",
    "curiosity": "good",
    "payoff_density": "adequate",
    "paragraph_cohesion": "adequate",
    "scene_embodiment": "adequate"
  },
  "blocking_issues": [],
  "strict_low_signals": [],
  "reviewer_analysis": {
    "paragraph_cohesion_detail": "....",
    "scene_embodiment_detail": "...."
  }
}
```

#### 3. 读取失败稿（可选）

`GET /api/v1/projects/{project_id}/chapters/{chapter_number}/draft`

这个接口只有在该章有 rejected draft 时才有值。

### 页面布局建议

左侧：
- 正文内容

右侧：
- 分数
- decision
- rubric
- blocking issues
- reviewer analysis

---

## 5.6 Style Skill 页面

### 页面目标

让用户：

- 查看有哪些可用 skill
- 看 skill 详情
- 在小说创建时能选 skill

### 需要调用的接口

#### 1. 列出所有 Skill

`GET /api/v1/skills`

#### 2. 查看单个 Skill 详情

`GET /api/v1/skills/{skill_id}`

返回：

```json
{
  "id": "style-tian-can-tu-dou-wxzw",
  "metadata": {
    "label": "Skill·天蚕土豆·万相之王"
  },
  "styleContract": {
    "structure_rules": {},
    "pacing_rules": {},
    "character_rules": {},
    "language_rules": {},
    "world_rules": {},
    "emotional_rules": {},
    "negative_rules": []
  },
  "validation": {
    "overall_pass": false
  },
  "paths": {
    "root": "F:\\...",
    "skillMd": "F:\\...",
    "writerInjection": "F:\\...",
    "plannerInjection": "F:\\...",
    "reviewerRubric": "F:\\..."
  }
}
```

### 建议展示内容

- Skill 名称
- 作者
- 状态
- 版本
- genre_bias
- 验证结果
- style contract 摘要

---

## 5.7 Jobs 页（建议做）

### 页面目标

看后台异步任务是否完成。

当前最值得展示的 job：

- `runner_tick`
- `skill_pipeline`

### 需要调用的接口

#### 1. 列表

`GET /api/v1/jobs`

#### 2. 详情

`GET /api/v1/jobs/{job_id}`

#### 3. 启动 Skill 蒸馏流程

`POST /api/v1/skill-jobs/pipeline`

请求体：

```json
{
  "author_id": "tian-can-tu-dou",
  "skill_id": "style-tian-can-tu-dou",
  "label": "Skill·天蚕土豆",
  "publish_after_validate": false
}
```

---

## 6. 前端推荐开发顺序

为了不堵死联调，建议严格按这个顺序开发。

### 第一阶段：先跑通基础可视化

1. 首页
2. 运行状态页
3. 章节列表页

这一阶段只依赖：

- `GET /health`
- `GET /api/v1/projects/current`
- `GET /api/v1/dashboard/home`
- `GET /api/v1/dashboard/status`
- `GET /api/v1/projects/{project_id}/chapters`

### 第二阶段：跑通创建小说

1. Skill 下拉
2. 生成大纲
3. 创建项目

依赖：

- `GET /api/v1/forge/style-skills`
- `POST /api/v1/forge/outline-draft`
- `POST /api/v1/projects/create`

### 第三阶段：跑通写作控制

1. 启动
2. 暂停
3. 继续
4. 单步

依赖：

- `POST /api/v1/projects/{project_id}/runner/start`
- `POST /api/v1/projects/{project_id}/runner/stop`
- `POST /api/v1/projects/{project_id}/runner/resume`
- `POST /api/v1/projects/{project_id}/runner/tick`

### 第四阶段：补章节详情和评分页

1. 正文
2. 章评
3. 被打回草稿（可选）

依赖：

- `GET /api/v1/projects/{project_id}/chapters/{chapter_number}`
- `GET /api/v1/projects/{project_id}/chapters/{chapter_number}/score`
- `GET /api/v1/projects/{project_id}/chapters/{chapter_number}/draft`

### 第五阶段：补 jobs 页

1. Skill pipeline 提交
2. job 轮询

依赖：

- `POST /api/v1/skill-jobs/pipeline`
- `GET /api/v1/jobs`
- `GET /api/v1/jobs/{job_id}`

---

## 7. 前端状态处理建议

### 7.1 Loading

每个主页面必须有 loading skeleton，不要只写一行 “加载中”。

### 7.2 Empty

这些空态一定会出现：

- 没有项目
- 没有章节
- 没有评分
- 没有 Skill
- 没有事件

要分别处理，不要全部显示成接口错误。

### 7.3 Error

页面错误优先展示：

- `error.message`

调试模式下再展开：

- `error.code`
- `error.details`

### 7.4 轮询冲突

如果用户切到别的页面或组件卸载，记得清理轮询定时器。

---

## 8. 当前已知限制

前端同学开发时需要知道这些边界，避免误判是前端问题。

1. 现在还没有登录权限系统
- 所有接口默认无鉴权

2. 异步任务系统现在是文件型实现
- 可联调
- 但不是最终生产级队列

3. 现在没有 WebSocket / SSE
- 实时更新请先用轮询

4. 现在风格 Skill 蒸馏 API 只有 pipeline job
- 没有细粒度逐阶段 HTTP 控制

5. `awaiting_human` 还没有完整的前端审批 API
- 当前状态页先只展示“等待人工确认”

---

## 9. 前端开发时最容易踩坑的地方

1. 不要把 `project_id` 当成路径
- 它是项目标识，不是目录路径

2. 不要假设所有章节都有 score
- 新写出来但没 review 的章节可能没有评分

3. 不要假设 `latest_score` 一定存在

4. 不要假设 `active_chunk.chapters` 一定有数据
- 空闲状态会没有当前活跃章节

5. 不要只根据 `project.status` 判断按钮状态
- 最好同时结合 `runner/state`

6. Skill 列表为空时，不代表接口坏了
- 可能只是 registry 里还没有 ready skill

---

## 10. 建议给前端同学的最小联调顺序

如果只想最快开工，按这个顺序：

1. 打开 `/docs` 看接口
2. 接 `GET /health`
3. 接 `GET /api/v1/projects/current`
4. 接 `GET /api/v1/dashboard/status`
5. 接 `GET /api/v1/projects/{project_id}/chapters`
6. 接 `GET /api/v1/forge/style-skills`
7. 接 `POST /api/v1/forge/outline-draft`
8. 接 `POST /api/v1/projects/create`
9. 接 `POST /api/v1/projects/{project_id}/runner/start`
10. 接章节详情和评分页

---

## 11. 推荐前端组件拆分

建议前端组件层级这样拆：

- `ProjectSummaryCard`
- `RunnerControlPanel`
- `ChapterTimeline`
- `RecentEventsFeed`
- `LatestScoreCard`
- `OutlineEditor`
- `StyleSkillSelect`
- `ChapterTable`
- `ChapterScorePanel`
- `JobStatusList`

这样后面做炫酷动效和复用都更方便。

---

## 12. 结论

对前端来说，这一版可以先把产品主链做出来：

`创建小说 -> 绑定 Skill -> 启动写作 -> 看运行状态 -> 看章节 -> 看章评`

如果前端先把这条链打通，后面数据库、权限、SSE、部署这些都可以平滑往上补。

