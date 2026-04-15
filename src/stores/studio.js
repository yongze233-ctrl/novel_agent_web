import { defineStore } from 'pinia'

const storyScript = [
  '雨夜的星港像一枚浸在墨水里的芯片，所有航道灯都在低频闪烁。林砚站在三号登船桥尽头，看见失踪七年的父亲名字再次出现在返航名单上。',
  'Agent 正在对章节节奏进行校验：第一幕需要保留悬念，但不能过早暴露星环事故的真实原因。因此本段将聚焦于目击细节和角色反应。',
  '她没有立刻呼叫安保，而是调出旧档案。档案里的最后一帧画面显示，父亲曾在星环核心舱留下同一句话：不要相信完整的记忆。',
  '系统提示音忽然中断，候船大厅的广告屏全部切换成白色。一个陌生的坐标在屏幕中央浮现，像是有人从很远的地方递来一张迟到的船票。',
  '这一章的收束点将落在“坐标”上。用户设定中的家族秘密、星环灾变和记忆篡改三条线索已经完成首次交汇，可进入下一章的追踪段落。',
]

const initialLogs = [
  {
    id: 'log-1',
    type: 'Info',
    message: '载入作品设定：科幻悬疑 / 星港 / 记忆篡改',
    time: '21:40:01',
  },
  {
    id: 'log-2',
    type: 'Prompt',
    message: '分析用户输入的世界观约束，并生成第一章推进策略',
    time: '21:40:04',
  },
  {
    id: 'log-3',
    type: 'Reflect',
    message: '检测到悬念释放过快，调整为先展示异常名单，再延后解释事故原因',
    time: '21:40:08',
  },
]

function clock() {
  return new Date().toLocaleTimeString('zh-CN', {
    hour12: false,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  })
}

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max)
}

