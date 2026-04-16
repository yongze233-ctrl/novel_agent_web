<script setup>
import { computed, inject, ref } from 'vue'

const isDark = inject('theme-is-dark', true)
const expandedAgentId = ref(null) // 当前展开的智能体ID

// 模拟数据 - 后续会从 store 中获取真实数据
const agents = computed(() => [
  {
    id: 'outline-planner',
    name: '大纲策划师',
    role: '负责故事整体架构与章节规划',
    status: 'active', // active, idle, busy, error
    currentTask: '规划第5-8章情节转折',
    progress: 75,
    color: '#49dcb1',
    lastActivity: '2分钟前',
    metrics: {
      tasksCompleted: 42,
      successRate: '98%',
      avgResponseTime: '3.2秒',
      qualityScore: 8.7,
      tokensUsed: '12.4K'
    }
  },
  {
    id: 'chapter-writer',
    name: '章节创作师',
    role: '基于大纲创作具体章节内容',
    status: 'busy',
    currentTask: '撰写第4章：迷雾中的线索',
    progress: 60,
    color: '#58a6ff',
    lastActivity: '刚刚',
    metrics: {
      tasksCompleted: 28,
      successRate: '95%',
      avgResponseTime: '8.5秒',
      qualityScore: 7.9,
      tokensUsed: '45.2K'
    }
  },
  {
    id: 'quality-reviewer',
    name: '质量评审师',
    role: '审核章节质量并提出修改建议',
    status: 'active',
    currentTask: '审核第3章文学质量',
    progress: 30,
    color: '#f778ba',
    lastActivity: '5分钟前',
    metrics: {
      tasksCompleted: 35,
      successRate: '96%',
      avgResponseTime: '6.1秒',
      qualityScore: 8.5,
      tokensUsed: '8.7K'
    }
  },
  {
    id: 'style-enforcer',
    name: '风格强化师',
    role: '确保文本风格一致性',
    status: 'idle',
    currentTask: '等待新章节',
    progress: 0,
    color: '#ffd166',
    lastActivity: '10分钟前',
    metrics: {
      tasksCompleted: 19,
      successRate: '99%',
      avgResponseTime: '2.8秒',
      qualityScore: 9.2,
      tokensUsed: '5.3K'
    }
  },
  {
    id: 'knowledge-integrator',
    name: '知识集成师',
    role: '整合背景设定与角色关系',
    status: 'active',
    currentTask: '更新角色关系图谱',
    progress: 90,
    color: '#8fc5ff',
    lastActivity: '1分钟前',
    metrics: {
      tasksCompleted: 23,
      successRate: '94%',
      avgResponseTime: '5.3秒',
      qualityScore: 8.3,
      tokensUsed: '18.9K'
    }
  }
])

// 任务流转数据 - 增强版
const taskFlow = computed(() => [
  { 
    id: 'task-1', 
    from: 'outline-planner', 
    to: 'chapter-writer', 
    status: 'completed', 
    task: '第4章大纲',
    timestamp: '10:24:32'
  },
  { 
    id: 'task-2', 
    from: 'chapter-writer', 
    to: 'quality-reviewer', 
    status: 'in-progress', 
    task: '第4章初稿',
    timestamp: '10:31:15'
  },
  { 
    id: 'task-3', 
    from: 'quality-reviewer', 
    to: 'style-enforcer', 
    status: 'pending', 
    task: '第3章审核意见',
    timestamp: '10:18:47'
  },
  { 
    id: 'task-4', 
    from: 'style-enforcer', 
    to: 'knowledge-integrator', 
    status: 'pending', 
    task: '风格优化建议',
    timestamp: '09:52:33'
  }
])

// 统计数据
const activeAgentsCount = computed(() => agents.value.filter(a => a.status === 'active' || a.status === 'busy').length)
const totalTasksCompleted = computed(() => agents.value.reduce((sum, agent) => sum + agent.metrics.tasksCompleted, 0))
const avgSuccessRate = computed(() => {
  const sum = agents.value.reduce((sum, agent) => sum + parseFloat(agent.metrics.successRate), 0)
  return (sum / agents.value.length).toFixed(1) + '%'
})

// 切换智能体展开状态
const toggleAgentExpand = (agentId) => {
  expandedAgentId.value = expandedAgentId.value === agentId ? null : agentId
}

