<script setup>
import { computed, onBeforeUnmount, onMounted, reactive, ref } from 'vue'

import {
  DEFAULT_ENDPOINTS,
  getApiConfig,
  getDefaultApiConfig,
  resetApiConfig,
  subscribeApiConfig,
  updateApiConfig,
} from '@/services/apiConfig'

const open = ref(false)
const saving = ref(false)
const testing = ref(false)
const statusMessage = ref('')
const statusTone = ref('muted')

const form = reactive({
  baseUrl: '',
  endpoints: {},
})

const endpointEntries = computed(() =>
  Object.entries(DEFAULT_ENDPOINTS).map(([key, defaultPath]) => ({
    key,
    defaultPath,
    value: form.endpoints[key] || defaultPath,
  })),
)

function applyConfig(config = getApiConfig()) {
  form.baseUrl = config.baseUrl
  form.endpoints = { ...config.endpoints }
}

function setStatus(message, tone = 'muted') {
  statusMessage.value = message
  statusTone.value = tone
}

function toggleOpen() {
  open.value = !open.value
  if (open.value) {
    applyConfig()
    setStatus('修改后点击保存，新的接口配置会立即生效。')
  }
}

async function handleSave() {
  saving.value = true
  try {
    const config = updateApiConfig({
      baseUrl: form.baseUrl,
      endpoints: form.endpoints,
    })
    applyConfig(config)
    setStatus('API 配置已保存。', 'success')
  } catch (error) {
    setStatus(error.message || '保存失败。', 'error')
  } finally {
    saving.value = false
  }
}

function handleReset() {
  const defaults = resetApiConfig()
  applyConfig(defaults)
  setStatus('已恢复默认 API 配置。', 'success')
}

async function handleTest() {
  testing.value = true
  try {
    const baseUrl = String(form.baseUrl || '').replace(/\/$/, '')
    const endpoint = String(form.endpoints.currentProject || DEFAULT_ENDPOINTS.currentProject || '').trim()
    const response = await fetch(`${baseUrl}${endpoint}`)
    if (!response.ok) {
      throw new Error(`测试失败：HTTP ${response.status}`)
    }
    setStatus('接口测试成功，当前项目接口可访问。', 'success')
  } catch (error) {
    setStatus(error.message || '接口测试失败。', 'error')
  } finally {
    testing.value = false
  }
}

const unsubscribe = subscribeApiConfig((config) => {
  if (open.value) {
    applyConfig(config)
  }
})

onMounted(() => {
  applyConfig(getApiConfig())
  const defaults = getDefaultApiConfig()
  setStatus(`当前默认基地址：${defaults.baseUrl}`)
})

onBeforeUnmount(() => {
  unsubscribe()
})
</script>

<template>
  <div class="fixed bottom-5 right-5 z-[70]">
    <button
      type="button"
      class="rounded-full border border-[#d7c6a6] bg-[#c9923a] px-4 py-2 text-sm font-semibold text-white shadow-[0_12px_30px_rgba(120,72,13,0.28)] transition hover:bg-[#b88433]"
      @click="toggleOpen"
    >
      {{ open ? '收起 API 设置' : 'API 设置' }}
    </button>

    <div
      v-if="open"
      class="mt-3 w-[min(92vw,680px)] rounded-[28px] border border-[#e3d2b4] bg-[#fbf3e4] p-5 text-[#4b3425] shadow-[0_30px_70px_rgba(139,94,31,0.2)]"
    >
      <div class="flex items-start justify-between gap-4">
        <div>
          <p class="text-xs uppercase tracking-[0.24em] text-[#b18454]">Runtime API Config</p>
          <h3 class="mt-2 text-2xl font-semibold">接口配置中心</h3>
          <p class="mt-2 text-sm text-[#7a5c40]">
            所有前端接口都会从这里读取，支持修改后端基地址和每一条路径模板。
          </p>
        </div>

        <button
          type="button"
          class="rounded-full border border-[#e0ceb0] px-3 py-1 text-sm text-[#7a5c40] transition hover:bg-[#f4e6cd]"
          @click="open = false"
        >
          关闭
        </button>
      </div>

      <div class="mt-5 space-y-4">
        <label class="block">
          <span class="mb-2 block text-sm font-medium">API 基地址</span>
          <input
            v-model="form.baseUrl"
            type="text"
            class="w-full rounded-2xl border border-[#dcc8a8] bg-white px-4 py-3 text-sm outline-none transition focus:border-[#c9923a]"
            placeholder="/api/v1 或 http://127.0.0.1:8000/api/v1"
          />
        </label>

        <div class="rounded-3xl border border-[#ead8bd] bg-[#fffaf1] p-4">
          <div class="flex items-center justify-between gap-3">
            <div>
              <p class="text-sm font-medium">接口模板</p>
              <p class="mt-1 text-xs text-[#8d6f50]">支持像 <code>:projectId</code>、<code>:chapterNumber</code> 这样的参数占位符。</p>
            </div>
            <button
              type="button"
              class="rounded-full border border-[#dcc8a8] px-3 py-1 text-xs transition hover:bg-[#f4e6cd]"
              @click="handleReset"
            >
              恢复默认
            </button>
          </div>

          <div class="mt-4 grid max-h-[360px] gap-3 overflow-y-auto pr-1">
            <label
              v-for="item in endpointEntries"
              :key="item.key"
              class="block rounded-2xl border border-[#f0e3cd] bg-white px-4 py-3"
            >
              <div class="flex items-center justify-between gap-3">
                <span class="text-sm font-semibold">{{ item.key }}</span>
                <span class="text-[11px] text-[#9e7f5d]">默认：{{ item.defaultPath }}</span>
              </div>
              <input
                v-model="form.endpoints[item.key]"
                type="text"
                class="mt-2 w-full rounded-xl border border-[#e2cfb2] bg-[#fffcf7] px-3 py-2 text-sm outline-none transition focus:border-[#c9923a]"
                :placeholder="item.defaultPath"
              />
            </label>
          </div>
        </div>

        <div
          class="rounded-2xl px-4 py-3 text-sm"
          :class="{
            'bg-[#f2eadb] text-[#7a5c40]': statusTone === 'muted',
            'bg-[#e5f7ee] text-[#1d6a43]': statusTone === 'success',
            'bg-[#fde9e5] text-[#9a3f2d]': statusTone === 'error',
          }"
        >
          {{ statusMessage }}
        </div>

        <div class="flex flex-wrap items-center justify-end gap-3">
          <button
            type="button"
            class="rounded-full border border-[#dcc8a8] px-4 py-2 text-sm transition hover:bg-[#f4e6cd]"
            :disabled="testing"
            @click="handleTest"
          >
            {{ testing ? '测试中...' : '测试当前项目接口' }}
          </button>
          <button
            type="button"
            class="rounded-full bg-[#c9923a] px-5 py-2 text-sm font-semibold text-white transition hover:bg-[#b88433] disabled:cursor-not-allowed disabled:opacity-70"
            :disabled="saving"
            @click="handleSave"
          >
            {{ saving ? '保存中...' : '保存配置' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