export const useStudioStore = defineStore('studio', {
  state: () => ({
    activeWorkId: 'work-1',
    connection: 'connected',
    isRunning: false,
    intervalId: null,
    paragraphIndex: 0,
    charIndex: 0,
    draftText: '',
    metrics: {
      focus: 82,
      load: 46,
      tokens: 128640,
      calls: 61,
      elapsed: 1320,
      eta: 780,
    },
    logs: [...initialLogs],
    works: [
      {
        id: 'work-1',
        title: '星环余烬',
        genre: '科幻悬疑',
        audience: '硬核科幻读者',
        status: '创作中',
        words: 42800,
        updatedAt: '2026-04-15 21:40',
        progress: 64,
        accent: '#58a6ff',
        cover: 'linear-gradient(135deg, #172033 0%, #58a6ff 48%, #49dcb1 100%)',
        summary: '记忆被篡改的星港调查员，追查七年前星环事故的真相。',
        chapters: [
          { title: '失踪名单', status: 'done' },
          { title: '白色坐标', status: 'active' },
          { title: '核心舱回声', status: 'idle' },
          { title: '完整记忆', status: 'idle' },
        ],
      },
      {
        id: 'work-2',
        title: '雾城誓约',
        genre: '都市奇幻',
        audience: '轻悬疑用户',
        status: '排队中',
        words: 17620,
        updatedAt: '2026-04-14 18:12',
        progress: 31,
        accent: '#f778ba',
        cover: 'linear-gradient(135deg, #241720 0%, #f778ba 52%, #ffd166 100%)',
        summary: '旧城钟楼每晚倒退一分钟，契约师必须在第十三次钟响前破局。',
        chapters: [
          { title: '倒退的钟', status: 'done' },
          { title: '雾巷契约', status: 'idle' },
          { title: '第十三声', status: 'idle' },
        ],
      },
      {
        id: 'work-3',
        title: '长夏以北',
        genre: '青春成长',
        audience: '情感向读者',
        status: '已暂停',
        words: 9320,
        updatedAt: '2026-04-12 09:25',
        progress: 18,
        accent: '#ffb86b',
        cover: 'linear-gradient(135deg, #231a11 0%, #ffb86b 50%, #49dcb1 100%)',
        summary: '小镇少年在一场漫长夏天里，重新理解离别、家庭与选择。',
        chapters: [
          { title: '北风之前', status: 'done' },
          { title: '空教室', status: 'idle' },
          { title: '未寄出的信', status: 'idle' },
        ],
      },
    ],
  }),
  getters: {
    activeWork(state) {
      return state.works.find((work) => work.id === state.activeWorkId) ?? state.works[0]
    },
    elapsedLabel(state) {
      return formatDuration(state.metrics.elapsed)
    },
    etaLabel(state) {
      return formatDuration(state.metrics.eta)
    },
  },
  actions: {
    selectWork(id) {
      this.activeWorkId = id
      this.resetStream()
      this.addLog('Info', `切换观测对象：${this.activeWork.title}`)
    },
    createNovel(payload) {
      const id = `work-${Date.now()}`
      this.works.unshift({
        id,
        title: payload.title || '未命名作品',
        genre: payload.genre || '未分类',
        audience: payload.audience || '泛读者',
        status: '排队中',
        words: 0,
        updatedAt: clock().slice(0, 5),
        progress: 0,
        accent: '#49dcb1',
        cover: 'linear-gradient(135deg, #13231e 0%, #49dcb1 45%, #58a6ff 100%)',
        summary: payload.summary || '等待 Agent 解析设定并生成首章内容。',
        chapters: [
          { title: '开篇', status: 'active' },
          { title: '冲突', status: 'idle' },
          { title: '转折', status: 'idle' },
        ],
        config: payload,
      })
      this.activeWorkId = id
      this.resetStream()
      this.addLog('Info', '新作品已创建，等待 Agent 启动创作队列')
    },
    startAgent() {
      if (this.isRunning) return

      this.connection = 'connected'
      this.isRunning = true
      this.activeWork.status = '创作中'
      this.addLog('Info', 'Agent 已连接，开始接收实时事件流')

      this.intervalId = window.setInterval(() => {
        this.advanceStream()
      }, 520)
    },
    pauseAgent() {
      if (this.intervalId) {
        window.clearInterval(this.intervalId)
      }
      this.intervalId = null
      this.isRunning = false
      this.activeWork.status = '已暂停'
      this.addLog('Info', '用户暂停生成，当前上下文已保留')
    },
    disconnectAgent() {
      this.pauseAgent()
      this.connection = 'disconnected'
      this.addLog('Warn', '实时连接中断，等待用户重新连接或断点续传')
    },
    reconnectAgent() {
      this.connection = 'connected'
      this.addLog('Info', '连接已恢复，从最近的文本片段继续生成')
      this.startAgent()
    },
    advanceStream() {
      const work = this.activeWork
      const current = storyScript[this.paragraphIndex]

      this.metrics.elapsed += 2
      this.metrics.eta = clamp(this.metrics.eta - 2, 60, 1800)
      this.metrics.focus = clamp(this.metrics.focus + (Math.random() > 0.5 ? 1 : -1), 68, 96)
      this.metrics.load = clamp(this.metrics.load + Math.round(Math.random() * 8 - 3), 34, 88)

      if (!current) {
        this.finishChapter()
        return
      }

      const step = Math.ceil(Math.random() * 4) + 2
      const next = current.slice(this.charIndex, this.charIndex + step)
      this.charIndex += next.length
      this.draftText += next
      this.metrics.tokens += next.length * 3
      work.words += next.length
      work.progress = clamp(work.progress + 0.16, 0, 96)
      work.updatedAt = `今天 ${clock().slice(0, 5)}`

      if (Math.random() > 0.82) {
        this.metrics.calls += 1
      }

      if (this.charIndex >= current.length) {
        this.draftText += '\n\n'
        this.paragraphIndex += 1
        this.charIndex = 0
        this.addLog(this.paragraphIndex % 2 === 0 ? 'Reflect' : 'Prompt', nextLogMessage(this.paragraphIndex))
      }
    },
    finishChapter() {
      if (this.intervalId) {
        window.clearInterval(this.intervalId)
      }
      this.intervalId = null
      this.isRunning = false
      this.activeWork.status = '已暂停'
      this.activeWork.progress = clamp(this.activeWork.progress + 2, 0, 98)
      this.addLog('Info', '当前演示片段已生成完成，等待用户继续下一段或人工干预')
    },
    resetStream() {
      if (this.intervalId) {
        window.clearInterval(this.intervalId)
      }
      this.intervalId = null
      this.isRunning = false
      this.connection = 'connected'
      this.paragraphIndex = 0
      this.charIndex = 0
      this.draftText = ''
      this.logs = [...initialLogs]
      this.metrics = {
        focus: 82,
        load: 46,
        tokens: 128640,
        calls: 61,
        elapsed: 1320,
        eta: 780,
      }
    },
    addLog(type, message) {
      this.logs.push({
        id: `log-${Date.now()}-${Math.random().toString(16).slice(2)}`,
        type,
        message,
        time: clock(),
      })
    },
  },
})

function nextLogMessage(index) {
  const messages = [
    '完成场景开场，继续补充人物行动线',
    '检测到悬念密度合适，准备加入关键线索',
    '正在平衡世界观信息量，避免解释性文本过重',
    '章节钩子已形成，准备收束本轮输出',
    '完成段落自检，等待下一步生成策略',
  ]
  return messages[index % messages.length]
}

function formatDuration(seconds) {
  const minutes = Math.floor(seconds / 60)
  const rest = seconds % 60
  return `${String(minutes).padStart(2, '0')}:${String(rest).padStart(2, '0')}`
}
