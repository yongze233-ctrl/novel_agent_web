<script setup>
import { computed, onMounted, reactive, ref, inject } from 'vue'
import { useRouter } from 'vue-router'

import { useStudioStore } from '@/stores/studio'

const router = useRouter()
const studio = useStudioStore()
const isDark = inject('theme-is-dark', true)
const step = ref(1)
const isSubmitting = ref(false)

const form = reactive({
  title: '',
  projectRoot: '',
  genre: '都市灵异悬疑',
  intro: '',
  background: '',
  characters: '',
  authorStyleSkill: '',
  targetChapters: 500,
  targetVolumes: 10,
  chunkSize: 1,
  humanTimeoutHours: 48,
  outlineMarkdown: '',
})

const genres = ['都市灵异悬疑', '科幻悬疑', '都市奇幻', '青春成长', '古风权谋', '赛博冒险']
const fallbackStyleSkills = [
  {
    id: 'style-slow-burn-suspense',
    label: 'Skill·慢燃关系悬疑',
    description: '偏关系递进、慢热悬疑、对话和情绪层次更稳。',
  },
  {
    id: 'style-pressure-horror',
    label: 'Skill·压迫式怪谈',
    description: '偏压迫感、惊悚、怪谈氛围推进。',
  },
]

const styleOptions = computed(() => (studio.styleSkills.length ? studio.styleSkills : fallbackStyleSkills))
const compiledIntro = computed(() =>
  [
    form.intro.trim(),
    form.background.trim() ? `背景设定：${form.background.trim()}` : '',
    form.characters.trim() ? `角色小传：${form.characters.trim()}` : '',
  ]
    .filter(Boolean)
    .join('\n\n'),
)

const canNext = computed(() => {
  if (step.value === 1) return form.title.trim() && form.projectRoot.trim() && form.genre
  if (step.value === 2) return compiledIntro.value
  return form.authorStyleSkill && form.targetChapters > 0 && form.targetVolumes > 0
})

onMounted(async () => {
  await studio.loadStyleSkills()
  setDefaultStyleSkill()
})

function setDefaultStyleSkill() {
  if (!form.authorStyleSkill && styleOptions.value.length) {
    form.authorStyleSkill = styleOptions.value[0].id
  }
}

function applyTemplate(type) {
  if (type === 'sci-fi') {
    form.title = '星门之后'
    form.projectRoot = 'F:\\\\my-vault\\\\CN\\\\星门之后'
    form.genre = '科幻悬疑'
    form.intro = '一个能看见星门污染痕迹的调查员，被卷入一桩不断重演的失踪案。'
    form.background = '近未来星港城市，星门航线频繁出现记忆污染事件。'
    form.characters = '主角是事故调查员，擅长从残缺日志中还原真相。'
  } else {
    form.title = '雾线边界'
    form.projectRoot = 'F:\\\\my-vault\\\\CN\\\\雾线边界'
    form.genre = '都市灵异悬疑'
    form.intro = '旧书店店主在雨夜听见遗失物品的声音，由此进入城市被折叠的边界。'
    form.background = '城市每逢雨夜会出现不可见的边界，边界内时间流速不同。'
    form.characters = '主角经营旧书店，能听见遗失物品残留的声音。'
  }
  setDefaultStyleSkill()
}

async function generateOutline() {
  setDefaultStyleSkill()
  const draft = await studio.generateOutlineDraft({
    ...form,
    intro: compiledIntro.value,
  })
  form.outlineMarkdown = draft?.outlineMarkdown || ''
  step.value = 3
}

async function submit() {
  isSubmitting.value = true
  setDefaultStyleSkill()

  try {
    if (!form.outlineMarkdown.trim()) {
      await generateOutline()
    }

    await studio.createNovel({
      ...form,
      intro: compiledIntro.value,
    })
    await router.push('/observation')
    await studio.startAgent()
  } finally {
    isSubmitting.value = false
  }
}
</script>

