<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'

import { useStudioStore } from '@/stores/studio'

const router = useRouter()
const studio = useStudioStore()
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
    form.projectRoot = 'F:\\my-vault\\CN\\星门之后'
    form.genre = '科幻悬疑'
    form.intro = '一个能看见星门污染痕迹的调查员，被卷入一桩不断重演的失踪案。'
    form.background = '近未来星港城市，星门航线频繁出现记忆污染事件。'
    form.characters = '主角是事故调查员，擅长从残缺日志中还原真相。'
  } else {
    form.title = '雾线边界'
    form.projectRoot = 'F:\\my-vault\\CN\\雾线边界'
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
  <section class="px-4 py-5 sm:px-6 lg:px-8 lg:py-8">
    <header>
      <p class="text-sm font-medium text-[#49dcb1]">Creation</p>
      <h1 class="mt-2 text-3xl font-semibold tracking-normal text-white sm:text-4xl">灵感孵化器</h1>
      <p class="mt-3 max-w-2xl text-sm leading-6 text-[#aeb8c5]">
        按后端 Forge API 生成大纲、保存立项信息，并初始化小说工作流。
      </p>
    </header>

    <div v-if="studio.forgeError" class="mt-5 rounded-lg border border-[#f778ba]/35 bg-[#f778ba]/10 px-4 py-3 text-sm text-[#ffb6d5]">
      {{ studio.forgeError }}
    </div>

    <div class="mt-7 grid gap-6 xl:grid-cols-[260px_1fr]">
      <aside class="rounded-lg border border-white/10 bg-white/[0.045] p-4">
        <div class="grid gap-3">
          <button
            v-for="item in [1, 2, 3]"
            :key="item"
            type="button"
            class="focus-ring flex min-h-12 items-center gap-3 rounded-lg border px-3 text-left transition"
            :class="step === item ? 'border-[#49dcb1]/50 bg-[#49dcb1]/10 text-white' : 'border-white/10 bg-white/[0.03] text-[#aeb8c5]'"
            @click="step = item"
          >
            <span class="grid h-7 w-7 place-items-center rounded-md bg-white/[0.08] text-sm font-semibold">{{ item }}</span>
            <span>
              <span class="block text-sm font-medium">{{ item === 1 ? '立项信息' : item === 2 ? '简介与大纲' : '工作流参数' }}</span>
              <span class="block text-xs text-[#8893a3]">{{ item === 1 ? '路径与题材' : item === 2 ? '草案生成' : '风格与 Runner' }}</span>
            </span>
          </button>
        </div>

        <div class="mt-5 border-t border-white/10 pt-5">
          <p class="text-xs font-medium text-[#8893a3]">预设模板</p>
          <div class="mt-3 grid gap-2">
            <button
              type="button"
              class="focus-ring rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2 text-left text-sm text-white transition hover:bg-white/[0.08]"
              @click="applyTemplate('sci-fi')"
            >
              科幻悬疑
            </button>
            <button
              type="button"
              class="focus-ring rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2 text-left text-sm text-white transition hover:bg-white/[0.08]"
              @click="applyTemplate('urban')"
            >
              都市灵异
            </button>
          </div>
        </div>
      </aside>

      <form class="rounded-lg border border-white/10 bg-white/[0.045] p-5 lg:p-6" @submit.prevent="submit">
        <div v-if="step === 1" class="grid gap-5">
          <div>
            <label for="title" class="mb-2 block text-sm font-medium text-white">书名</label>
            <input
              id="title"
              v-model="form.title"
              class="focus-ring min-h-11 w-full rounded-lg border border-white/10 bg-[#0d1014] px-3 text-white placeholder:text-[#6f7a89]"
              placeholder="例如：阴阳眼·第七号档案"
            />
          </div>

          <div>
            <label for="projectRoot" class="mb-2 block text-sm font-medium text-white">项目根目录</label>
            <input
              id="projectRoot"
              v-model="form.projectRoot"
              class="focus-ring min-h-11 w-full rounded-lg border border-white/10 bg-[#0d1014] px-3 text-white placeholder:text-[#6f7a89]"
              placeholder="例如：F:\my-vault\CN\新小说A"
            />
          </div>

          <div>
            <label for="genre" class="mb-2 block text-sm font-medium text-white">类型标签</label>
            <select id="genre" v-model="form.genre" class="focus-ring min-h-11 w-full rounded-lg border border-white/10 bg-[#0d1014] px-3 text-white">
              <option v-for="genre in genres" :key="genre" :value="genre">{{ genre }}</option>
            </select>
          </div>
        </div>

        <div v-else-if="step === 2" class="grid gap-5">
          <div>
            <label for="intro" class="mb-2 block text-sm font-medium text-white">故事简介</label>
            <textarea
              id="intro"
              v-model="form.intro"
              rows="4"
              class="focus-ring w-full resize-y rounded-lg border border-white/10 bg-[#0d1014] px-3 py-3 text-white placeholder:text-[#6f7a89]"
              placeholder="一个能看见异常痕迹的人，被卷入一桩不断重演的旧案。"
            />
          </div>

          <div>
            <label for="background" class="mb-2 block text-sm font-medium text-white">背景设定</label>
            <textarea
              id="background"
              v-model="form.background"
              rows="4"
              class="focus-ring w-full resize-y rounded-lg border border-white/10 bg-[#0d1014] px-3 py-3 text-white placeholder:text-[#6f7a89]"
              placeholder="补充世界观、地点、时代和核心规则。"
            />
          </div>

          <div>
            <label for="characters" class="mb-2 block text-sm font-medium text-white">角色小传</label>
            <textarea
              id="characters"
              v-model="form.characters"
              rows="4"
              class="focus-ring w-full resize-y rounded-lg border border-white/10 bg-[#0d1014] px-3 py-3 text-white placeholder:text-[#6f7a89]"
              placeholder="补充主角、对手和关键配角关系。"
            />
          </div>

          <button
            type="button"
            class="focus-ring inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-[#58a6ff]/35 bg-[#58a6ff]/10 px-4 text-sm font-semibold text-[#8fc5ff] transition hover:bg-[#58a6ff]/15 disabled:opacity-40"
            :disabled="!canNext || studio.loadingForge"
            @click="generateOutline"
          >
            <svg viewBox="0 0 24 24" class="h-5 w-5" fill="none" aria-hidden="true">
              <path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z" stroke="currentColor" stroke-width="2" stroke-linejoin="round" />
            </svg>
            {{ studio.loadingForge ? '生成中' : '生成大纲草案' }}
          </button>
        </div>

        <div v-else class="grid gap-6">
          <div>
            <label for="authorStyleSkill" class="mb-2 block text-sm font-medium text-white">风格 Skill</label>
            <select
              id="authorStyleSkill"
              v-model="form.authorStyleSkill"
              class="focus-ring min-h-11 w-full rounded-lg border border-white/10 bg-[#0d1014] px-3 text-white"
            >
              <option v-for="style in styleOptions" :key="style.id" :value="style.id">{{ style.label }}</option>
            </select>
            <p class="mt-2 text-xs leading-5 text-[#8893a3]">
              {{ styleOptions.find((style) => style.id === form.authorStyleSkill)?.description || '由后端返回可选风格。' }}
            </p>
          </div>

          <div class="grid gap-5 sm:grid-cols-2">
            <div>
              <label for="targetChapters" class="mb-2 block text-sm font-medium text-white">目标章节数</label>
              <input
                id="targetChapters"
                v-model.number="form.targetChapters"
                type="number"
                min="1"
                class="focus-ring min-h-11 w-full rounded-lg border border-white/10 bg-[#0d1014] px-3 text-white"
              />
            </div>

            <div>
              <label for="targetVolumes" class="mb-2 block text-sm font-medium text-white">目标卷数</label>
              <input
                id="targetVolumes"
                v-model.number="form.targetVolumes"
                type="number"
                min="1"
                class="focus-ring min-h-11 w-full rounded-lg border border-white/10 bg-[#0d1014] px-3 text-white"
              />
            </div>
          </div>

          <div class="grid gap-5 sm:grid-cols-2">
            <div>
              <label for="chunkSize" class="mb-2 block text-sm font-medium text-white">Chunk Size</label>
              <input
                id="chunkSize"
                v-model.number="form.chunkSize"
                type="number"
                min="1"
                class="focus-ring min-h-11 w-full rounded-lg border border-white/10 bg-[#0d1014] px-3 text-white"
              />
            </div>

            <div>
              <label for="humanTimeoutHours" class="mb-2 block text-sm font-medium text-white">人工超时小时</label>
              <input
                id="humanTimeoutHours"
                v-model.number="form.humanTimeoutHours"
                type="number"
                min="1"
                class="focus-ring min-h-11 w-full rounded-lg border border-white/10 bg-[#0d1014] px-3 text-white"
              />
            </div>
          </div>

          <div>
            <label for="outlineMarkdown" class="mb-2 block text-sm font-medium text-white">大纲草案 Markdown</label>
            <textarea
              id="outlineMarkdown"
              v-model="form.outlineMarkdown"
              rows="10"
              class="focus-ring w-full resize-y rounded-lg border border-white/10 bg-[#0d1014] px-3 py-3 font-mono text-sm text-white placeholder:text-[#6f7a89]"
              placeholder="可以先点击“生成大纲草案”，也可以手动粘贴后端认可的大纲。"
            />
          </div>
        </div>

        <footer class="mt-8 flex flex-col-reverse gap-3 border-t border-white/10 pt-5 sm:flex-row sm:justify-between">
          <button
            type="button"
            class="focus-ring inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-white/10 bg-white/[0.04] px-4 text-sm font-semibold text-white transition hover:bg-white/[0.08] disabled:opacity-40"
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
            class="focus-ring inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-[#49dcb1] px-4 text-sm font-semibold text-[#07100d] transition hover:bg-[#77f0cf] disabled:opacity-40"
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
            class="focus-ring inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-[#49dcb1] px-4 text-sm font-semibold text-[#07100d] transition hover:bg-[#77f0cf] disabled:opacity-40"
            :disabled="!canNext || studio.loadingForge || isSubmitting"
          >
            <svg viewBox="0 0 24 24" class="h-5 w-5" fill="none" aria-hidden="true">
              <path d="M8 5v14l11-7L8 5Z" fill="currentColor" />
            </svg>
            {{ isSubmitting ? '提交中' : '保存并启动 Agent' }}
          </button>
        </footer>
      </form>
    </div>
  </section>
</template>
