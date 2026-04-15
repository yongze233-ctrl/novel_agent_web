# Novel Workbench Frontend API v1

## 1. 文档目标

这份文档给前端开发同学使用。

目标是定义一套 **Web/API 契约**，让前端可以独立开发：

- 首页
- 小说建立页
- 运行状态监控页
- 后续的章节列表、评分页、设置页

## 2. 重要说明

### 2.1 当前真实后端现状

当前系统的真实执行核心是：

- `novel_workflow.py`
- 本地项目目录里的 `runtime / plans / state / memory / output / events`

也就是说，**当前还不是一个现成的 HTTP 服务**。

### 2.2 这份文档的定位

这份文档定义的是：

`前端应该对接的 HTTP API 合同`

后端可以有两种实现方式：

1. 用一个轻量 Web 服务把现有 `novel_workflow.py` 和文件系统包起来
2. 后续重构成正式的服务端应用

前端只需要按这里的接口开发，不需要关心底层是 CLI 还是文件系统。

### 2.3 统一约定

- Base URL: `/api/v1`
- Content-Type: `application/json`
- 时间统一返回 ISO 8601 字符串
- 所有 ID 使用字符串
- 所有路径使用绝对路径字符串

---

## 3. 核心数据模型

## 3.1 ProjectSummary

```json
{
  "projectId": "novel-ai-x",
  "title": "阴阳眼·第七号档案",
  "projectRoot": "F:\\my-vault\\CN\\AI小说",
  "genre": "都市灵异悬疑",
  "status": "ready",
  "currentVolume": "vol-01",
  "nextChapterNumber": 25,
  "targetChapters": 500,
  "targetVolumes": 10,
  "writerPromptVersion": 5,
  "lastRunnerHeartbeat": "2026-04-15T00:00:00+08:00"
}
```

## 3.2 ActiveChunk

```json
{
  "chunkId": "chunk-0026",
  "windowId": "window-0026",
  "volumeId": "vol-01",
  "status": "writing",
  "chapterNumbers": [25],
  "chapters": [
    {
      "chapterNumber": 25,
      "chapterId": "ch-0025",
      "status": "written",
      "rewriteAttempt": 2,
      "rewriteNotes": [
        "decision=revise_same_chapter",
        "paragraph_cohesion",
        "scene_embodiment"
      ]
    }
  ]
}
```

## 3.3 ChapterScore

```json
{
  "chapterId": "ch-0025",
  "chapterNumber": 25,
  "score": 64,
  "decision": "revise_same_chapter",
  "technicalGate": "fail",
  "strictnessProfile": "hard_gate_v1",
  "recordedAt": "2026-04-14T18:26:00.200293+00:00",
  "storyRubric": {
    "canon_consistency": "good",
    "timeline_consistency": "good",
    "character_consistency": "good",
    "cause_effect_consistency": "good",
    "movement": "good",
    "choice_pressure": "good",
    "emotion_delta": "good",
    "curiosity": "good",
    "payoff_density": "good",
    "paragraph_cohesion": "weak",
    "scene_embodiment": "adequate"
  },
  "blockingIssues": [
    "paragraph_cohesion:long_short_paragraph_run=8",
    "paragraph_cohesion:short_paragraph_ratio=0.63"
  ]
}
```

## 3.4 EventFeedItem

```json
{
  "ts": "2026-04-15T00:10:00+08:00",
  "type": "review_rejected",
  "level": "warn",
  "message": "第25章审核未通过，已自动安排重写",
  "chapterId": "ch-0025",
  "chunkId": "chunk-0026"
}
```

## 3.5 ForgeDraft

```json
{
  "title": "新小说A",
  "projectRoot": "F:\\my-vault\\CN\\新小说A",
  "genre": "都市灵异悬疑",
  "authorStyleSkill": "Skill·慢燃关系悬疑",
  "targetChapters": 500,
  "targetVolumes": 10,
  "intro": "一个能看见异常痕迹的人，被卷入一桩不断重演的旧案。",
  "outlineMarkdown": "# 新小说A 总纲\\n..."
}
```

---

## 4. 状态枚举

## 4.1 ProjectStatus

- `ready`
- `running`
- `paused`
- `awaiting_human`
- `done`

## 4.2 ActiveChunkStatus

