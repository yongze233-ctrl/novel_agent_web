<script setup>
import { onBeforeUnmount, onMounted, inject, ref } from 'vue'
import { useRouter } from 'vue-router'

import ChapterMap from '@/components/ChapterMap.vue'
import LivePreview from '@/components/LivePreview.vue'
import MetricPill from '@/components/MetricPill.vue'
import ProgressBar from '@/components/ProgressBar.vue'
import StatusBadge from '@/components/StatusBadge.vue'
import TerminalStream from '@/components/TerminalStream.vue'
import AgentCollaboration from '@/components/AgentCollaboration.vue'
import { useStudioStore } from '@/stores/studio'

const router = useRouter()
const studio = useStudioStore()
const isDark = inject('theme-is-dark', true)
const leftPanelTab = ref('agents') // 'control' 或 'agents'

onMounted(async () => {
  if (!studio.project) {
    await studio.loadHome()
  }

  if (!studio.project?.projectRoot) {
    await router.replace('/studio')
    return
  }

  await studio.loadStatus()
  studio.startPolling()
})

onBeforeUnmount(() => {
  studio.stopPolling()
})
</script>

<template>
  <div class="min-h-screen" :class="isDark ? 'bg-[#0b0d10]' : 'bg-[#f9f8f5]'">
    <!-- 主容器 (1280px 宽度) -->
    <div class="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      <!-- 页面标题 -->
      <header class="mb-8">
        <p :class="[
          'text-sm font-medium',
          isDark ? 'text-[#49dcb1]' : 'text-emerald-600'
        ]">Observation</p>
        <h1 :class="[
          'mt-2 text-3xl font-semibold tracking-tight sm:text-4xl',
          isDark ? 'text-white' : 'text-[#0d0d0d]'
        ]" style="font-family: 'Lora', serif;">写作观测站</h1>
        <p :class="[
          'mt-3 max-w-2xl text-sm leading-6',
          isDark ? 'text-[#8893a3]' : 'text-gray-700'
        ]">
          实时监控多智能体协作过程、章节生成进度与系统日志。
        </p>
      </header>

      <!-- 顶部状态栏 -->
      <div :class="[
        'mb-8 flex flex-wrap items-center justify-between gap-4 rounded-xl border p-4',
        isDark 
          ? 'border-white/10 bg-white/[0.045]' 
          : 'border-black/10 bg-white shadow-sm'
      ]">
        <div class="flex flex-wrap items-center gap-4">
          <div class="flex items-center gap-2">
            <span :class="[
              'h-2 w-2 rounded-full',
              studio.connection === 'connected' 
                ? (isDark ? 'bg-[#49dcb1]' : 'bg-emerald-500') 
                : (isDark ? 'bg-[#f778ba]' : 'bg-rose-500')
            ]"></span>
            <span :class="[
              'text-sm font-medium',
              isDark ? 'text-white' : 'text-[#0d0d0d]'
            ]">{{ studio.connection === 'connected' ? '后端在线' : '后端断开' }}</span>
          </div>
          
          <div class="flex items-center gap-2">
            <span :class="[
              'h-2 w-2 rounded-full',
              studio.isRunning 
                ? (isDark ? 'bg-[#49dcb1]' : 'bg-emerald-500') 
                : (isDark ? 'bg-[#8893a3]' : 'bg-gray-400')
            ]"></span>
            <span :class="[
              'text-sm',
              isDark ? 'text-[#8893a3]' : 'text-gray-600'
            ]">{{ studio.isRunning ? '创作运行中' : '已暂停' }}</span>
          </div>
        </div>
        
        <div class="flex items-center gap-3">
          <span :class="[
            'text-sm',
            isDark ? 'text-[#8893a3]' : 'text-gray-600'
          ]">最后更新: {{ studio.lastUpdatedAt || '--:--:--' }}</span>
          
          <button
            type="button"
            :class="[
              'focus-ring h-8 rounded-lg border px-3 text-sm font-medium transition',
              isDark 
                ? 'border-white/10 bg-white/[0.04] text-white hover:bg-white/[0.08]' 
                : 'border-black/10 bg-black/[0.04] text-black hover:bg-black/[0.08]'
            ]"
            @click="studio.loadStatus()"
            :disabled="studio.loadingStatus"
          >
            {{ studio.loadingStatus ? '刷新中...' : '手动刷新' }}
          </button>
        </div>
      </div>

      <!-- 错误显示 -->
      <div v-if="studio.statusError" :class="[
        'mb-6 rounded-lg border px-4 py-3 text-sm',
        isDark 
          ? 'border-[#f778ba]/35 bg-[#f778ba]/10 text-[#ffb6d5]' 
          : 'border-rose-400/35 bg-rose-400/10 text-rose-700'
      ]">
        {{ studio.statusError }}
      </div>

      <!-- 三栏布局 -->
      <div class="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-6 lg:grid-cols-3 lg:gap-6">
        <!-- 左侧栏: 智能体协作与章节导航 -->
        <div class="space-y-6">
          <!-- 选项卡切换 -->
          <div :class="[
            'flex rounded-lg border p-1',
            isDark 
              ? 'border-white/10 bg-white/[0.045]' 
              : 'border-black/10 bg-white shadow-sm'
          ]">
            <button
              type="button"
              :class="[
                'focus-ring flex-1 rounded-md py-2 text-sm font-medium transition',
                leftPanelTab === 'agents'
                  ? (isDark 
                      ? 'bg-[#49dcb1] text-[#07100d]' 
                      : 'bg-emerald-600 text-white')
                  : (isDark 
                      ? 'text-[#8893a3] hover:text-white' 
                      : 'text-gray-600 hover:text-[#0d0d0d]')
              ]"
              @click="leftPanelTab = 'agents'"
            >
              智能体协作
            </button>
            <button
              type="button"
              :class="[
                'focus-ring flex-1 rounded-md py-2 text-sm font-medium transition',
                leftPanelTab === 'control'
                  ? (isDark 
                      ? 'bg-[#58a6ff] text-[#07100d]' 
                      : 'bg-blue-600 text-white')
                  : (isDark 
                      ? 'text-[#8893a3] hover:text-white' 
                      : 'text-gray-600 hover:text-[#0d0d0d]')
              ]"
              @click="leftPanelTab = 'control'"
            >
              运行控制
            </button>
          </div>

          <!-- 智能体协作面板 -->
          <AgentCollaboration v-if="leftPanelTab === 'agents'" />

          <!-- 运行控制面板 -->
          <div v-if="leftPanelTab === 'control'" :class="[
            'rounded-xl border p-4',
            isDark 
              ? 'border-white/10 bg-white/[0.045]' 
              : 'border-black/10 bg-white shadow-sm'
          ]">
            <h3 :class="[
              'mb-4 text-lg font-semibold',
              isDark ? 'text-white' : 'text-[#0d0d0d]'
            ]">运行控制</h3>
            
            <div class="space-y-4">
              <div class="flex items-center justify-between">
                <span :class="[
                  'text-sm',
                  isDark ? 'text-[#8893a3]' : 'text-gray-600'
                ]">运行状态</span>
                <span :class="[
                  'rounded-full px-2 py-1 text-xs font-medium',
                  studio.isRunning 
                    ? (isDark ? 'bg-[#49dcb1]/10 text-[#77f0cf]' : 'bg-emerald-50 text-emerald-700')
                    : (isDark ? 'bg-white/10 text-[#8893a3]' : 'bg-gray-50 text-gray-600')
                ]">
                  {{ studio.isRunning ? '运行中' : '已停止' }}
                </span>
              </div>
              
              <div class="flex items-center justify-between">
                <span :class="[
                  'text-sm',
                  isDark ? 'text-[#8893a3]' : 'text-gray-600'
                ]">连接状态</span>
                <div class="flex items-center gap-2">
                  <span :class="[
                    'h-2 w-2 rounded-full',
                    studio.connection === 'connected' 
                      ? (isDark ? 'bg-[#49dcb1]' : 'bg-emerald-500') 
                      : (isDark ? 'bg-[#f778ba]' : 'bg-rose-500')
                  ]"></span>
                  <span :class="[
                    'text-sm',
                    isDark ? 'text-white' : 'text-[#0d0d0d]'
                  ]">{{ studio.connection === 'connected' ? '在线' : '断开' }}</span>
                </div>
              </div>
              
              <div class="flex items-center justify-between">
                <span :class="[
                  'text-sm',
                  isDark ? 'text-[#8893a3]' : 'text-gray-600'
                ]">轮询间隔</span>
                <span :class="[
                  'text-sm',
                  isDark ? 'text-white' : 'text-[#0d0d0d]'
                ]">5秒</span>
              </div>
              
              <button
                type="button"
                :class="[
                  'focus-ring mt-2 w-full rounded-lg py-2 text-sm font-medium transition',
                  isDark 
                    ? 'border border-white/10 bg-white/[0.04] text-white hover:bg-white/[0.08]' 
                    : 'border border-black/10 bg-black/[0.04] text-black hover:bg-black/[0.08]'
                ]"
                @click="studio.loadStatus()"
              >
                手动刷新状态
              </button>
            </div>
          </div>

          <!-- 章节导航图 -->
          <ChapterMap :chapters="studio.activeWork.chapters" />
        </div>

        <!-- 中间栏: 实时预览与进度 -->
        <div class="space-y-6">
          <!-- 进度条 -->
          <div :class="[
            'rounded-xl border p-4',
            isDark 
              ? 'border-white/10 bg-white/[0.045]' 
              : 'border-black/10 bg-white shadow-sm'
          ]">
            <div class="mb-4">
              <h3 :class="[
                'text-lg font-semibold',
                isDark ? 'text-white' : 'text-[#0d0d0d]'
              ]">创作进度</h3>
              <p :class="[
                'mt-1 text-sm',
                isDark ? 'text-[#8893a3]' : 'text-gray-600'
              ]">
                当前项目：{{ studio.activeWork.title }}
              </p>
            </div>
            
            <ProgressBar 
              :progress="studio.activeWork.progress" 
              :label="`${studio.activeWork.words} 个稳定章节`"
              :accent="studio.activeWork.accent"
            />
            
            <div class="mt-4 grid gap-4 sm:grid-cols-2">
              <MetricPill
                label="下一章"
                :value="studio.statusMetrics.nextChapterNumber"
                icon="arrow-right"
                :color="isDark ? '#49dcb1' : '#10b981'"
              />
              <MetricPill
                label="队列待处理"
                :value="studio.statusMetrics.queuePending"
                icon="queue"
                :color="isDark ? '#58a6ff' : '#3b82f6'"
              />
              <MetricPill
                label="待反馈提示"
                :value="studio.statusMetrics.promptFeedbackPending"
                icon="message"
                :color="isDark ? '#f778ba' : '#ec4899'"
              />
              <MetricPill
                label="最新评分"
                :value="studio.statusMetrics.latestScore"
                icon="star"
                :color="isDark ? '#ffd166' : '#eab308'"
              />
            </div>
          </div>

          <!-- 实时预览 -->
          <LivePreview 
            :title="studio.previewTitle"
            :content="studio.draftText"
            :status="studio.previewStatus"
            :loading="studio.loadingPreview"
          />
        </div>

        <!-- 右侧栏: 运行队列与日志 -->
        <div class="space-y-6">
          <!-- 运行队列 -->
          <div :class="[
            'rounded-xl border p-4',
            isDark 
              ? 'border-white/10 bg-white/[0.045]' 
              : 'border-black/10 bg-white shadow-sm'
          ]">
            <div class="mb-4 flex items-center justify-between">
              <h3 :class="[
                'text-lg font-semibold',
                isDark ? 'text-white' : 'text-[#0d0d0d]'
              ]">运行队列</h3>
              <StatusBadge
                :status="studio.isRunning ? 'active' : 'idle'"
                :text="studio.isRunning ? '活跃' : '空闲'"
              />
            </div>
            
            <div class="space-y-3">
              <div class="flex items-center justify-between">
                <span :class="[
                  'text-sm',
                  isDark ? 'text-[#8893a3]' : 'text-gray-600'
                ]">待处理任务</span>
                <span :class="[
                  'text-sm font-medium',
                  isDark ? 'text-white' : 'text-[#0d0d0d]'
                ]">{{ studio.statusMetrics.queuePending }} 个</span>
              </div>
              
              <div class="flex items-center justify-between">
                <span :class="[
                  'text-sm',
                  isDark ? 'text-[#8893a3]' : 'text-gray-600'
                ]">待人工指令</span>
                <span :class="[
                  'text-sm font-medium',
                  isDark ? 'text-white' : 'text-[#0d0d0d]'
                ]">{{ studio.statusMetrics.pendingHumanCommands }} 个</span>
              </div>
              
              <div class="flex items-center justify-between">
                <span :class="[
                  'text-sm',
                  isDark ? 'text-[#8893a3]' : 'text-gray-600'
                ]">最新 Chunk Pack</span>
                <span :class="[
                  'text-sm font-medium',
                  isDark ? 'text-white' : 'text-[#0d0d0d]'
                ]">{{ studio.statusMetrics.latestChunkPack }}</span>
              </div>
            </div>
            
            <div class="mt-4 flex gap-2">
              <button
                type="button"
                :class="[
                  'focus-ring flex-1 rounded-lg py-2 text-sm font-medium transition',
                  studio.isRunning 
                    ? (isDark 
                        ? 'border border-white/10 bg-white/[0.04] text-white hover:bg-white/[0.08]' 
                        : 'border border-black/10 bg-black/[0.04] text-black hover:bg-black/[0.08]')
                    : (isDark 
                        ? 'bg-[#49dcb1] text-[#07100d] hover:bg-[#77f0cf]' 
                        : 'bg-emerald-600 text-white hover:bg-emerald-700')
                ]"
                @click="studio.startAgent()"
                :disabled="studio.isRunning || studio.runnerBusy"
              >
                {{ studio.runnerBusy ? '启动中...' : '启动 Runner' }}
              </button>
              <button
                type="button"
                :class="[
                  'focus-ring flex-1 rounded-lg py-2 text-sm font-medium transition',
                  !studio.isRunning 
                    ? (isDark 
                        ? 'border border-white/10 bg-white/[0.04] text-white hover:bg-white/[0.08]' 
                        : 'border border-black/10 bg-black/[0.04] text-black hover:bg-black/[0.08]')
                    : (isDark 
                        ? 'bg-[#f778ba] text-[#07100d] hover:bg-[#ff9ccc]' 
                        : 'bg-rose-600 text-white hover:bg-rose-700')
                ]"
                @click="studio.pauseAgent()"
                :disabled="!studio.isRunning"
              >
                暂停 Runner
              </button>
            </div>
          </div>

          <!-- 终端日志流 -->
          <TerminalStream :logs="studio.logs" />
        </div>
      </div>
    </div>
  </div>
</template>
