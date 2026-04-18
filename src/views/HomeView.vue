<script setup>
import { computed, inject, onMounted, onBeforeUnmount, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'

import { useStudioStore } from '@/stores/studio'

const router = useRouter()
const studio = useStudioStore()
const isDark = inject('theme-is-dark', true)

const filters = reactive({
  query: '',
  status: 'all',
  sort: 'updated',
})

const createModalOpen = ref(false)
const createModalFocused = ref(false)
const createDraft = reactive({
  title: '',
  seriesName: '',
  intro: '',
})
const createValidation = ref(false)

let refreshTimer = null

const works = computed(() => studio.works)
const visibleWorks = computed(() => {
  let items = [...works.value]

  if (filters.query.trim()) {
    const keyword = filters.query.trim().toLowerCase()
    items = items.filter((work) =>
      [work.title, work.genre, work.summary, work.projectId]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(keyword)),
    )
  }

  if (filters.status !== 'all') {
    items = items.filter((work) => work.statusCode === filters.status)
  }

  if (filters.sort === 'title') {
    items.sort((a, b) => a.title.localeCompare(b.title, 'zh-CN'))
  } else if (filters.sort === 'status') {
    items.sort((a, b) => (a.status || '').localeCompare(b.status || '', 'zh-CN'))
  }

  return items
})

const pageCountText = computed(() => `共 ${visibleWorks.value.length} 部作品`)
const createErrors = computed(() => ({
  title: createDraft.title.trim() ? '' : '请输入小说标题',
}))
const canStartCreate = computed(() => !Object.values(createErrors.value).some(Boolean))

onMounted(async () => {
  await refreshPage()
  refreshTimer = window.setInterval(() => {
    void refreshPage(true)
  }, 15000)
})

onBeforeUnmount(() => {
  if (refreshTimer) {
    window.clearInterval(refreshTimer)
  }
})

async function refreshPage(silent = false) {
  await studio.loadHome()
  if (studio.project?.projectId) {
    await studio.loadStatus({ projectId: studio.project.projectId, silent })
  }
}

function openCreationModal() {
  createModalOpen.value = true
  createValidation.value = false
  createModalFocused.value = true
}

function closeCreationModal() {
  createModalOpen.value = false
  createValidation.value = false
}

function fieldError(field) {
  if (!createValidation.value) return ''
  return createErrors.value[field] || ''
}

function continueCreation() {
  createValidation.value = true
  if (!canStartCreate.value) return

  createModalOpen.value = false
  router.push({
    path: '/creation',
    query: {
      title: createDraft.title.trim(),
      intro: createDraft.intro.trim(),
      series: createDraft.seriesName.trim(),
    },
  })
}

async function openObservation(id) {
  await studio.selectWork(id)
  await router.push('/observation')
}

function statusPill(statusCode) {
  const map = {
    ready: '待启动',
    running: '运行中',
    paused: '已暂停',
    awaiting_human: '待确认',
    error: '异常',
  }
  return map[statusCode] || '草稿'
}

function statusPillClass(statusCode) {
  const darkMap = {
    ready: 'bg-slate-200 text-slate-900',
    running: 'bg-emerald-400 text-emerald-950',
    paused: 'bg-amber-300 text-amber-950',
    awaiting_human: 'bg-fuchsia-300 text-fuchsia-950',
    error: 'bg-rose-300 text-rose-950',
  }
  const lightMap = {
    ready: 'bg-slate-900 text-white',
    running: 'bg-emerald-600 text-white',
    paused: 'bg-amber-500 text-white',
    awaiting_human: 'bg-fuchsia-600 text-white',
    error: 'bg-rose-600 text-white',
  }
  const map = isDark.value ? darkMap : lightMap
  return map[statusCode] || (isDark.value ? 'bg-slate-200 text-slate-900' : 'bg-slate-900 text-white')
}

function formatProgress(work) {
  return `0卷 ${work.words || 0}章 · 0字`
}

function updatedText(work) {
  return work.updatedAt === '暂无' ? '刚刚创建' : work.updatedAt
}
</script>