- `idle`
- `planned`
- `writing`
- `written`
- `reviewing`
- `reviewed`
- `review_blocked`
- `reducing`

## 4.3 ChapterDecision

- `pass`
- `pass_with_notes`
- `revise_same_chapter`
- `replan_next_window`
- `human_review_required`

## 4.4 ReviewLevel

- `good`
- `adequate`
- `weak`

---

## 5. 首页相关 API

## 5.1 获取项目概览

`GET /projects/current`

### 响应

```json
{
  "project": {
    "projectId": "novel-ai-x",
    "title": "阴阳眼·第七号档案",
    "projectRoot": "F:\\my-vault\\CN\\AI小说",
    "genre": "都市灵异悬疑",
    "status": "ready",
    "currentVolume": "vol-01",
    "nextChapterNumber": 25,
    "targetChapters": 500,
    "targetVolumes": 10,
    "writerPromptVersion": 5,
    "lastRunnerHeartbeat": "2026-04-15T00:00:00+08:00"
  }
}
```

## 5.2 获取首页卡片统计

`GET /dashboard/home`

### 响应

```json
{
  "summary": {
    "stableChapterCount": 24,
    "nextChapterNumber": 25,
    "currentVolume": "vol-01",
    "status": "ready",
    "queuePending": 1,
    "promptFeedbackPending": 1
  }
}
```

---

## 6. 小说建立页 API

## 6.1 获取可选风格 Skill 列表

`GET /forge/style-skills`

### 响应

```json
{
  "items": [
    {
      "id": "style-slow-burn-suspense",
      "label": "Skill·慢燃关系悬疑",
      "description": "偏关系递进、慢热悬疑、对话和情绪层次更稳。"
    },
    {
      "id": "style-pressure-horror",
      "label": "Skill·压迫式怪谈",
      "description": "偏压迫感、惊悚、怪谈氛围推进。"
    }
  ]
}
```

## 6.2 产出大纲草案

`POST /forge/outline-draft`

### 请求

```json
{
  "projectRoot": "F:\\my-vault\\CN\\新小说A",
  "title": "新小说A",
  "genre": "都市灵异悬疑",
  "authorStyleSkill": "style-slow-burn-suspense",
  "targetChapters": 500,
  "targetVolumes": 10,
  "intro": "一个能看见异常痕迹的人，被卷入一桩不断重演的旧案。"
}
```

### 响应

```json
{
  "draft": {
    "title": "新小说A",
    "outlineMarkdown": "# 新小说A 总纲\\n\\n## 项目定位\\n..."
  }
}
```

## 6.3 保存大纲与立项信息

`POST /forge/save`

### 请求

```json
{
  "projectRoot": "F:\\my-vault\\CN\\新小说A",
  "title": "新小说A",
  "genre": "都市灵异悬疑",
  "authorStyleSkill": "style-slow-burn-suspense",
  "targetChapters": 500,
  "targetVolumes": 10,
  "intro": "一个能看见异常痕迹的人，被卷入一桩不断重演的旧案。",
  "outlineMarkdown": "# 新小说A 总纲\\n..."
}
```

### 响应

```json
{
  "saved": true,
  "projectRoot": "F:\\my-vault\\CN\\新小说A",
  "files": {
    "overview": "F:\\my-vault\\CN\\新小说A\\00_立项总览.md",
    "outline": "F:\\my-vault\\CN\\新小说A\\forge\\outline.yaml",
    "styleBinding": "F:\\my-vault\\CN\\新小说A\\forge\\style_binding.yaml"
  }
}
```

## 6.4 初始化工作流

`POST /projects/init`

### 请求

```json
{
  "projectRoot": "F:\\my-vault\\CN\\新小说A",
  "title": "新小说A",
  "genre": "都市灵异悬疑",
  "targetChapters": 500,
  "targetVolumes": 10,
  "chunkSize": 1,
  "humanTimeoutHours": 48
}
```

### 响应

```json
{
  "initialized": true,
  "project": {
    "title": "新小说A",
    "status": "ready",
    "nextChapterNumber": 1
  }
}
```

---

## 7. 运行状态页 API

## 7.1 获取监控页快照

`GET /dashboard/status?projectRoot=F:\\my-vault\\CN\\AI小说`

这是运行状态页最核心的接口，推荐前端每 3-5 秒轮询一次。

