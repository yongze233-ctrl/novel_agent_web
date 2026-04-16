<script setup>
import { inject } from 'vue'
import { RouterLink } from 'vue-router'

const isDark = inject('theme-is-dark', true)

// 功能特点数据
const features = [
  {
    icon: '📚',
    title: '多智能体协作',
    description: '大纲策划师、章节创作师、质量评审师、风格强化师、知识集成师五大智能体协同工作，透明化创作过程。'
  },
  {
    icon: '🧠',
    title: '智能灵感孵化',
    description: '从一句话想法开始，智能生成完整世界观、角色设定和故事大纲，三分钟内搭建创作骨架。'
  },
  {
    icon: '📖',
    title: '实时创作观测',
    description: '像观察创作伙伴一样，实时了解 AI 如何构思、如何修正、如何推进章节内容，全程透明可控。'
  },
  {
    icon: '🎨',
    title: '文学质感精修',
    description: '多角色深度校验与润色，红绿对照的智能修改建议，赋予作品出版级的文学底色。'
  },
  {
    icon: '🔗',
    title: '知识库记忆',
    description: '无论写到哪章，系统都记得第一章发生了什么。角色关系、伏笔位置、设定细节全不遗漏。'
  },
  {
    icon: '⚡',
    title: '顶级模型调度',
    description: '调度全球顶级 AI 模型，根据创作需求智能匹配最合适的模型，为您的故事注入灵魂。'
  }
]

// 创作流程步骤
const workflowSteps = [
  { number: '01', title: '捕捉灵光', description: '随手记录闪现的念头，由 AI 协助梳理为结构化档案。' },
  { number: '02', title: '立骨定型', description: '一键生成缜密的大纲架构，起承转合由您全局掌控。' },
  { number: '03', title: '落笔成文', description: '沉浸式书写体验，AI 实时辅助，告别断文尴尬。' },
  { number: '04', title: '研磨质感', description: '多智能体深度校验与润色，赋予作品出版级的文学底色。' }
]
</script>

