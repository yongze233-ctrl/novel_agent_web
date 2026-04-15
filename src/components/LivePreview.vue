<script setup>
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
</script>

<template>
  <section class="flex min-h-[390px] flex-col rounded-lg border border-white/10 bg-white/[0.045]">
    <header class="flex min-h-14 items-center justify-between border-b border-white/10 px-4">
      <div>
        <p class="text-xs text-[#8893a3]">Live Preview</p>
        <h2 class="font-semibold text-white">{{ title }}</h2>
      </div>
      <span class="rounded-md border border-[#58a6ff]/35 bg-[#58a6ff]/10 px-2 py-1 text-xs font-medium text-[#8fc5ff]">
        {{ running ? '生成中' : status }}
      </span>
    </header>

    <div class="scrollbar-thin min-h-0 flex-1 overflow-auto p-5">
      <article class="mx-auto max-w-3xl whitespace-pre-wrap text-[15px] leading-8 text-[#e5eaf1]">
        <template v-if="content">
          {{ content }}<span v-if="running" class="ml-0.5 inline-block h-5 w-2 animate-streamCursor bg-[#49dcb1] align-[-3px]" />
        </template>
        <template v-else>
          <span class="text-[#8893a3]">等待 Agent 输出正文。</span>
        </template>
      </article>
    </div>
  </section>
</template>