<template>
  <div :class="['min-h-[calc(100vh-4rem)]', isDark ? 'bg-[#0a0a0a]' : 'bg-[#fcfcfb]']">
    <div class="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <section class="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <div class="flex items-center gap-2">
            <h1 :class="['text-3xl font-semibold tracking-tight', isDark ? 'text-white' : 'text-[#111111]']">我的小说</h1>
            <button
              type="button"
              :class="[
                'inline-flex h-7 w-7 items-center justify-center rounded-full border text-xs font-semibold transition',
                isDark ? 'border-white/10 bg-white/[0.04] text-[#aeb8c5] hover:text-white' : 'border-black/10 bg-black/[0.03] text-gray-600 hover:text-black',
              ]"
              title="查看本页说明"
            >
              ?
            </button>
          </div>
          <p :class="['mt-2 text-sm', isDark ? 'text-[#8893a3]' : 'text-gray-500']">{{ pageCountText }}</p>
        </div>

        <div class="flex items-center gap-3">
          <button
            type="button"
            :class="[
              'focus-ring inline-flex h-11 items-center gap-2 rounded-full px-5 text-sm font-semibold transition',
              isDark ? 'bg-white text-black hover:bg-[#ededed]' : 'bg-black text-white hover:bg-[#222222]',
            ]"
            @click="openCreationModal"
          >
            <span class="text-base leading-none">＋</span>
            <span>创建小说</span>
          </button>
        </div>
      </section>

      <div v-if="studio.error" :class="[
        'mt-6 rounded-2xl border px-4 py-3 text-sm',
        isDark ? 'border-[#f778ba]/35 bg-[#f778ba]/10 text-[#ffb6d5]' : 'border-rose-400/35 bg-rose-400/10 text-rose-700',
      ]">
        {{ studio.error }}
      </div>

      <section class="mt-8">
        <div class="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div class="flex min-w-0 flex-1 items-center gap-3">
            <div
              :class="[
                'flex min-w-0 flex-1 items-center gap-3 rounded-2xl border px-4 py-3',
                isDark ? 'border-white/10 bg-white/[0.03]' : 'border-black/10 bg-white',
              ]"
            >
              <span :class="isDark ? 'text-[#8893a3]' : 'text-gray-400'">⌕</span>
              <input
                v-model="filters.query"
                type="text"
                placeholder="搜索小说标题或系列..."
                :class="[
                  'w-full bg-transparent text-sm outline-none',
                  isDark ? 'text-white placeholder:text-[#6f7a89]' : 'text-black placeholder:text-gray-400',
                ]"
              />
            </div>
          </div>

          <div class="flex flex-wrap items-center gap-3">
            <select
              v-model="filters.status"
              :class="[
                'focus-ring h-11 rounded-2xl border px-4 text-sm',
                isDark ? 'border-white/10 bg-white/[0.03] text-white' : 'border-black/10 bg-white text-black',
              ]"
            >
              <option value="all">筛选</option>
              <option value="ready">待启动</option>
              <option value="running">运行中</option>
              <option value="paused">已暂停</option>
              <option value="awaiting_human">待确认</option>
              <option value="error">异常</option>
            </select>

            <select
              v-model="filters.sort"
              :class="[
                'focus-ring h-11 rounded-2xl border px-4 text-sm',
                isDark ? 'border-white/10 bg-white/[0.03] text-white' : 'border-black/10 bg-white text-black',
              ]"
            >
              <option value="updated">排序</option>
              <option value="title">按标题</option>
              <option value="status">按状态</option>
            </select>

            <button
              type="button"
              :class="[
                'focus-ring inline-flex h-11 items-center rounded-2xl border px-4 text-sm transition',
                isDark ? 'border-white/10 bg-white/[0.03] text-white hover:bg-white/[0.08]' : 'border-black/10 bg-white text-black hover:bg-black/[0.03]',
              ]"
            >
              分组
            </button>

            <button
              type="button"
              :class="[
                'focus-ring inline-flex h-11 w-11 items-center justify-center rounded-2xl border text-sm transition',
                isDark ? 'border-white/10 bg-white/[0.03] text-white hover:bg-white/[0.08]' : 'border-black/10 bg-white text-black hover:bg-black/[0.03]',
              ]"
              @click="refreshPage()"
            >
              ↻
            </button>
          </div>
        </div>

        <div :class="['mt-6 border-t', isDark ? 'border-white/10' : 'border-black/10']"></div>
      </section>

      <section class="mt-8">
        <div v-if="studio.loadingHome" class="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
          <div
            v-for="index in 4"
            :key="index"
            :class="[
              'overflow-hidden rounded-3xl border animate-pulse',
              isDark ? 'border-white/10 bg-white/[0.03]' : 'border-black/10 bg-white',
            ]"
          >
            <div :class="isDark ? 'h-72 bg-white/[0.06]' : 'h-72 bg-gray-100'"></div>
            <div class="space-y-3 p-5">
              <div :class="isDark ? 'h-4 rounded bg-white/[0.06]' : 'h-4 rounded bg-gray-100'"></div>
              <div :class="isDark ? 'h-4 w-2/3 rounded bg-white/[0.06]' : 'h-4 w-2/3 rounded bg-gray-100'"></div>
            </div>
          </div>
        </div>

        <div
          v-else-if="!visibleWorks.length"
          :class="[
            'rounded-3xl border px-6 py-14 text-center',
            isDark ? 'border-white/10 bg-white/[0.03]' : 'border-black/10 bg-white shadow-sm',
          ]"
        >
          <h2 :class="['text-xl font-semibold', isDark ? 'text-white' : 'text-[#111111]']">还没有可展示的小说</h2>
          <p :class="['mt-3 text-sm leading-6', isDark ? 'text-[#8893a3]' : 'text-gray-600']">
            你可以先创建一部小说，或者调整搜索/筛选条件。当前后端模式下通常只会返回当前项目。
          </p>
          <button
            type="button"
            :class="[
              'focus-ring mt-6 inline-flex h-11 items-center gap-2 rounded-full px-5 text-sm font-semibold transition',
              isDark ? 'bg-white text-black hover:bg-[#ededed]' : 'bg-black text-white hover:bg-[#222222]',
            ]"
            @click="openCreationModal"
          >
            <span class="text-base leading-none">＋</span>
            <span>创建小说</span>
          </button>
        </div>

        <div v-else class="grid gap-8 sm:grid-cols-2 xl:grid-cols-4">
          <article
            v-for="work in visibleWorks"
            :key="work.id"
            :class="[
              'group cursor-pointer overflow-hidden rounded-[28px] border transition hover:-translate-y-0.5',
              isDark ? 'border-white/10 bg-white/[0.03] hover:border-white/15' : 'border-black/10 bg-white shadow-sm hover:shadow-md',
            ]"
            @click="openObservation(work.id)"
          >
            <div class="relative h-[340px] overflow-hidden" :style="{ background: work.cover }">
              <div class="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,0.03),rgba(0,0,0,0.2))]"></div>
              <span :class="['absolute left-4 top-4 inline-flex rounded-full px-3 py-1 text-xs font-semibold', statusPillClass(work.statusCode)]">
                {{ statusPill(work.statusCode) }}
              </span>
              <div class="absolute inset-x-0 bottom-0 flex items-center justify-center p-8">
                <div class="flex h-20 w-20 items-center justify-center rounded-3xl border border-white/20 bg-white/10 text-3xl text-white/90 backdrop-blur-sm">
                  📘
                </div>
              </div>
            </div>

            <div class="p-5">
              <h2 :class="['line-clamp-2 text-lg font-semibold', isDark ? 'text-white' : 'text-[#111111]']">{{ work.title }}</h2>
              <p :class="['mt-2 text-sm', isDark ? 'text-[#aeb8c5]' : 'text-gray-600']">{{ formatProgress(work) }}</p>
              <div :class="['mt-3 flex items-center gap-2 text-sm', isDark ? 'text-[#8893a3]' : 'text-gray-500']">
                <span>◷</span>
                <span>{{ updatedText(work) }}</span>
              </div>
            </div>
          </article>
        </div>
      </section>
    </div>

    <div
      v-if="createModalOpen"
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4 py-8"
      @click.self="closeCreationModal"
    >
      <div
        :class="[
          'w-full max-w-2xl rounded-[28px] border p-6 shadow-2xl sm:p-8',
          isDark ? 'border-white/10 bg-[#111214]' : 'border-black/10 bg-white',
        ]"
      >
        <div class="flex items-start justify-between gap-4">
          <div>
            <h2 :class="['text-3xl font-semibold tracking-tight', isDark ? 'text-white' : 'text-[#111111]']">创建小说</h2>
            <p :class="['mt-2 text-sm', isDark ? 'text-[#8893a3]' : 'text-gray-500']">填写小说基本信息，开始创作</p>
          </div>
          <button
            type="button"
            :class="[
              'focus-ring inline-flex h-10 w-10 items-center justify-center rounded-full transition',
              isDark ? 'bg-white/[0.04] text-[#aeb8c5] hover:text-white' : 'bg-black/[0.03] text-gray-500 hover:text-black',
            ]"
            @click="closeCreationModal"
          >
            ✕
          </button>
        </div>

        <div class="mt-8 space-y-6">
          <div>
            <label :class="['mb-2 block text-sm font-medium', isDark ? 'text-white' : 'text-[#111111]']">
              小说标题 <span class="text-rose-500">*</span>
            </label>
            <input
              v-model="createDraft.title"
              :autofocus="createModalFocused"
              :class="[
                'focus-ring h-12 w-full rounded-2xl border px-4 text-sm outline-none',
                isDark ? 'border-white/10 bg-[#16181b] text-white placeholder:text-[#6f7a89]' : 'border-black/10 bg-white text-black placeholder:text-gray-400',
              ]"
              placeholder="请输入小说标题"
            />
            <p v-if="fieldError('title')" class="mt-2 text-sm text-rose-500">{{ fieldError('title') }}</p>
          </div>

          <div>
            <label :class="['mb-2 block text-sm font-medium', isDark ? 'text-white' : 'text-[#111111]']">系列名称</label>
            <input
              v-model="createDraft.seriesName"
              :class="[
                'focus-ring h-12 w-full rounded-2xl border px-4 text-sm outline-none',
                isDark ? 'border-white/10 bg-[#16181b] text-white placeholder:text-[#6f7a89]' : 'border-black/10 bg-white text-black placeholder:text-gray-400',
              ]"
              placeholder="选填：输入系列名称"
            />
          </div>

          <div>
            <label :class="['mb-2 block text-sm font-medium', isDark ? 'text-white' : 'text-[#111111]']">小说简介</label>
            <textarea
              v-model="createDraft.intro"
              rows="6"
              :class="[
                'focus-ring w-full resize-y rounded-2xl border px-4 py-3 text-sm outline-none',
                isDark ? 'border-white/10 bg-[#16181b] text-white placeholder:text-[#6f7a89]' : 'border-black/10 bg-white text-black placeholder:text-gray-400',
              ]"
              placeholder="输入小说简介"
            />
          </div>
        </div>

        <div class="mt-8 flex items-center justify-end gap-3">
          <button
            type="button"
            :class="[
              'focus-ring inline-flex h-11 items-center rounded-2xl border px-5 text-sm font-semibold transition',
              isDark ? 'border-white/10 bg-white/[0.04] text-white hover:bg-white/[0.08]' : 'border-black/10 bg-white text-[#111111] hover:bg-black/[0.03]',
            ]"
            @click="closeCreationModal"
          >
            取消
          </button>
          <button
            type="button"
            :class="[
              'focus-ring inline-flex h-11 items-center rounded-2xl px-5 text-sm font-semibold transition',
              canStartCreate
                ? (isDark ? 'bg-white text-black hover:bg-[#ededed]' : 'bg-black text-white hover:bg-[#222222]')
                : (isDark ? 'bg-white/10 text-[#8893a3]' : 'bg-gray-200 text-gray-500'),
            ]"
            @click="continueCreation"
          >
            创建小说
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