// 查找智能体名称
const getAgentName = (id) => {
  return agents.value.find(a => a.id === id)?.name || id
}
</script>

<template>
  <div :class="[
    'rounded-xl border',
    isDark 
      ? 'border-white/10 bg-white/[0.045]' 
      : 'border-black/10 bg-white shadow-sm'
  ]">
    <!-- 组件标题与摘要统计 -->
    <div class="border-b p-4" :class="isDark ? 'border-white/10' : 'border-black/10'">
      <div class="flex items-center justify-between">
        <div>
          <h3 :class="[
            'text-lg font-semibold',
            isDark ? 'text-white' : 'text-[#0d0d0d]'
          ]">多智能体协作</h3>
          <p :class="[
            'mt-1 text-sm',
            isDark ? 'text-[#8893a3]' : 'text-gray-600'
          ]">
            {{ activeAgentsCount }}/{{ agents.length }} 个智能体工作中 · 已完成 {{ totalTasksCompleted }} 个任务
          </p>
        </div>
        <div class="flex items-center gap-2">
          <button
            type="button"
            :class="[
              'focus-ring grid h-8 w-8 place-items-center rounded-lg border transition',
              isDark 
                ? 'border-white/10 bg-white/[0.04] text-[#8fc5ff] hover:bg-white/[0.08]' 
                : 'border-black/10 bg-black/[0.04] text-blue-600 hover:bg-black/[0.08]'
            ]"
            title="刷新智能体状态"
          >
            <svg viewBox="0 0 24 24" class="h-4 w-4" fill="none" aria-hidden="true">
              <path d="M20 12a8 8 0 1 1-2.34-5.66M20 4v6h-6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </button>
        </div>
      </div>

      <!-- 摘要统计 -->
      <div class="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div class="text-center">
          <p class="text-xs" :class="isDark ? 'text-[#8893a3]' : 'text-gray-600'">活跃智能体</p>
          <p class="text-xl font-semibold" :class="isDark ? 'text-white' : 'text-[#0d0d0d]'">{{ activeAgentsCount }}</p>
        </div>
        <div class="text-center">
          <p class="text-xs" :class="isDark ? 'text-[#8893a3]' : 'text-gray-600'">总任务数</p>
          <p class="text-xl font-semibold" :class="isDark ? 'text-white' : 'text-[#0d0d0d]'">{{ totalTasksCompleted }}</p>
        </div>
        <div class="text-center">
          <p class="text-xs" :class="isDark ? 'text-[#8893a3]' : 'text-gray-600'">平均成功率</p>
          <p class="text-xl font-semibold" :class="isDark ? 'text-white' : 'text-[#0d0d0d]'">{{ avgSuccessRate }}</p>
        </div>
        <div class="text-center">
          <p class="text-xs" :class="isDark ? 'text-[#8893a3]' : 'text-gray-600'">系统状态</p>
          <p class="text-xl font-semibold" :style="{ color: activeAgentsCount > 0 ? '#49dcb1' : '#f778ba' }">
            {{ activeAgentsCount > 0 ? '运行正常' : '待命' }}
          </p>
        </div>
      </div>
    </div>

    <!-- 智能体状态网格 -->
    <div class="p-4">
      <div class="grid gap-3">
        <div
          v-for="agent in agents"
          :key="agent.id"
          :class="[
            'rounded-lg border transition-all relative',
            isDark 
              ? 'border-white/10 bg-white/[0.03] hover:bg-white/[0.045]' 
              : 'border-black/10 bg-black/[0.03] hover:bg-black/[0.045]',
            expandedAgentId === agent.id ? 'ring-2 ring-offset-1' : '',
            expandedAgentId === agent.id 
              ? (isDark ? 'ring-[#49dcb1]/30' : 'ring-emerald-200') 
              : '',
            (agent.status === 'active' || agent.status === 'busy') ? 'system-status-active' : ''
          ]"
          @click="toggleAgentExpand(agent.id)"
        >
          <div class="cursor-pointer p-3">
            <div class="flex items-start justify-between">
              <div class="flex items-start gap-3">
                <!-- 智能体状态指示器 -->
                <div class="relative mt-1">
                  <div 
                    class="h-3 w-3 rounded-full" 
                    :style="{ backgroundColor: agent.color }"
                  ></div>
                  <div 
                    v-if="agent.status === 'active' || agent.status === 'busy'"
                    class="absolute -top-1 -right-1 h-4 w-4 rounded-full border-2 animate-pulseSoft"
                    :class="isDark ? 'border-white/10' : 'border-black/10'"
                    :style="{ backgroundColor: agent.color }"
                  ></div>
                </div>
                
                <div class="min-w-0 flex-1">
                  <div class="flex items-center gap-2">
                    <h4 :class="[
                      'text-sm font-semibold truncate',
                      isDark ? 'text-white' : 'text-[#0d0d0d]'
                    ]">{{ agent.name }}</h4>
                    <span :class="[
                      'rounded-full px-2 py-0.5 text-xs font-medium',
                      agent.status === 'active' 
                        ? (isDark ? 'bg-[#49dcb1]/10 text-[#77f0cf]' : 'bg-emerald-50 text-emerald-700')
                        : agent.status === 'busy'
                          ? (isDark ? 'bg-[#58a6ff]/10 text-[#8fc5ff]' : 'bg-blue-50 text-blue-700')
                          : agent.status === 'idle'
                            ? (isDark ? 'bg-white/10 text-[#8893a3]' : 'bg-gray-50 text-gray-600')
                            : (isDark ? 'bg-[#f778ba]/10 text-[#ff9ccc]' : 'bg-rose-50 text-rose-700')
                    ]">
                      {{ agent.status === 'active' ? '活跃' : agent.status === 'busy' ? '忙碌' : agent.status === 'idle' ? '空闲' : '异常' }}
                    </span>
                  </div>
                  
                  <p :class="[
                    'mt-1 text-xs truncate',
                    isDark ? 'text-[#8893a3]' : 'text-gray-600'
                  ]">{{ agent.role }}</p>
                  
                  <p :class="[
                    'mt-2 text-xs',
                    isDark ? 'text-[#8893a3]' : 'text-gray-600'
                  ]">
                    <span class="font-medium" :class="isDark ? 'text-white' : 'text-[#0d0d0d]'">当前任务:</span> {{ agent.currentTask }}
                  </p>
                  
                  <!-- 进度条 -->
                  <div v-if="agent.progress > 0" class="mt-2">
                    <div class="mb-1 flex items-center justify-between text-xs">
                      <span :class="isDark ? 'text-[#8893a3]' : 'text-gray-600'">进度</span>
                      <span :class="isDark ? 'text-white' : 'text-[#0d0d0d]'">{{ agent.progress }}%</span>
                    </div>
                    <div class="h-1.5 overflow-hidden rounded-full" :class="isDark ? 'bg-white/[0.08]' : 'bg-black/[0.08]'">
                      <div 
                        class="h-full rounded-full transition-all duration-500" 
                        :style="{ 
                          width: `${agent.progress}%`,
                          backgroundColor: agent.color
                        }"
                      ></div>
                    </div>
                  </div>
                </div>
              </div>
              
              <!-- 智能体指标 - 简洁视图 -->
              <div class="hidden sm:flex items-center gap-4">
                <div class="text-right">
                  <p class="text-xs" :class="isDark ? 'text-[#8893a3]' : 'text-gray-600'">成功率</p>
                  <p class="text-sm font-semibold" :style="{ color: agent.color }">{{ agent.metrics.successRate }}</p>
                </div>
                <div class="text-right">
                  <p class="text-xs" :class="isDark ? 'text-[#8893a3]' : 'text-gray-600'">任务数</p>
                  <p class="text-sm font-semibold" :style="{ color: agent.color }">{{ agent.metrics.tasksCompleted }}</p>
                </div>
                <div class="ml-2 text-gray-400">
                  <svg 
                    v-if="expandedAgentId === agent.id"
                    class="h-4 w-4" 
                    fill="none" 
                    viewBox="0 0 24 24" 
                    stroke="currentColor"
                  >
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 15l7-7 7 7" />
                  </svg>
                  <svg 
                    v-else
                    class="h-4 w-4" 
                    fill="none" 
                    viewBox="0 0 24 24" 
                    stroke="currentColor"
                  >
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
              </div>
            </div>
            
            <!-- 底部信息 -->
            <div class="mt-3 flex items-center justify-between border-t pt-3" :class="isDark ? 'border-white/10' : 'border-black/10'">
              <span class="text-xs" :class="isDark ? 'text-[#8893a3]' : 'text-gray-600'">最后活动: {{ agent.lastActivity }}</span>
              <span class="text-xs" :class="isDark ? 'text-[#8893a3]' : 'text-gray-600'">响应: {{ agent.metrics.avgResponseTime }}</span>
            </div>
          </div>

          <!-- 展开的详细视图 -->
          <div 
            v-if="expandedAgentId === agent.id"
            class="border-t p-3" 
            :class="isDark ? 'border-white/10 bg-white/[0.02]' : 'border-black/10 bg-black/[0.02]'"
          >
            <div class="grid gap-4 sm:grid-cols-2">
              <div>
                <h5 class="mb-2 text-xs font-semibold uppercase tracking-wider" :class="isDark ? 'text-[#8893a3]' : 'text-gray-500'">性能指标</h5>
                <div class="space-y-2">
                  <div class="flex justify-between text-xs">
                    <span :class="isDark ? 'text-[#8893a3]' : 'text-gray-600'">平均响应时间</span>
                    <span :class="isDark ? 'text-white' : 'text-[#0d0d0d]'">{{ agent.metrics.avgResponseTime }}</span>
                  </div>
                  <div class="flex justify-between text-xs">
                    <span :class="isDark ? 'text-[#8893a3]' : 'text-gray-600'">质量评分</span>
                    <span :class="isDark ? 'text-white' : 'text-[#0d0d0d]'">{{ agent.metrics.qualityScore }}/10</span>
                  </div>
                  <div class="flex justify-between text-xs">
                    <span :class="isDark ? 'text-[#8893a3]' : 'text-gray-600'">Tokens 使用</span>
                    <span :class="isDark ? 'text-white' : 'text-[#0d0d0d]'">{{ agent.metrics.tokensUsed }}</span>
                  </div>
                </div>
              </div>
              <div>
                <h5 class="mb-2 text-xs font-semibold uppercase tracking-wider" :class="isDark ? 'text-[#8893a3]' : 'text-gray-500'">近期活动</h5>
                <div class="space-y-2">
                  <div class="flex items-center gap-2 text-xs">
                    <span class="h-1.5 w-1.5 rounded-full" :style="{ backgroundColor: agent.color }"></span>
                    <span :class="isDark ? 'text-[#8893a3]' : 'text-gray-600'">正在处理: {{ agent.currentTask }}</span>
                  </div>
                  <div class="flex items-center gap-2 text-xs">
                    <span class="h-1.5 w-1.5 rounded-full bg-gray-400"></span>
                    <span :class="isDark ? 'text-[#8893a3]' : 'text-gray-600'">上次心跳: {{ agent.lastActivity }}</span>
                  </div>
                  <div class="flex items-center gap-2 text-xs">
                    <span class="h-1.5 w-1.5 rounded-full" :style="{ backgroundColor: agent.color }"></span>
                    <span :class="isDark ? 'text-[#8893a3]' : 'text-gray-600'">进度: {{ agent.progress }}% 完成</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 任务流转图 -->
    <div class="border-t p-4" :class="isDark ? 'border-white/10' : 'border-black/10'">
      <h4 :class="[
        'mb-4 text-sm font-semibold',
        isDark ? 'text-white' : 'text-[#0d0d0d]'
      ]">
        任务流转
        <span class="ml-2 text-xs font-normal" :class="isDark ? 'text-[#8893a3]' : 'text-gray-600'">
          {{ taskFlow.filter(t => t.status === 'in-progress').length }} 个进行中
        </span>
      </h4>
      
      <!-- 流程可视化 -->
      <div class="mb-4 overflow-x-auto">
        <div class="flex min-w-max items-center justify-center gap-2 py-2">
          <div 
            v-for="(task, index) in taskFlow" 
            :key="task.id"
            class="flex items-center"
          >
            <!-- 任务节点 -->
            <div class="relative">
              <div class="flex flex-col items-center">
                <div 
                  :class="[
                    'relative h-10 w-10 rounded-full border-2 flex items-center justify-center',
                    task.status === 'completed'
                      ? (isDark ? 'border-[#49dcb1]/50 bg-[#49dcb1]/10' : 'border-emerald-300 bg-emerald-50')
                      : task.status === 'in-progress'
                        ? (isDark ? 'border-[#58a6ff]/50 bg-[#58a6ff]/10' : 'border-blue-300 bg-blue-50')
                        : (isDark ? 'border-white/20 bg-white/[0.05]' : 'border-gray-300 bg-gray-50')
                  ]"
                >
                  <span class="text-xs font-medium" :class="isDark ? 'text-white' : 'text-[#0d0d0d]'">
                    {{ index + 1 }}
                  </span>
                  
                  <!-- 状态指示器 -->
                  <div 
                    :class="[
                      'absolute -top-1 -right-1 h-3 w-3 rounded-full border',
                      task.status === 'completed'
                        ? (isDark ? 'border-white/10 bg-[#49dcb1]' : 'border-gray-100 bg-emerald-500')
                        : task.status === 'in-progress'
                          ? (isDark ? 'border-white/10 bg-[#58a6ff] animate-pulseSoft' : 'border-gray-100 bg-blue-500 animate-pulseSoft')
                          : (isDark ? 'border-white/10 bg-[#8893a3]' : 'border-gray-100 bg-gray-400')
                    ]"
                  ></div>
                </div>
                
                <!-- 任务标签 -->
                <span class="mt-2 max-w-[100px] truncate text-xs" :class="isDark ? 'text-[#8893a3]' : 'text-gray-600'">
                  {{ task.task }}
                </span>
              </div>
              
              <!-- 连接线 -->
              <div 
                v-if="index < taskFlow.length - 1"
                class="absolute top-5 -right-4 h-0.5 w-8"
                :class="task.status === 'completed' 
                  ? (isDark ? 'bg-[#49dcb1]/30' : 'bg-emerald-200')
                  : (isDark ? 'bg-white/10' : 'bg-gray-200')
                "
              ></div>
            </div>
          </div>
        </div>
      </div>
      
      <!-- 详细任务列表 -->
      <div class="space-y-2">
        <div
          v-for="task in taskFlow"
          :key="task.id"
          :class="[
            'rounded-lg border px-3 py-2 text-sm',
            task.status === 'completed'
              ? (isDark ? 'border-[#49dcb1]/20 bg-[#49dcb1]/5' : 'border-emerald-200 bg-emerald-50')
              : task.status === 'in-progress'
                ? (isDark ? 'border-[#58a6ff]/20 bg-[#58a6ff]/5' : 'border-blue-200 bg-blue-50')
                : (isDark ? 'border-white/10 bg-white/[0.03]' : 'border-black/10 bg-black/[0.03]')
          ]"
        >
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-2">
              <span :class="[
                'h-2 w-2 rounded-full',
                task.status === 'completed'
                  ? (isDark ? 'bg-[#49dcb1]' : 'bg-emerald-500')
                  : task.status === 'in-progress'
                    ? (isDark ? 'bg-[#58a6ff]' : 'bg-blue-500')
                    : (isDark ? 'bg-[#8893a3]' : 'bg-gray-400')
              ]"></span>
              <span :class="[
                isDark ? 'text-white' : 'text-[#0d0d0d]'
              ]">{{ task.task }}</span>
            </div>
            <div class="flex items-center gap-3">
              <span class="text-xs" :class="isDark ? 'text-[#8893a3]' : 'text-gray-600'">
                {{ getAgentName(task.from) }} → {{ getAgentName(task.to) }}
              </span>
              <div class="flex items-center gap-2">
                <span class="text-xs" :class="isDark ? 'text-[#8893a3]' : 'text-gray-600'">{{ task.timestamp }}</span>
                <span :class="[
                  'rounded-full px-2 py-0.5 text-xs',
                  task.status === 'completed'
                    ? (isDark ? 'bg-[#49dcb1]/10 text-[#77f0cf]' : 'bg-emerald-100 text-emerald-700')
                    : task.status === 'in-progress'
                      ? (isDark ? 'bg-[#58a6ff]/10 text-[#8fc5ff]' : 'bg-blue-100 text-blue-700')
                      : (isDark ? 'bg-white/10 text-[#8893a3]' : 'bg-gray-100 text-gray-600')
                ]">
                  {{ task.status === 'completed' ? '已完成' : task.status === 'in-progress' ? '进行中' : '等待中' }}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>