<script setup>
import { computed, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'

import { useStudioStore } from '@/stores/studio'

const router = useRouter()
const studio = useStudioStore()
const step = ref(1)

const form = reactive({
  title: '',
  genre: '科幻悬疑',
  audience: '成熟类型小说读者',
  background: '',
  characters: '',
  summary: '',
  style: '严谨型',
  targetWords: 120000,
  mode: '单章迭代',
})

const genres = ['科幻悬疑', '都市奇幻', '青春成长', '古风权谋', '赛博冒险']
const styles = ['严谨型', '跳跃型', '电影感', '高密度反转']
const modes = ['单章迭代', '全本大纲生成']

const canNext = computed(() => {
  if (step.value === 1) return form.title.trim() && form.genre && form.audience.trim()
  if (step.value === 2) return form.summary.trim() || form.background.trim()
  return true
})

function applyTemplate(type) {
  if (type === 'sci-fi') {
    form.title = '星门之后'
    form.genre = '科幻悬疑'
    form.audience = '成熟类型小说读者'
    form.background = '近未来星港城市，星门航线频繁出现记忆污染事件。'
    form.characters = '主角是事故调查员，擅长从残缺日志中还原真相。'
    form.summary = '主角追查一次星门失踪案时，发现自己的记忆也被写入了伪造片段。'
  } else {
    form.title = '雾线边界'
    form.genre = '都市奇幻'
    form.audience = '轻悬疑用户'
    form.background = '城市每逢雨夜会出现不可见的边界，边界内时间流速不同。'
    form.characters = '主角是旧书店店主，能听见遗失物品残留的声音。'
    form.summary = '主角为寻找失踪好友进入雾线，逐步揭开城市被折叠的原因。'
  }
}

function submit() {
  studio.createNovel({ ...form })
  router.push('/observation')
  window.setTimeout(() => studio.startAgent(), 120)
}
</script>

<template>
  <section class="px-4 py-5 sm:px-6 lg:px-8 lg:py-8">
    <header>
      <p class="text-sm font-medium text-[#49dcb1]">Creation</p>
      <h1 class="mt-2 text-3xl font-semibold tracking-normal text-white sm:text-4xl">灵感孵化器</h1>
      <p class="mt-3 max-w-2xl text-sm leading-6 text-[#aeb8c5]">
        通过分步表单完成小说核心设定、世界观注入和 Agent 策略配置。
      </p>
    </header>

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
              <span class="block text-sm font-medium">{{ item === 1 ? '核心设定' : item === 2 ? '世界观注入' : 'Agent 策略' }}</span>
              <span class="block text-xs text-[#8893a3]">{{ item === 1 ? '书名与受众' : item === 2 ? '背景与角色' : '风格与模式' }}</span>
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
              都市奇幻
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
              placeholder="例如：星门之后"
            />
          </div>

          <div>
            <label for="genre" class="mb-2 block text-sm font-medium text-white">类型标签</label>
            <select id="genre" v-model="form.genre" class="focus-ring min-h-11 w-full rounded-lg border border-white/10 bg-[#0d1014] px-3 text-white">
              <option v-for="genre in genres" :key="genre" :value="genre">{{ genre }}</option>
            </select>
          </div>

          <div>
            <label for="audience" class="mb-2 block text-sm font-medium text-white">目标受众</label>
            <input
              id="audience"
              v-model="form.audience"
              class="focus-ring min-h-11 w-full rounded-lg border border-white/10 bg-[#0d1014] px-3 text-white placeholder:text-[#6f7a89]"
              placeholder="例如：成熟类型小说读者"
            />
          </div>
        </div>

        <div v-else-if="step === 2" class="grid gap-5">
          <div>
            <label for="background" class="mb-2 block text-sm font-medium text-white">背景设定</label>
            <textarea
              id="background"
              v-model="form.background"
              rows="4"
              class="focus-ring w-full resize-y rounded-lg border border-white/10 bg-[#0d1014] px-3 py-3 text-white placeholder:text-[#6f7a89]"
              placeholder="描述故事发生的时代、地点、规则或世界观约束"
            />
          </div>
          <div>
            <label for="characters" class="mb-2 block text-sm font-medium text-white">角色小传</label>
            <textarea
              id="characters"
              v-model="form.characters"
              rows="4"
              class="focus-ring w-full resize-y rounded-lg border border-white/10 bg-[#0d1014] px-3 py-3 text-white placeholder:text-[#6f7a89]"
              placeholder="描述主角、反派、关键配角的身份与关系"
            />
          </div>
          <div>
            <label for="summary" class="mb-2 block text-sm font-medium text-white">核心梗概</label>
            <textarea
              id="summary"
              v-model="form.summary"
              rows="4"
              class="focus-ring w-full resize-y rounded-lg border border-white/10 bg-[#0d1014] px-3 py-3 text-white placeholder:text-[#6f7a89]"
              placeholder="用几句话说明主要冲突、故事目标和吸引点"
            />
          </div>
        </div>

        <div v-else class="grid gap-6">
          <div>
            <p class="mb-2 text-sm font-medium text-white">AI 创作风格</p>
            <div class="grid gap-2 sm:grid-cols-2">
              <button
                v-for="style in styles"
                :key="style"
                type="button"
                class="focus-ring rounded-lg border px-3 py-3 text-sm font-medium transition"
                :class="form.style === style ? 'border-[#49dcb1]/50 bg-[#49dcb1]/10 text-white' : 'border-white/10 bg-white/[0.03] text-[#aeb8c5]'"
                @click="form.style = style"
              >
                {{ style }}
              </button>
            </div>
          </div>

          <div>
            <label for="targetWords" class="mb-2 block text-sm font-medium text-white">目标字数</label>
            <input
              id="targetWords"
              v-model.number="form.targetWords"
              type="number"
              min="10000"
              step="10000"
              class="focus-ring min-h-11 w-full rounded-lg border border-white/10 bg-[#0d1014] px-3 text-white"
            />
          </div>

          <div>
            <p class="mb-2 text-sm font-medium text-white">生成模式</p>
            <div class="grid gap-2 sm:grid-cols-2">
              <button
                v-for="mode in modes"
                :key="mode"
                type="button"
                class="focus-ring rounded-lg border px-3 py-3 text-sm font-medium transition"
                :class="form.mode === mode ? 'border-[#58a6ff]/50 bg-[#58a6ff]/10 text-white' : 'border-white/10 bg-white/[0.03] text-[#aeb8c5]'"
                @click="form.mode = mode"
              >
                {{ mode }}
              </button>
            </div>
          </div>
        </div>

        <footer class="mt-8 flex flex-col-reverse gap-3 border-t border-white/10 pt-5 sm:flex-row sm:justify-between">
          <button
            type="button"
            class="focus-ring inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-white/10 bg-white/[0.04] px-4 text-sm font-semibold text-white transition hover:bg-white/[0.08] disabled:opacity-40"
            :disabled="step === 1"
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
            :disabled="!canNext"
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
            class="focus-ring inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-[#49dcb1] px-4 text-sm font-semibold text-[#07100d] transition hover:bg-[#77f0cf]"
          >
            <svg viewBox="0 0 24 24" class="h-5 w-5" fill="none" aria-hidden="true">
              <path d="M8 5v14l11-7L8 5Z" fill="currentColor" />
            </svg>
            启动 Agent
          </button>
        </footer>
      </form>
    </div>
  </section>
</template>
