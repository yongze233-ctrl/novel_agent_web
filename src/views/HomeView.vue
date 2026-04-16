<script setup>
import { computed, onMounted, inject } from 'vue'
import { useRouter } from 'vue-router'

import MetricPill from '@/components/MetricPill.vue'
import WorkCard from '@/components/WorkCard.vue'
import { useStudioStore } from '@/stores/studio'

const router = useRouter()
const studio = useStudioStore()
const isDark = inject('theme-is-dark', true)

const stableChapters = computed(() => studio.statusMetrics.stableChapterCount)
const currentStatus = computed(() => studio.activeWork.status)

onMounted(() => {
  studio.loadHome()
})

async function openObservation(id, autoStart = false) {
  await studio.selectWork(id)
  await router.push('/observation')
  if (autoStart) {
    await studio.startAgent()
  }
}
</script>

<template>
  <div class="min-h-screen" :class="isDark ? 'bg-[#0b0d10]' : 'bg-[#f9f8f5]'">
    <!-- 主容器 (马良写作 1280px 宽度) -->
    <div class="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      <!-- 英雄区域 (马良写作风格) -->
      <div :class="[
        'mb-10 overflow-hidden rounded-2xl p-8 lg:p-10',
        isDark 
          ? 'bg-white/[0.045] border border-white/10' 
          : 'bg-white border border-black/5 shadow-lg'
      ]">
        <div class="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
          <div class="max-w-2xl">
            <h1 :class="[
              'text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl',
              isDark ? 'text-white' : 'text-[#0d0d0d]'
            ]" style="font-family: 'Lora', serif;">落笔生花，一字千金</h1>
            <p :class="[
              'mt-4 text-lg leading-8',
              isDark ? 'text-[#aeb8c5]' : 'text-gray-700'
            ]">
              基于多智能体协作的高级小说创作平台。透明化 AI 创作过程，让您像观察创作伙伴一样，实时了解 AI 如何构思、如何修正、如何推进章节内容。
            </p>
            <div :class="[
              'mt-6 flex flex-wrap gap-4 text-sm',
              isDark ? 'text-[#8893a3]' : 'text-gray-700'
            ]">
              <div class="flex items-center gap-2">
                <svg viewBox="0 0 24 24" class="h-5 w-5" fill="none" aria-hidden="true">
                  <path d="M9 12h6m-6 4h6m2 5H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5.586a1 1 0 0 1 .707.293l5.414 5.414a1 1 0 0 1 .293.707V19a2 2 0 0 1-2 2Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                </svg>
                <span>实时创作监控</span>
              </div>
              <div class="flex items-center gap-2">
                <svg viewBox="0 0 24 24" class="h-5 w-5" fill="none" aria-hidden="true">
                  <path d="M9 17 7 8.5 5 17m14-8.5L15 17m4-8.5L19 17M2 12a10 10 0 1 1 20 0 10 10 0 0 1-20 0Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                </svg>
                <span>多智能体协作</span>
              </div>
              <div class="flex items-center gap-2">
                <svg viewBox="0 0 24 24" class="h-5 w-5" fill="none" aria-hidden="true">
                  <path d="M4 12s3-6 8-6 8 6 8 6-3 6-8 6-8-6-8-6Z" stroke="currentColor" stroke-width="2" />
                  <path d="M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z" stroke="currentColor" stroke-width="2" />
                </svg>
                <span>透明化过程</span>
              </div>
            </div>
          </div>
          <RouterLink
            to="/creation"
            :class="[
              'focus-ring inline-flex h-14 items-center justify-center gap-3 rounded-xl px-6 text-base font-semibold transition hover:scale-105',
              isDark 
                ? 'bg-[#49dcb1] text-[#07100d] hover:bg-[#77f0cf]' 
                : 'bg-emerald-600 text-white hover:bg-emerald-700'
            ]"
          >
            <svg viewBox="0 0 24 24" class="h-6 w-6" fill="none" aria-hidden="true">
              <path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
            </svg>
            开始创作
          </RouterLink>
        </div>
      </div>

      <!-- 统计面板 (重构版) -->
      <div class="mb-10">
        <div class="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <h2 :class="[
              'text-2xl font-semibold tracking-tight',
              isDark ? 'text-white' : 'text-[#0d0d0d]'
            ]" style="font-family: 'Lora', serif;">创作数据总览</h2>
            <p :class="[
              'mt-1 text-sm',
              isDark ? 'text-[#8893a3]' : 'text-gray-600'
            ]">
              实时追踪所有作品的创作进度与质量指标
            </p>
          </div>
          <div class="flex items-center gap-2">
            <span :class="[
              'text-xs',
              isDark ? 'text-[#8893a3]' : 'text-gray-500'
            ]">最后更新: 刚刚</span>
            <button 
              type="button"
              :class="[
                'focus-ring grid h-8 w-8 place-items-center rounded-lg border transition',
                isDark 
                  ? 'border-white/10 bg-white/[0.04] text-[#8fc5ff] hover:bg-white/[0.08]' 
                  : 'border-black/10 bg-black/[0.04] text-blue-600 hover:bg-black/[0.08]'
              ]"
              @click="studio.loadHome()"
            >
              <svg viewBox="0 0 24 24" class="h-4 w-4" fill="none" aria-hidden="true">
                <path d="M20 12a8 8 0 1 1-2.34-5.66M20 4v6h-6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
            </button>
          </div>
        </div>

        <div class="mt-6 grid gap-4 md:gap-6 md:grid-cols-2 lg:grid-cols-4">
          <!-- 作品数量卡片 -->
          <div :class="[
            'relative overflow-hidden rounded-xl p-5',
            isDark 
              ? 'bg-white/[0.045] border border-white/10' 
              : 'bg-white border border-black/5 shadow-sm'
          ]">
            <div class="flex items-center justify-between">
              <div>
                <p :class="[
                  'text-sm',
                  isDark ? 'text-[#8893a3]' : 'text-gray-600'
                ]">作品总数</p>
                <p :class="[
                  'mt-2 text-3xl font-bold',
                  isDark ? 'text-white' : 'text-[#0d0d0d]'
                ]">{{ studio.works.length }}</p>
              </div>
              <div :class="[
                'grid h-12 w-12 place-items-center rounded-lg',
                isDark ? 'bg-[#58a6ff]/10' : 'bg-blue-50'
              ]">
                <svg viewBox="0 0 24 24" class="h-6 w-6" :class="isDark ? 'text-[#8fc5ff]' : 'text-blue-600'" fill="none" aria-hidden="true">
                  <path d="M4 19v-8a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v8M4 19H2m18 0h2M4 19a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2M4 19v-4m16 4v-4M8 11V7a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v4" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
                </svg>
              </div>
            </div>
            <div class="mt-4 flex items-center gap-2">
              <span :class="[
                'text-xs',
                isDark ? 'text-[#8893a3]' : 'text-gray-500'
              ]">持续创作中</span>
            </div>
          </div>

          <!-- 当前状态卡片 -->
          <div :class="[
            'relative overflow-hidden rounded-xl p-5',
            isDark 
              ? 'bg-white/[0.045] border border-white/10' 
              : 'bg-white border border-black/5 shadow-sm'
          ]">
            <div class="flex items-center justify-between">
              <div>
                <p :class="[
                  'text-sm',
                  isDark ? 'text-[#8893a3]' : 'text-gray-600'
                ]">当前状态</p>
                <p :class="[
                  'mt-2 text-3xl font-bold',
                  isDark ? 'text-[#77f0cf]' : 'text-emerald-600'
                ]">{{ currentStatus || '等待中' }}</p>
              </div>
              <div :class="[
                'grid h-12 w-12 place-items-center rounded-lg',
                isDark ? 'bg-[#49dcb1]/10' : 'bg-emerald-50'
              ]">
                <svg viewBox="0 0 24 24" class="h-6 w-6" :class="isDark ? 'text-[#77f0cf]' : 'text-emerald-600'" fill="none" aria-hidden="true">
                  <path d="M20 12a8 8 0 1 1-2.34-5.66M20 4v6h-6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                </svg>
              </div>
            </div>
            <div class="mt-4 flex items-center gap-2">
              <span :class="[
                'text-xs',
                isDark ? 'text-[#8893a3]' : 'text-gray-500'
              ]">AI 协作活跃</span>
            </div>
          </div>

          <!-- 稳定章节卡片 -->
          <div :class="[
            'relative overflow-hidden rounded-xl p-5',
            isDark 
              ? 'bg-white/[0.045] border border-white/10' 
              : 'bg-white border border-black/5 shadow-sm'
          ]">
            <div class="flex items-center justify-between">
              <div>
                <p :class="[
                  'text-sm',
                  isDark ? 'text-[#8893a3]' : 'text-gray-600'
                ]">稳定章节</p>
                <p :class="[
                  'mt-2 text-3xl font-bold',
                  isDark ? 'text-[#ff9ccc]' : 'text-pink-600'
                ]">{{ stableChapters }}</p>
              </div>
              <div :class="[
                'grid h-12 w-12 place-items-center rounded-lg',
                isDark ? 'bg-[#f778ba]/10' : 'bg-pink-50'
              ]">
                <svg viewBox="0 0 24 24" class="h-6 w-6" :class="isDark ? 'text-[#ff9ccc]' : 'text-pink-600'" fill="none" aria-hidden="true">
                  <path d="m9 12 2 2 4-4m6 2a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                </svg>
              </div>
            </div>
            <div class="mt-4 flex items-center gap-2">
              <span :class="[
                'text-xs',
                isDark ? 'text-[#8893a3]' : 'text-gray-500'
              ]">已通过质量审核</span>
            </div>
          </div>

          <!-- 今日生成字数卡片 -->
          <div :class="[
            'relative overflow-hidden rounded-xl p-5',
            isDark 
              ? 'bg-white/[0.045] border border-white/10' 
              : 'bg-white border border-black/5 shadow-sm'
          ]">
            <div class="flex items-center justify-between">
              <div>
                <p :class="[
                  'text-sm',
                  isDark ? 'text-[#8893a3]' : 'text-gray-600'
                ]">今日生成</p>
                <p :class="[
                  'mt-2 text-3xl font-bold',
                  isDark ? 'text-[#8fc5ff]' : 'text-blue-600'
                ]">{{ (studio.statusMetrics.todayWords || 0).toLocaleString() }}</p>
                <p :class="[
                  'text-xs',
                  isDark ? 'text-[#8893a3]' : 'text-gray-500'
                ]">字</p>
              </div>
              <div :class="[
                'grid h-12 w-12 place-items-center rounded-lg',
                isDark ? 'bg-[#8fc5ff]/10' : 'bg-blue-50'
              ]">
                <svg viewBox="0 0 24 24" class="h-6 w-6" :class="isDark ? 'text-[#8fc5ff]' : 'text-blue-600'" fill="none" aria-hidden="true">
                  <path d="M12 6v12m-3-3h6M9 21h6a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2H9a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                </svg>
              </div>
            </div>
            <div class="mt-4 flex items-center gap-2">
              <span :class="[
                'text-xs',
                isDark ? 'text-[#8893a3]' : 'text-gray-500'
              ]">AI 持续产出</span>
            </div>
          </div>
        </div>
      </div>

      <!-- 作品列表区域 -->
      <div>
        <div class="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <h2 :class="[
              'text-2xl font-semibold tracking-tight',
              isDark ? 'text-white' : 'text-[#0d0d0d]'
            ]" style="font-family: 'Lora', serif;">我的作品库</h2>
            <p :class="[
              'mt-1 text-sm',
              isDark ? 'text-[#8893a3]' : 'text-gray-600'
            ]">
              管理和监控所有正在创作的小说项目
            </p>
          </div>
          <RouterLink
            to="/creation"
            :class="[
              'focus-ring inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-4 text-sm font-semibold transition',
              isDark 
                ? 'border border-white/10 bg-white/[0.04] text-white hover:bg-white/[0.08]' 
                : 'border border-black/10 bg-black/[0.04] text-black hover:bg-black/[0.08]'
            ]"
          >
            <svg viewBox="0 0 24 24" class="h-5 w-5" fill="none" aria-hidden="true">
              <path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
            </svg>
            新建小说
          </RouterLink>
        </div>

        <div v-if="studio.error" :class="[
          'mt-5 rounded-lg border px-4 py-3 text-sm',
          isDark 
            ? 'border-[#f778ba]/35 bg-[#f778ba]/10 text-[#ffb6d5]' 
            : 'border-rose-400/35 bg-rose-400/10 text-rose-700'
        ]">
          {{ studio.error }}
        </div>

        <div v-if="studio.loadingHome" :class="[
          'mt-7 rounded-lg border px-4 py-8 text-center text-sm',
          isDark 
            ? 'border-white/10 bg-white/[0.045] text-[#aeb8c5]' 
            : 'border-black/10 bg-black/[0.045] text-gray-600'
        ]">
          正在连接后端并加载当前项目。
        </div>

        <div v-else-if="!studio.works.length" :class="[
          'mt-7 rounded-lg border px-4 py-8 text-center text-sm',
          isDark 
            ? 'border-white/10 bg-white/[0.045] text-[#aeb8c5]' 
            : 'border-black/10 bg-black/[0.045] text-gray-600'
        ]">
          暂未获取到当前项目。请确认后端已实现 `GET /api/v1/projects/current`。
        </div>

        <div v-else class="mt-7 grid gap-4 md:gap-5 md:grid-cols-2 xl:grid-cols-3">
          <WorkCard
            v-for="work in studio.works"
            :key="work.id"
            :work="work"
            @observe="openObservation"
            @continue="(id) => openObservation(id, true)"
          />
        </div>
      </div>
    </div>
  </div>
</template>