<template>
  <div>
    <!-- 英雄区域 -->
    <section class="relative overflow-hidden">
      <div class="absolute inset-0" :class="isDark ? 'bg-gradient-to-b from-dark-card to-dark-background' : 'bg-gradient-to-b from-emerald-50/50 to-white'"></div>
      <div class="relative mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8 lg:py-32">
        <div class="text-center">
          <h1 class="text-4xl font-bold tracking-tight sm:text-6xl lg:text-7xl" :class="isDark ? 'text-white' : 'text-[#0d0d0d]'" style="font-family: 'Lora', serif;">
            落笔生花，
            <span class="block mt-2" :style="{ color: isDark ? '#49dcb1' : '#059669' }">一字千金</span>
          </h1>
          <p class="mx-auto mt-6 max-w-2xl text-xl" :class="isDark ? 'text-dark-muted' : 'text-gray-600'">
            基于多智能体协作的高级小说创作平台。透明化 AI 创作过程，让您像观察创作伙伴一样，实时了解 AI 如何构思、如何修正、如何推进章节内容。
          </p>
          <div class="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <RouterLink
              to="/studio"
              :class="[
                'focus-ring inline-flex items-center rounded-full px-8 py-4 text-lg font-semibold transition',
                isDark 
                  ? 'bg-[#49dcb1] text-[#07100d] hover:bg-[#77f0cf]' 
                  : 'bg-emerald-600 text-white hover:bg-emerald-700'
              ]"
            >
              立即开始创作
              <svg class="ml-2 h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7l5 5m0 0l-5 5m5-5H6" />
              </svg>
            </RouterLink>
            <RouterLink
              to="/login"
              :class="[
                'focus-ring inline-flex items-center rounded-full border px-8 py-4 text-lg font-semibold transition',
                isDark 
                  ? 'border-white/20 text-white hover:bg-white/[0.08]' 
                  : 'border-black/20 text-black hover:bg-black/[0.08]'
              ]"
            >
              登录账户
            </RouterLink>
          </div>
        </div>
      </div>
    </section>

    <!-- 功能特性 -->
    <section class="py-24" :class="isDark ? 'bg-dark-card' : 'bg-gray-50'">
      <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div class="text-center">
          <h2 class="text-3xl font-bold" :class="isDark ? 'text-white' : 'text-[#0d0d0d]'">全方位的合伙体验：与智慧同行</h2>
          <p class="mx-auto mt-4 max-w-3xl text-lg" :class="isDark ? 'text-dark-muted' : 'text-gray-600'">
            Novel Agent 并非单纯的生产工具，而是您时刻在线的智慧合伙人。它能冷静审视章节的叙事波峰，也能在您枯燥的输入中提供灵感跳动的意外之乐。
          </p>
        </div>
        <div class="mt-16 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          <div
            v-for="(feature, index) in features"
            :key="index"
            :class="[
              'rounded-2xl border p-6 transition hover:shadow-xl',
              isDark 
                ? 'border-white/10 bg-dark-card/50 hover:bg-dark-card/80' 
                : 'border-gray-200 bg-white hover:shadow-lg'
            ]"
          >
            <div class="mb-4 text-3xl">{{ feature.icon }}</div>
            <h3 class="text-xl font-semibold mb-3" :class="isDark ? 'text-white' : 'text-[#0d0d0d]'">{{ feature.title }}</h3>
            <p :class="isDark ? 'text-dark-muted' : 'text-gray-600'">{{ feature.description }}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- 创作流程 -->
    <section class="py-24" :class="isDark ? 'bg-dark-background' : 'bg-white'">
      <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div class="text-center">
          <h2 class="text-3xl font-bold" :class="isDark ? 'text-white' : 'text-[#0d0d0d]'">从火花到成卷的全程陪伴</h2>
          <p class="mx-auto mt-4 max-w-3xl text-lg" :class="isDark ? 'text-dark-muted' : 'text-gray-600'">
            Novel Agent 覆盖作品孕育的每一个阶段，确保您的每一分才情都能顺畅绽放。
          </p>
        </div>
        <div class="mt-20 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div
            v-for="step in workflowSteps"
            :key="step.number"
            class="relative text-center"
          >
            <div class="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full text-2xl font-bold"
              :class="isDark ? 'bg-[#49dcb1] text-[#07100d]' : 'bg-emerald-600 text-white'"
            >
              {{ step.number }}
            </div>
            <h3 class="text-xl font-semibold mb-3" :class="isDark ? 'text-white' : 'text-[#0d0d0d]'">{{ step.title }}</h3>
            <p :class="isDark ? 'text-dark-muted' : 'text-gray-600'">{{ step.description }}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- 智能体展示 -->
    <section class="py-24" :class="isDark ? 'bg-dark-card' : 'bg-gray-50'">
      <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div class="text-center">
          <h2 class="text-3xl font-bold" :class="isDark ? 'text-white' : 'text-[#0d0d0d]'">智慧集群：更深刻，更敏锐，更可靠</h2>
          <p class="mx-auto mt-4 max-w-3xl text-lg" :class="isDark ? 'text-dark-muted' : 'text-gray-600'">
            我们坚信底层技术的透明是创作信赖的核心。在 Novel Agent，您不仅在与算法共舞，更是在调度一个协同工作的智能体集群。
          </p>
        </div>
        <div class="mt-16 grid gap-8 md:grid-cols-2 lg:grid-cols-5">
          <!-- 大纲策划师 -->
          <div class="lg:col-span-1 flex flex-col items-center text-center">
            <div class="mb-4 h-20 w-20 rounded-full flex items-center justify-center text-2xl"
              :style="{ backgroundColor: '#49dcb1', color: '#07100d' }"
            >
              📋
            </div>
            <h4 class="font-semibold mb-2" :class="isDark ? 'text-white' : 'text-[#0d0d0d]'">大纲策划师</h4>
            <p class="text-sm" :class="isDark ? 'text-dark-muted' : 'text-gray-600'">故事架构专家</p>
          </div>
          
          <!-- 连接箭头 -->
          <div class="hidden lg:flex items-center justify-center">
            <svg class="h-8 w-8" :class="isDark ? 'text-[#49dcb1]' : 'text-emerald-600'" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
            </svg>
          </div>

          <!-- 章节创作师 -->
          <div class="lg:col-span-1 flex flex-col items-center text-center">
            <div class="mb-4 h-20 w-20 rounded-full flex items-center justify-center text-2xl"
              :style="{ backgroundColor: '#58a6ff', color: '#07100d' }"
            >
              ✍️
            </div>
            <h4 class="font-semibold mb-2" :class="isDark ? 'text-white' : 'text-[#0d0d0d]'">章节创作师</h4>
            <p class="text-sm" :class="isDark ? 'text-dark-muted' : 'text-gray-600'">内容生成核心</p>
          </div>

          <!-- 连接箭头 -->
          <div class="hidden lg:flex items-center justify-center">
            <svg class="h-8 w-8" :class="isDark ? 'text-[#58a6ff]' : 'text-blue-600'" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
            </svg>
          </div>

          <!-- 质量评审师 -->
          <div class="lg:col-span-1 flex flex-col items-center text-center">
            <div class="mb-4 h-20 w-20 rounded-full flex items-center justify-center text-2xl"
              :style="{ backgroundColor: '#f778ba', color: '#07100d' }"
            >
              ⭐
            </div>
            <h4 class="font-semibold mb-2" :class="isDark ? 'text-white' : 'text-[#0d0d0d]'">质量评审师</h4>
            <p class="text-sm" :class="isDark ? 'text-dark-muted' : 'text-gray-600'">文学质量把关</p>
          </div>
        </div>
      </div>
    </section>

    <!-- CTA 区域 -->
    <section class="py-24" :class="isDark ? 'bg-gradient-to-b from-dark-card to-dark-background' : 'bg-gradient-to-b from-emerald-50 to-white'">
      <div class="mx-auto max-w-7xl px-4 py-12 text-center sm:px-6 lg:px-8">
        <h2 class="text-3xl font-bold sm:text-4xl" :class="isDark ? 'text-white' : 'text-[#0d0d0d]'">你的故事，值得被讲述</h2>
        <p class="mx-auto mt-4 max-w-2xl text-xl" :class="isDark ? 'text-dark-muted' : 'text-gray-600'">
          立即登录，开启你的 AI 共创之旅。新用户注册后即刻获赠启航额度，零成本创建第一本作品。
        </p>
        <div class="mt-10">
          <RouterLink
            to="/studio"
            :class="[
              'focus-ring inline-flex items-center rounded-full px-10 py-5 text-xl font-semibold transition',
              isDark 
                ? 'bg-[#49dcb1] text-[#07100d] hover:bg-[#77f0cf]' 
                : 'bg-emerald-600 text-white hover:bg-emerald-700'
            ]"
          >
            立即免费开始
            <svg class="ml-3 h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 8l4 4m0 0l-4 4m4-4H3" />
            </svg>
          </RouterLink>
        </div>
        <p class="mt-8 text-sm" :class="isDark ? 'text-dark-muted' : 'text-gray-600'">
          本产品仅供学习交流使用 · 作品版权完全归属作者
        </p>
      </div>
    </section>

    <!-- 页脚 -->
    <footer :class="isDark ? 'bg-dark-card border-t border-white/10' : 'bg-gray-50 border-t border-gray-200'">
      <div class="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div class="flex flex-col items-center justify-between gap-8 md:flex-row">
          <div class="text-center md:text-left">
            <RouterLink to="/" class="focus-ring inline-flex items-center gap-3 rounded-lg p-1"
              :class="isDark ? 'text-white' : 'text-[#0d0d0d]'">
              <div :class="[
                'grid h-8 w-8 place-items-center rounded-lg',
                isDark ? 'bg-[#49dcb1] text-[#07100d]' : 'bg-emerald-600 text-white'
              ]">
                <svg viewBox="0 0 24 24" class="h-5 w-5" fill="none" aria-hidden="true">
                  <path d="M5 4h9.5A4.5 4.5 0 0 1 19 8.5V20H8.5A3.5 3.5 0 0 1 5 16.5V4Z" stroke="currentColor" stroke-width="2" />
                  <path d="M9 8h5M9 12h6M9 16h4" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
                </svg>
              </div>
              <div>
                <p class="text-base font-semibold leading-5">Novel Agent</p>
                <p :class="['text-xs', isDark ? 'text-dark-muted' : 'text-gray-600']">AI 协同创作平台</p>
              </div>
            </RouterLink>
            <p class="mt-4 text-sm" :class="isDark ? 'text-dark-muted' : 'text-gray-600'">
              © 2024 Novel Agent AI 小说协同创作平台 · 每一个字都有它的重量
            </p>
          </div>
          <div class="flex flex-wrap justify-center gap-6 text-sm" :class="isDark ? 'text-dark-muted' : 'text-gray-600'">
            <RouterLink to="/terms" class="hover:underline">用户协议</RouterLink>
            <RouterLink to="/privacy" class="hover:underline">隐私政策</RouterLink>
            <RouterLink to="/about" class="hover:underline">关于我们</RouterLink>
            <RouterLink to="/docs" class="hover:underline">使用文档</RouterLink>
          </div>
        </div>
      </div>
    </footer>
  </div>
</template>