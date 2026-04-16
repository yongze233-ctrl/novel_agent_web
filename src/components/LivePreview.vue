<script setup>
import { inject } from 'vue'

defineProps({
  title: {
    type: String,
    required: true,
  },
  content: {
    type: String,
    default: '',
  },
  running: {
    type: Boolean,
    default: false,
  },
  status: {
    type: String,
    default: '等待中',
  },
})

const isDark = inject('theme-is-dark', true)
</script>

<template>
  <section :class="[
    'flex min-h-[390px] flex-col rounded-lg border',
    isDark 
      ? 'border-white/10 bg-white/[0.045]' 
      : 'border-black/10 bg-black/[0.045]'
  ]">
    <header :class="[
      'flex min-h-14 items-center justify-between border-b px-4',
      isDark ? 'border-white/10' : 'border-black/10'
    ]">
      <div>
        <p :class="[
          'text-xs',
          isDark ? 'text-[#8893a3]' : 'text-gray-600'
        ]">Live Preview</p>
        <h2 :class="[
          'font-semibold',
          isDark ? 'text-white' : 'text-black'
        ]">{{ title }}</h2>
      </div>
      <span :class="[
        'rounded-md border px-2 py-1 text-xs font-medium',
        isDark 
          ? 'border-[#58a6ff]/35 bg-[#58a6ff]/10 text-[#8fc5ff]' 
          : 'border-blue-400/35 bg-blue-400/10 text-blue-700'
      ]">
        {{ running ? '生成中' : status }}
      </span>
    </header>

    <div class="scrollbar-thin min-h-0 flex-1 overflow-auto p-5">
      <article class="mx-auto max-w-3xl whitespace-pre-wrap text-[15px] leading-8">
        <template v-if="content">
          <span :class="[
            isDark ? 'text-[#e5eaf1]' : 'text-gray-800'
          ]">{{ content }}</span>
          <span 
            v-if="running" 
            class="ml-0.5 inline-block h-5 w-2 animate-streamCursor align-[-3px]" 
            :class="isDark ? 'bg-[#49dcb1]' : 'bg-emerald-500'"
          />
        </template>
        <template v-else>
          <span :class="[
            isDark ? 'text-[#8893a3]' : 'text-gray-500'
          ]">等待后端返回章节正文。</span>
        </template>
      </article>
    </div>
  </section>
</template>