### 响应

```json
{
  "project": {
    "projectId": "novel-ai-x",
    "title": "阴阳眼·第七号档案",
    "projectRoot": "F:\\my-vault\\CN\\AI小说",
    "status": "ready",
    "currentVolume": "vol-01",
    "nextChapterNumber": 25,
    "targetChapters": 500,
    "targetVolumes": 10,
    "lastRunnerHeartbeat": "2026-04-15T00:00:00+08:00",
    "writerPromptVersion": 5
  },
  "activeChunk": {
    "chunkId": null,
    "windowId": null,
    "status": "idle",
    "chapterNumbers": [],
    "chapters": []
  },
  "runtime": {
    "queuePending": 1,
    "pendingHumanCommands": 0,
    "promptFeedbackPending": 1,
    "latestChunkPack": "memory\\chunk_packs\\chunk-0025.yaml"
  },
  "latestScore": {
    "chapterId": "ch-0024",
    "chapterNumber": 24,
    "score": 82,
    "decision": "pass_with_notes"
  },
  "recentTimeline": [
    { "chapterNumber": 20, "status": "committed" },
    { "chapterNumber": 21, "status": "committed" },
    { "chapterNumber": 22, "status": "committed" },
    { "chapterNumber": 23, "status": "committed" },
    { "chapterNumber": 24, "status": "committed" },
    { "chapterNumber": 25, "status": "pending" }
  ],
  "recentEvents": [
    {
      "ts": "2026-04-15T00:00:00+08:00",
      "type": "cleanup_reset",
      "level": "info",
      "message": "已清理第25章失败稿，准备重新规划。"
    }
  ]
}
```

## 7.2 获取最新章节评分详情

`GET /projects/{projectId}/chapters/{chapterNumber}/score`

### 响应

返回 `ChapterScore`。

## 7.3 获取最近章节列表

`GET /projects/{projectId}/chapters?offset=0&limit=20`

### 响应

```json
{
  "items": [
    {
      "chapterNumber": 24,
      "chapterId": "ch-0024",
      "status": "committed",
      "score": 82,
      "decision": "pass_with_notes"
    },
    {
      "chapterNumber": 25,
      "chapterId": "ch-0025",
      "status": "failed_draft_archived",
      "score": 64,
      "decision": "revise_same_chapter"
    }
  ]
}
```

## 7.4 获取最近事件流

`GET /projects/{projectId}/events?limit=50`

### 响应

```json
{
  "items": [
    {
      "ts": "2026-04-15T00:00:00+08:00",
      "type": "planned_window",
      "level": "info",
      "message": "planned window-0026 for chapters 25-25"
    },
    {
      "ts": "2026-04-15T00:03:00+08:00",
      "type": "review_rejected",
      "level": "warn",
      "message": "第25章审核未通过，已安排重写"
    }
  ]
}
```

---

## 8. 运行控制 API

## 8.1 开始运行

`POST /projects/{projectId}/runner/start`

### 请求

```json
{
  "maxSteps": 200000,
  "sleepSeconds": 1
}
```

### 响应

```json
{
  "started": true,
  "status": "running"
}
```

## 8.2 停止运行

`POST /projects/{projectId}/runner/stop`

### 响应

```json
{
  "stopped": true,
  "status": "paused"
}
```

## 8.3 手动执行一次 tick

`POST /projects/{projectId}/runner/tick`

### 响应

```json
{
  "message": "planned window-0026 for chapters 25-25",
  "status": "ready"
}
```

## 8.4 清理当前失败现场

`POST /projects/{projectId}/cleanup/reset-to-last-committed`

### 用途

- 清掉当前失败稿
- 保留已经正式提交的章节
- 从下一章重新开始

### 响应

```json
{
  "reset": true,
  "stableUpToChapter": 24,
  "nextChapterNumber": 25,
  "archivePath": "F:\\my-vault\\CN\\AI小说\\_workflow_archive\\cleanup-reset-to-24-2026-04-15"
}
```

---

## 9. Prompt / 风格学习 API

## 9.1 获取当前 Writer Prompt 版本状态

`GET /projects/{projectId}/prompt/writer/status`

### 响应

```json
{
  "writerPromptVersion": 5,
  "feedbackPending": 1,
  "latestOptimizationId": "prompt-opt-003"
}
```