<template>
  <div class="min-h-screen" :class="isDark ? 'bg-[#0b0d10]' : 'bg-[#f9f8f5]'">
    <!-- 主容器 (马良写作 1280px 宽度) -->
    <div class="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      <!-- 页面标题 -->
      <header class="mb-8">
        <p :class="[
          'text-sm font-medium',
          isDark ? 'text-[#49dcb1]' : 'text-emerald-600'
        ]">Creation</p>
        <h1 :class="[
          'mt-2 text-3xl font-semibold tracking-tight sm:text-4xl',
          isDark ? 'text-white' : 'text-[#0d0d0d]'
        ]" style="font-family: 'Lora', serif;">灵感孵化器</h1>
        <p :class="[
          'mt-3 max-w-2xl text-sm leading-6',
          isDark ? 'text-[#aeb8c5]' : 'text-gray-700'
        ]">
          按后端 Forge API 生成大纲、保存立项信息，并初始化小说工作流。
        </p>
      </header>

      <!-- 错误显示 -->
      <div v-if="studio.forgeError" :class="[
        'mb-6 rounded-lg border px-4 py-3 text-sm',
        isDark 
          ? 'border-[#f778ba]/35 bg-[#f778ba]/10 text-[#ffb6d5]' 
          : 'border-rose-400/35 bg-rose-400/10 text-rose-700'
      ]">
        {{ studio.forgeError }}
      </div>

      <!-- 主内容区 -->
      <div class="grid gap-6 md:gap-8 lg:grid-cols-3">
        <!-- 左侧栏: 步骤导航与模板 -->
        <div class="space-y-6">
          <!-- 步骤指示器 (优化版) -->
          <div :class="[
            'rounded-xl border p-5',
            isDark 
              ? 'border-white/10 bg-white/[0.045]' 
              : 'border-black/10 bg-white shadow-sm'
          ]">
            <h3 :class="[
              'mb-4 text-lg font-semibold',
              isDark ? 'text-white' : 'text-[#0d0d0d]'
            ]">创作流程</h3>
            
            <div class="space-y-4">
              <!-- 步骤 1 -->
              <div class="relative">
                <div class="flex items-start gap-3">
                  <div :class="[
                    'grid h-10 w-10 flex-shrink-0 place-items-center rounded-full border-2 text-sm font-bold transition-all',
                    step >= 1 
                      ? (isDark 
                          ? 'border-[#49dcb1] bg-[#49dcb1] text-[#07100d]' 
                          : 'border-emerald-500 bg-emerald-500 text-white')
                      : (isDark 
                          ? 'border-white/20 text-[#8893a3]' 
                          : 'border-black/20 text-gray-500')
                  ]">
                    {{ step > 1 ? '✓' : '1' }}
                  </div>
                  <div class="min-w-0 flex-1 pt-1">
                    <h4 :class="[
                      'text-sm font-semibold',
                      step >= 1 
                        ? (isDark ? 'text-white' : 'text-[#0d0d0d]')
                        : (isDark ? 'text-[#8893a3]' : 'text-gray-500')
                    ]">立项信息</h4>
                    <p :class="[
                      'mt-1 text-xs',
                      isDark ? 'text-[#8893a3]' : 'text-gray-600'
                    ]">设置书名、存储路径与题材类型</p>
                  </div>
                </div>
                <!-- 连接线 -->
                <div v-if="step < 3" class="absolute left-5 top-10 h-6 w-px -translate-x-1/2" :class="isDark ? 'bg-white/20' : 'bg-black/20'"></div>
              </div>

              <!-- 步骤 2 -->
              <div class="relative">
                <div class="flex items-start gap-3">
                  <div :class="[
                    'grid h-10 w-10 flex-shrink-0 place-items-center rounded-full border-2 text-sm font-bold transition-all',
                    step >= 2 
                      ? (isDark 
                          ? 'border-[#58a6ff] bg-[#58a6ff] text-[#07100d]' 
                          : 'border-blue-500 bg-blue-500 text-white')
                      : (isDark 
                          ? 'border-white/20 text-[#8893a3]' 
                          : 'border-black/20 text-gray-500')
                  ]">
                    {{ step > 2 ? '✓' : '2' }}
                  </div>
                  <div class="min-w-0 flex-1 pt-1">
                    <h4 :class="[
                      'text-sm font-semibold',
                      step >= 2 
                        ? (isDark ? 'text-white' : 'text-[#0d0d0d]')
                        : (isDark ? 'text-[#8893a3]' : 'text-gray-500')
                    ]">简介与大纲</h4>
                    <p :class="[
                      'mt-1 text-xs',
                      isDark ? 'text-[#8893a3]' : 'text-gray-600'
                    ]">填写故事核心、生成 AI 大纲草案</p>
                  </div>
                </div>
                <!-- 连接线 -->
                <div v-if="step < 3" class="absolute left-5 top-10 h-6 w-px -translate-x-1/2" :class="isDark ? 'bg-white/20' : 'bg-black/20'"></div>
              </div>

              <!-- 步骤 3 -->
              <div class="relative">
                <div class="flex items-start gap-3">
                  <div :class="[
                    'grid h-10 w-10 flex-shrink-0 place-items-center rounded-full border-2 text-sm font-bold transition-all',
                    step >= 3 
                      ? (isDark 
                          ? 'border-[#f778ba] bg-[#f778ba] text-[#07100d]' 
                          : 'border-pink-500 bg-pink-500 text-white')
                      : (isDark 
                          ? 'border-white/20 text-[#8893a3]' 
                          : 'border-black/20 text-gray-500')
                  ]">
                    {{ step === 3 ? '3' : '✓' }}
                  </div>
                  <div class="min-w-0 flex-1 pt-1">
                    <h4 :class="[
                      'text-sm font-semibold',
                      step >= 3 
                        ? (isDark ? 'text-white' : 'text-[#0d0d0d]')
                        : (isDark ? 'text-[#8893a3]' : 'text-gray-500')
                    ]">工作流参数</h4>
                    <p :class="[
                      'mt-1 text-xs',
                      isDark ? 'text-[#8893a3]' : 'text-gray-600'
                    ]">配置风格 Skill 与运行参数</p>
                  </div>
                </div>
              </div>
            </div>

            <!-- 进度指示 -->
            <div class="mt-6">
              <div class="mb-2 flex items-center justify-between text-xs">
                <span :class="isDark ? 'text-[#8893a3]' : 'text-gray-600'">当前进度</span>
                <span :class="isDark ? 'text-white' : 'text-[#0d0d0d]'">{{ step }}/3 步骤</span>
              </div>
              <div class="h-2 overflow-hidden rounded-full" :class="isDark ? 'bg-white/[0.08]' : 'bg-black/[0.08]'">
                <div 
                  class="h-full rounded-full transition-all duration-300" 
                  :class="step === 1 ? 'w-1/3' : step === 2 ? 'w-2/3' : 'w-full'"
                  :style="{
                    background: isDark 
                      ? (step === 1 ? '#49dcb1' : step === 2 ? '#58a6ff' : '#f778ba')
                      : (step === 1 ? '#10b981' : step === 2 ? '#3b82f6' : '#ec4899')
                  }"
                ></div>
              </div>
            </div>
          </div>

          <!-- 模板区域 -->
          <div :class="[
            'rounded-xl border p-5',
            isDark 
              ? 'border-white/10 bg-white/[0.045]' 
              : 'border-black/10 bg-white shadow-sm'
          ]">
            <h3 :class="[
              'mb-4 text-lg font-semibold',
              isDark ? 'text-white' : 'text-[#0d0d0d]'
            ]">快速模板</h3>
            <p :class="[
              'mb-4 text-sm',
              isDark ? 'text-[#8893a3]' : 'text-gray-600'
            ]">
              点击下方模板快速填充表单，加速创作流程。
            </p>
            
            <div class="space-y-3">
              <button
                type="button"
                :class="[
                  'focus-ring w-full rounded-lg border p-4 text-left transition hover:scale-[1.02]',
                  isDark 
                    ? 'border-white/10 bg-white/[0.04] hover:bg-white/[0.08]' 
                    : 'border-black/10 bg-black/[0.04] hover:bg-black/[0.08]'
                ]"
                @click="applyTemplate('sci-fi')"
              >
                <div class="flex items-center gap-3">
                  <div :class="[
                    'grid h-10 w-10 place-items-center rounded-lg',
                    isDark ? 'bg-[#58a6ff]/10' : 'bg-blue-50'
                  ]">
                    <svg viewBox="0 0 24 24" class="h-5 w-5" :class="isDark ? 'text-[#8fc5ff]' : 'text-blue-600'" fill="none" aria-hidden="true">
                      <path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z" stroke="currentColor" stroke-width="2" stroke-linejoin="round" />
                    </svg>
                  </div>
                  <div>
                    <h4 :class="[
                      'font-medium',
                      isDark ? 'text-white' : 'text-[#0d0d0d]'
                    ]">科幻悬疑</h4>
                    <p :class="[
                      'mt-1 text-xs',
                      isDark ? 'text-[#8893a3]' : 'text-gray-600'
                    ]">《星门之后》- 星港记忆污染调查</p>
                  </div>
                </div>
              </button>
              
              <button
                type="button"
                :class="[
                  'focus-ring w-full rounded-lg border p-4 text-left transition hover:scale-[1.02]',
                  isDark 
                    ? 'border-white/10 bg-white/[0.04] hover:bg-white/[0.08]' 
                    : 'border-black/10 bg-black/[0.04] hover:bg-black/[0.08]'
                ]"
                @click="applyTemplate('urban')"
              >
                <div class="flex items-center gap-3">
                  <div :class="[
                    'grid h-10 w-10 place-items-center rounded-lg',
                    isDark ? 'bg-[#f778ba]/10' : 'bg-pink-50'
                  ]">
                    <svg viewBox="0 0 24 24" class="h-5 w-5" :class="isDark ? 'text-[#ff9ccc]' : 'text-pink-600'" fill="none" aria-hidden="true">
                      <path d="M12 3v18M5 12h14M4 7l4 4-4 4m16-8-4 4 4 4" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                    </svg>
                  </div>
                  <div>
                    <h4 :class="[
                      'font-medium',
                      isDark ? 'text-white' : 'text-[#0d0d0d]'
                    ]">都市灵异</h4>
                    <p :class="[
                      'mt-1 text-xs',
                      isDark ? 'text-[#8893a3]' : 'text-gray-600'
                    ]">《雾线边界》- 雨夜折叠空间探索</p>
                  </div>
                </div>
              </button>
            </div>
          </div>
        </div>

        <!-- 右侧主表单区域 (占2/3宽度) -->
        <div class="lg:col-span-2">
          <form :class="[
            'rounded-xl border p-6 lg:p-8',
            isDark 
              ? 'border-white/10 bg-white/[0.045]' 
              : 'border-black/10 bg-white shadow-sm'
          ]" @submit.prevent="submit">
            <!-- 步骤 1: 立项信息 -->
            <div v-if="step === 1" class="space-y-6">
              <div>
                <h3 :class="[
                  'text-xl font-semibold',
                  isDark ? 'text-white' : 'text-[#0d0d0d]'
                ]">基础信息</h3>
                <p :class="[
                  'mt-1 text-sm',
                  isDark ? 'text-[#8893a3]' : 'text-gray-600'
                ]">
                  为您的创作项目设置基本标识与存储路径。
                </p>
              </div>

              <div class="grid gap-5">
                <div>
                  <label for="title" :class="[
                    'mb-2 block text-sm font-medium',
                    isDark ? 'text-white' : 'text-[#0d0d0d]'
                  ]">书名</label>
                  <input
                    id="title"
                    v-model="form.title"
                    :class="[
                      'focus-ring h-12 w-full rounded-lg border px-4 placeholder:text-[#6f7a89]',
                      isDark 
                        ? 'border-white/10 bg-white/[0.045] text-white' 
                        : 'border-black/10 bg-gray-50 text-black placeholder:text-gray-500'
                    ]"
                    placeholder="例如：阴阳眼·第七号档案"
                  />
                </div>

                <div>
                  <label for="projectRoot" :class="[
                    'mb-2 block text-sm font-medium',
                    isDark ? 'text-white' : 'text-[#0d0d0d]'
                  ]">项目根目录</label>
                  <input
                    id="projectRoot"
                    v-model="form.projectRoot"
                    :class="[
                      'focus-ring h-12 w-full rounded-lg border px-4 placeholder:text-[#6f7a89]',
                      isDark 
                        ? 'border-white/10 bg-white/[0.045] text-white' 
                        : 'border-black/10 bg-gray-50 text-black placeholder:text-gray-500'
                    ]"
                    placeholder="例如：F:\my-vault\CN\新小说A"
                  />
                </div>

                <div>
                  <label for="genre" :class="[
                    'mb-2 block text-sm font-medium',
                    isDark ? 'text-white' : 'text-[#0d0d0d]'
                  ]">类型标签</label>
                  <select 
                    id="genre" 
                    v-model="form.genre" 
                    :class="[
                      'focus-ring h-12 w-full rounded-lg border px-4',
                      isDark 
                        ? 'border-white/10 bg-white/[0.045] text-white' 
                        : 'border-black/10 bg-gray-50 text-black'
                    ]"
                  >
                    <option v-for="genre in genres" :key="genre" :value="genre">{{ genre }}</option>
                  </select>
                </div>
              </div>
            </div>

            <!-- 步骤 2: 简介与大纲 -->
            <div v-else-if="step === 2" class="space-y-6">
              <div>
                <h3 :class="[
                  'text-xl font-semibold',
                  isDark ? 'text-white' : 'text-[#0d0d0d]'
                ]">故事构思</h3>
                <p :class="[
                  'mt-1 text-sm',
                  isDark ? 'text-[#8893a3]' : 'text-gray-600'
                ]">
                  填写故事核心要素，AI 将基于此生成详细大纲。
                </p>
              </div>

              <div class="space-y-5">
                <div>
                  <label for="intro" :class="[
                    'mb-2 block text-sm font-medium',
                    isDark ? 'text-white' : 'text-[#0d0d0d]'
                  ]">故事简介</label>
                  <textarea
                    id="intro"
                    v-model="form.intro"
                    rows="4"
                    :class="[
                      'focus-ring w-full resize-y rounded-lg border px-4 py-3 placeholder:text-[#6f7a89]',
                      isDark 
                        ? 'border-white/10 bg-white/[0.045] text-white' 
                        : 'border-black/10 bg-gray-50 text-black placeholder:text-gray-500'
                    ]"
                    placeholder="一个能看见异常痕迹的人，被卷入一桩不断重演的旧案。"
                  />
                </div>

                <div>
                  <label for="background" :class="[
                    'mb-2 block text-sm font-medium',
                    isDark ? 'text-white' : 'text-[#0d0d0d]'
                  ]">背景设定</label>
                  <textarea
                    id="background"
                    v-model="form.background"
                    rows="4"
                    :class="[
                      'focus-ring w-full resize-y rounded-lg border px-4 py-3 placeholder:text-[#6f7a89]',
                      isDark 
                        ? 'border-white/10 bg-white/[0.045] text-white' 
                        : 'border-black/10 bg-gray-50 text-black placeholder:text-gray-500'
                    ]"
                    placeholder="补充世界观、地点、时代和核心规则。"
                  />
                </div>

                <div>
                  <label for="characters" :class="[
                    'mb-2 block text-sm font-medium',
                    isDark ? 'text-white' : 'text-[#0d0d0d]'
                  ]">角色小传</label>
                  <textarea
                    id="characters"
                    v-model="form.characters"
                    rows="4"
                    :class="[
                      'focus-ring w-full resize-y rounded-lg border px-4 py-3 placeholder:text-[#6f7a89]',
                      isDark 
                        ? 'border-white/10 bg-white/[0.045] text-white' 
                        : 'border-black/10 bg-gray-50 text-black placeholder:text-gray-500'
                    ]"
                    placeholder="补充主角、对手和关键配角关系。"
                  />
                </div>

                <button
                  type="button"
                  :class="[
                    'focus-ring inline-flex h-12 w-full items-center justify-center gap-3 rounded-lg border px-4 text-sm font-semibold transition disabled:opacity-40',
                    isDark 
                      ? 'border-[#58a6ff]/35 bg-[#58a6ff]/10 text-[#8fc5ff] hover:bg-[#58a6ff]/15' 
                      : 'border-blue-400/35 bg-blue-400/10 text-blue-700 hover:bg-blue-400/15'
                  ]"
                  :disabled="!canNext || studio.loadingForge"
                  @click="generateOutline"
                >
                  <svg viewBox="0 0 24 24" class="h-5 w-5" fill="none" aria-hidden="true">
                    <path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z" stroke="currentColor" stroke-width="2" stroke-linejoin="round" />
                  </svg>
                  {{ studio.loadingForge ? 'AI 生成中...' : '生成大纲草案' }}
                </button>
              </div>
            </div>

            <!-- 步骤 3: 工作流参数 -->
            <div v-else class="space-y-6">
              <div>
                <h3 :class="[
                  'text-xl font-semibold',
                  isDark ? 'text-white' : 'text-[#0d0d0d]'
                ]">工作流配置</h3>
                <p :class="[
                  'mt-1 text-sm',
                  isDark ? 'text-[#8893a3]' : 'text-gray-600'
                ]">
                  配置 AI 创作风格与运行参数，启动多智能体协作流程。
                </p>
              </div>

              <div class="space-y-6">
                <div>
                  <label for="authorStyleSkill" :class="[
                    'mb-2 block text-sm font-medium',
                    isDark ? 'text-white' : 'text-[#0d0d0d]'
                  ]">风格 Skill</label>
                  <select
                    id="authorStyleSkill"
                    v-model="form.authorStyleSkill"
                    :class="[
                      'focus-ring h-12 w-full rounded-lg border px-4',
                      isDark 
                        ? 'border-white/10 bg-white/[0.045] text-white' 
                        : 'border-black/10 bg-gray-50 text-black'
                    ]"
                  >
                    <option v-for="style in styleOptions" :key="style.id" :value="style.id">{{ style.label }}</option>
                  </select>
                  <p :class="[
                    'mt-2 text-sm leading-5',
                    isDark ? 'text-[#8893a3]' : 'text-gray-600'
                  ]">
                    {{ styleOptions.find((style) => style.id === form.authorStyleSkill)?.description || '由后端返回可选风格。' }}
                  </p>
                </div>

                <div class="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label for="targetChapters" :class="[
                      'mb-2 block text-sm font-medium',
                      isDark ? 'text-white' : 'text-[#0d0d0d]'
                    ]">目标章节数</label>
                    <input
                      id="targetChapters"
                      v-model.number="form.targetChapters"
                      type="number"
                      min="1"
                      :class="[
                        'focus-ring h-12 w-full rounded-lg border px-4',
                        isDark 
                          ? 'border-white/10 bg-white/[0.045] text-white' 
                          : 'border-black/10 bg-gray-50 text-black'
                      ]"
                    />
                  </div>

                  <div>
                    <label for="targetVolumes" :class="[
                      'mb-2 block text-sm font-medium',
                      isDark ? 'text-white' : 'text-[#0d0d0d]'
                    ]">目标卷数</label>
                    <input
                      id="targetVolumes"
                      v-model.number="form.targetVolumes"
                      type="number"
                      min="1"
                      :class="[
                        'focus-ring h-12 w-full rounded-lg border px-4',
                        isDark 
                          ? 'border-white/10 bg-white/[0.045] text-white' 
                          : 'border-black/10 bg-gray-50 text-black'
                      ]"
                    />
                  </div>
                </div>

                <div class="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label for="chunkSize" :class="[
                      'mb-2 block text-sm font-medium',
                      isDark ? 'text-white' : 'text-[#0d0d0d]'
                    ]">Chunk Size</label>
                    <input
                      id="chunkSize"
                      v-model.number="form.chunkSize"
                      type="number"
                      min="1"
                      :class="[
                        'focus-ring h-12 w-full rounded-lg border px-4',
                        isDark 
                          ? 'border-white/10 bg-white/[0.045] text-white' 
                          : 'border-black/10 bg-gray-50 text-black'
                      ]"
                    />
                  </div>

                  <div>
                    <label for="humanTimeoutHours" :class="[
                      'mb-2 block text-sm font-medium',
                      isDark ? 'text-white' : 'text-[#0d0d0d]'
                    ]">人工超时小时</label>
                    <input
                      id="humanTimeoutHours"
                      v-model.number="form.humanTimeoutHours"
                      type="number"
                      min="1"
                      :class="[
                        'focus-ring h-12 w-full rounded-lg border px-4',
                        isDark 
                          ? 'border-white/10 bg-white/[0.045] text-white' 
                          : 'border-black/10 bg-gray-50 text-black'
                      ]"
                    />
                  </div>
                </div>

                <div>
                  <label for="outlineMarkdown" :class="[
                    'mb-2 block text-sm font-medium',
                    isDark ? 'text-white' : 'text-[#0d0d0d]'
                  ]">大纲草案 Markdown</label>
                  <textarea
                    id="outlineMarkdown"
                    v-model="form.outlineMarkdown"
                    rows="10"
                    :class="[
                      'focus-ring w-full resize-y rounded-lg border px-4 py-3 font-mono text-sm placeholder:text-[#6f7a89]',
                      isDark 
                        ? 'border-white/10 bg-white/[0.045] text-white' 
                        : 'border-black/10 bg-gray-50 text-black placeholder:text-gray-500'
                    ]"
                    placeholder="可以先点击'生成大纲草案'，也可以手动粘贴后端认可的大纲。"
                  />
                </div>
              </div>
            </div>

            <!-- 表单底部导航 -->
            <div :class="[
              'mt-8 flex flex-col-reverse gap-3 border-t pt-6 sm:flex-row sm:justify-between',
              isDark ? 'border-white/10' : 'border-black/10'
            ]">
              <button
                type="button"
                :class="[
                  'focus-ring inline-flex h-12 items-center justify-center gap-2 rounded-lg border px-5 text-sm font-semibold transition disabled:opacity-40',
                  isDark 
                    ? 'border-white/10 bg-white/[0.04] text-white hover:bg-white/[0.08]' 
                    : 'border-black/10 bg-black/[0.04] text-black hover:bg-black/[0.08]'
                ]"
                :disabled="step === 1 || studio.loadingForge || isSubmitting"
                @click="step -= 1"
              >
                <svg viewBox="0 0 24 24" class="h-5 w-5" fill="none" aria-hidden="true">
                  <path d="m15 6-6 6 6 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                </svg>
                上一步
              </button>

              <button
                v-if="step < 3"
                type="button"
                :class="[
                  'focus-ring inline-flex h-12 items-center justify-center gap-2 rounded-lg px-5 text-sm font-semibold transition disabled:opacity-40',
                  isDark 
                    ? 'bg-[#49dcb1] text-[#07100d] hover:bg-[#77f0cf]' 
                    : 'bg-emerald-600 text-white hover:bg-emerald-700'
                ]"
                :disabled="!canNext || studio.loadingForge || isSubmitting"
                @click="step += 1"
              >
                下一步
                <svg viewBox="0 0 24 24" class="h-5 w-5" fill="none" aria-hidden="true">
                  <path d="m9 6 6 6-6 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                </svg>
              </button>
              <button
                v-else
                type="submit"
                :class="[
                  'focus-ring inline-flex h-12 items-center justify-center gap-2 rounded-lg px-5 text-sm font-semibold transition disabled:opacity-40',
                  isDark 
                    ? 'bg-[#49dcb1] text-[#07100d] hover:bg-[#77f0cf]' 
                    : 'bg-emerald-600 text-white hover:bg-emerald-700'
                ]"
                :disabled="!canNext || studio.loadingForge || isSubmitting"
              >
                <svg viewBox="0 0 24 24" class="h-5 w-5" fill="none" aria-hidden="true">
                  <path d="M8 5v14l11-7L8 5Z" fill="currentColor" />
                </svg>
                {{ isSubmitting ? '提交中...' : '保存并启动 Agent' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  </div>
</template>