## 9.2 获取 Prompt 学习记录

`GET /projects/{projectId}/prompt/writer/optimizations?limit=20`

### 响应

```json
{
  "items": [
    {
      "optimizationId": "prompt-opt-003",
      "createdAt": "2026-04-14T16:46:18+00:00",
      "reason": "from 5 rejected reviews",
      "summary": "收紧段落凝聚度与场景承载要求。"
    }
  ]
}
```

## 9.3 获取风格 Skill 列表

`GET /style-skills`

### 响应

```json
{
  "items": [
    {
      "id": "style-slow-burn-suspense",
      "label": "Skill·慢燃关系悬疑",
      "source": "distilled",
      "status": "ready"
    }
  ]
}
```

## 9.4 绑定项目风格 Skill

`POST /projects/{projectId}/style-skill/bind`

### 请求

```json
{
  "styleSkillId": "style-slow-burn-suspense"
}
```

### 响应

```json
{
  "bound": true,
  "styleSkillId": "style-slow-burn-suspense"
}
```

---

## 10. 章节正文 API

## 10.1 获取章节正文

`GET /projects/{projectId}/chapters/{chapterNumber}`

### 响应

```json
{
  "chapterNumber": 24,
  "chapterId": "ch-0024",
  "status": "committed",
  "title": "第24章",
  "content": "# 第24章\\n\\n正文内容..."
}
```

## 10.2 获取当前失败稿

`GET /projects/{projectId}/chapters/{chapterNumber}/draft`

### 说明

用于前端查看本轮未通过的正文草稿。

### 响应

```json
{
  "chapterNumber": 25,
  "chapterId": "ch-0025",
  "status": "rejected",
  "rewriteAttempt": 2,
  "content": "# 第25章\\n\\n失败稿正文..."
}
```

---

## 11. 错误响应格式

所有错误统一返回：

```json
{
  "error": {
    "code": "PROJECT_NOT_FOUND",
    "message": "Project does not exist.",
    "details": null
  }
}
```

常见错误码：

- `PROJECT_NOT_FOUND`
- `INVALID_REQUEST`
- `RUNNER_ALREADY_RUNNING`
- `RUNNER_NOT_RUNNING`
- `CHAPTER_NOT_FOUND`
- `STYLE_SKILL_NOT_FOUND`
- `FORGE_FAILED`
- `LLM_PROVIDER_ERROR`
- `INTERNAL_ERROR`

---

## 12. 前端最优先使用的接口

如果前端先做最小可用版，建议先接这 8 个：

1. `GET /projects/current`
2. `GET /dashboard/status`
3. `GET /forge/style-skills`
4. `POST /forge/outline-draft`
5. `POST /forge/save`
6. `POST /projects/init`
7. `POST /projects/{projectId}/runner/start`
8. `POST /projects/{projectId}/cleanup/reset-to-last-committed`

---

## 13. 前端页面与接口映射建议

## 首页

建议调用：

- `GET /projects/current`
- `GET /dashboard/home`

## 小说建立页

建议调用：

- `GET /forge/style-skills`
- `POST /forge/outline-draft`
- `POST /forge/save`
- `POST /projects/init`

## 运行状态页

建议调用：

- `GET /dashboard/status`
- `GET /projects/{projectId}/events`
- `GET /projects/{projectId}/chapters/{chapterNumber}/score`
- `POST /projects/{projectId}/runner/start`
- `POST /projects/{projectId}/runner/stop`
- `POST /projects/{projectId}/cleanup/reset-to-last-committed`

---

## 14. 推荐后端实现方式

推荐先做一个轻量 API 包装层：

- Python `FastAPI` 或 `Flask`
- 直接调用现有 `novel_workflow.py` 的函数
- 统一读取项目目录里的 `runtime / plans / state / memory / output / events`

推荐优先产出两个聚合接口：

- `GET /dashboard/status`
- `GET /projects/current`

这样前端可以最快开始联调。

---

## 15. 最后结论

这份文档的核心思想是：

- 前端只面向 HTTP API
- 后端内部继续保留你现有 CLI + 文件系统工作流
- 先用 API 包装层把两者隔开

这样你朋友可以直接按接口开发，不需要理解底层的 `runner-loop / active_chunk / run_queue` 细节。
