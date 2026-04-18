<script setup>
import { computed, inject, onMounted, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import { useStudioStore } from '@/stores/studio'

const router = useRouter()
const route = useRoute()
const studio = useStudioStore()
const isDark = inject('theme-is-dark', true)

const isSubmitting = ref(false)
const showValidation = ref(false)
const loadingSkills = ref(false)
const currentStep = ref(1)

const form = reactive({
  title: '',
  seriesName: '',
  projectRoot: '',
  genre: '都市灵异悬疑',
  intro: '',
  background: '',
  characters: '',
  authorStyleSkill: '',
  targetChapters: 500,
  targetVolumes: 10,
  chunkSize: 1,
  outlineMarkdown: '',
})

const genres = ['都市灵异悬疑', '科幻悬疑', '都市奇幻', '青春成长', '古风权谋', '赛博冒险']
const styleOptions = computed(() => studio.styleSkills)
const selectedSkill = computed(() => styleOptions.value.find((item) => item.id === form.authorStyleSkill) || null)
const latestCreateResult = computed(() => studio.savedForge)

const compiledIntro = computed(() =>
  [
    form.intro.trim(),
    form.background.trim() ? `背景设定：${form.background.trim()}` : '',
    form.characters.trim() ? `角色小传：${form.characters.trim()}` : '',
  ]
    .filter(Boolean)
    .join('\n\n'),
)

const foundationErrors = computed(() => ({
  title: form.title.trim() ? '' : '请填写书名。',
  projectRoot: form.projectRoot.trim() ? '' : '请填写项目根目录。',
  genre: form.genre ? '' : '请选择题材。',
  authorStyleSkill: loadingSkills.value
    ? ''
    : styleOptions.value.length
      ? (form.authorStyleSkill ? '' : '请选择一个风格 Skill。')
      : '当前没有可用的风格 Skill，请先在后端准备可选 Skill。',
  intro: form.intro.trim() ? '' : '请填写故事简介。',
}))

const incubationErrors = computed(() => ({
  outlineMarkdown: form.outlineMarkdown.trim() ? '' : '请先生成或填写大纲。',
}))

const configurationErrors = computed(() => ({
  targetChapters: Number(form.targetChapters) > 0 ? '' : '目标章节数必须大于 0。',
  targetVolumes: Number(form.targetVolumes) > 0 ? '' : '目标卷数必须大于 0。',
  chunkSize: Number(form.chunkSize) > 0 ? '' : 'Chunk Size 必须大于 0。',
}))

const isStep1Valid = computed(() => !Object.values(foundationErrors.value).some(Boolean))
const isStep2Valid = computed(() => !Object.values(incubationErrors.value).some(Boolean))
const isStep3Valid = computed(() => !Object.values(configurationErrors.value).some(Boolean))
const canSubmit = computed(() => isStep1Valid.value && isStep2Valid.value && isStep3Valid.value)

const stepper = computed(() => [
  {
    id: 1,
    name: '设定基调',
    key: 'foundation',
    description: '标题、题材、Skill 与核心灵感',
    complete: isStep1Valid.value,
  },
  {
    id: 2,
    name: '孵化大纲',
    key: 'incubation',
    description: 'AI 生成并二次编辑 Markdown 大纲',
    complete: isStep2Valid.value,
  },
  {
    id: 3,
    name: '配置详情',
    key: 'configuration',
    description: '分卷数、目标章节数、Chunk 大小',
    complete: isStep3Valid.value,
  },
  {
    id: 4,
    name: '启动',
    key: 'launch',
    description: '确认并创建项目，进入观测站',
    complete: Boolean(latestCreateResult.value?.saved?.projectId),
  },
])

const nextButtonText = computed(() => {
  if (currentStep.value === 1) return '下一步：孵化大纲'
  if (currentStep.value === 2) return '下一步：配置详情'
  if (currentStep.value === 3) return '下一步：启动'
  return '确认立项'
})

const nextDisabled = computed(() => {
  if (currentStep.value === 1) return !isStep1Valid.value
  if (currentStep.value === 2) return !isStep2Valid.value
  if (currentStep.value === 3) return !isStep3Valid.value
  return !canSubmit.value || isSubmitting.value || studio.loadingForge
})

const estimatedTokens = computed(() => {
  const chapters = Number(form.targetChapters) || 0
  const chunk = Math.max(Number(form.chunkSize) || 1, 1)
  return Math.max(Math.round(chapters * 2200 + chunk * 1800), 0)
})

const estimatedRuntime = computed(() => {
  const chapters = Number(form.targetChapters) || 0
  const chunk = Math.max(Number(form.chunkSize) || 1, 1)
  const minutes = Math.max(Math.round(chapters * 0.55 + chunk * 6), 1)
  if (minutes < 60) return `约 ${minutes} 分钟`
  const hours = (minutes / 60).toFixed(1)
  return `约 ${hours} 小时`
})

const markdownPreview = computed(() => renderMarkdown(form.outlineMarkdown))

onMounted(async () => {
  applyRouteDraft()
  loadingSkills.value = true

  try {
    await studio.loadStyleSkills()
    setDefaultStyleSkill()
  } finally {
    loadingSkills.value = false
  }
})

function applyRouteDraft() {
  const { title, intro, series } = route.query

  if (typeof title === 'string' && title.trim() && !form.title) {
    form.title = title.trim()
  }

  if (typeof intro === 'string' && intro.trim() && !form.intro) {
    form.intro = intro.trim()
  }

  if (typeof series === 'string' && series.trim() && !form.seriesName) {
    form.seriesName = series.trim()
  }
}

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

  form.outlineMarkdown = ''
  showValidation.value = false
  currentStep.value = 1
  setDefaultStyleSkill()
}

function selectSkill(id) {
  form.authorStyleSkill = id
}

function skillTags(skill) {
  const tags = []
  if (Array.isArray(skill.genreBias)) {
    tags.push(...skill.genreBias.slice(0, 2))
  }
  if (skill.author) {
    tags.push(skill.author)
  }
  if (skill.status && !tags.includes(skill.status)) {
    tags.push(skill.status === 'needs_review' ? '待复核' : skill.status)
  }
  return tags.slice(0, 3)
}

function fieldError(field) {
  if (!showValidation.value) return ''
  return foundationErrors.value[field] || incubationErrors.value[field] || configurationErrors.value[field] || ''
}

async function generateOutline() {
  showValidation.value = true
  if (!isStep1Valid.value) return

  const draft = await studio.generateOutlineDraft({
    ...form,
    intro: compiledIntro.value,
  })

  form.outlineMarkdown = draft?.outlineMarkdown || ''
}

function goPrevious() {
  currentStep.value = Math.max(currentStep.value - 1, 1)
}

async function goNext() {
  showValidation.value = true

  if (currentStep.value === 1) {
    if (!isStep1Valid.value) return
    currentStep.value = 2
    return
  }

  if (currentStep.value === 2) {
    if (!isStep2Valid.value) return
    currentStep.value = 3
    return
  }

  if (currentStep.value === 3) {
    if (!isStep3Valid.value) return
    currentStep.value = 4
    return
  }

  await submit()
}

async function submit() {
  showValidation.value = true
  if (!canSubmit.value) return

  isSubmitting.value = true

  try {
    await studio.createNovel({
      ...form,
      intro: compiledIntro.value,
    })
    await router.push('/observation')
  } finally {
    isSubmitting.value = false
  }
}

function renderMarkdown(source) {
  const escaped = escapeHtml(source || '')
  if (!escaped.trim()) {
    return '<p class="opacity-70">生成完成后，这里会显示渲染预览。</p>'
  }

  const html = escaped
    .replace(/^### (.*)$/gm, '<h3>$1</h3>')
    .replace(/^## (.*)$/gm, '<h2>$1</h2>')
    .replace(/^# (.*)$/gm, '<h1>$1</h1>')
    .replace(/^> (.*)$/gm, '<blockquote>$1</blockquote>')
    .replace(/^- (.*)$/gm, '<li>$1</li>')
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\n\n+/g, '</p><p>')

  return `<div class="markdown-preview"><p>${html.replace(/(<li>.*?<\/li>)/gs, '<ul>$1</ul>')}</p></div>`
}

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}
</script>

<template>
  <div class="maliang-shell min-h-screen text-[#4b3425]">
    <aside class="maliang-sidebar">
      <div class="maliang-project-card">
        <div class="maliang-book-icon">书</div>
        <div class="min-w-0 flex-1">
          <p class="maliang-sidebar-caption">当前项目</p>
          <div class="truncate text-lg font-semibold">{{ form.title || '未命名新书' }}</div>
        </div>
        <button class="maliang-icon-button" type="button" @click="router.push('/studio')">←</button>
      </div>

      <div class="maliang-tabs">
        <button type="button" class="maliang-tab">设定</button>
        <button type="button" class="maliang-tab">章纲</button>
        <button type="button" class="maliang-tab maliang-tab-active">目录</button>
        <button type="button" class="maliang-tab">文档</button>
      </div>

      <div class="maliang-search-box">
        <span>⌕</span>
        <input type="text" disabled placeholder="搜索章节…" />
      </div>

      <div class="maliang-sidebar-stats">
        <span>{{ Number(form.targetVolumes) || 0 }} 卷</span>
        <span>·</span>
        <span>{{ Number(form.targetChapters) || 0 }} 章</span>
      </div>

      <div class="maliang-side-actions">
        <button type="button" class="maliang-side-chip" @click="currentStep = 1">新建作品信息</button>
        <button type="button" class="maliang-side-chip" @click="currentStep = 2">孵化目录草案</button>
      </div>

      <div class="maliang-outline-empty">
        <div class="maliang-outline-title">写作启动清单</div>
        <ul>
          <li :class="stepper[0].complete ? 'done' : ''">填写标题、题材与项目目录</li>
          <li :class="stepper[1].complete ? 'done' : ''">生成并确认大纲</li>
          <li :class="stepper[2].complete ? 'done' : ''">配置卷章规模与节奏</li>
          <li :class="stepper[3].complete ? 'done' : ''">创建小说并进入观测站</li>
        </ul>
      </div>

      <div class="maliang-side-footer">
        <div>
          <div class="maliang-sidebar-caption">参考风格</div>
          <div class="font-medium">暖纸感创作工作台</div>
        </div>
        <div class="text-xs text-[#8c715f]">深色模式：{{ isDark ? '开' : '关' }}</div>
      </div>
    </aside>

    <main class="maliang-main">
      <header class="maliang-topbar">
        <div class="maliang-topbar-left">
          <button type="button" class="maliang-nav-button" @click="router.push('/studio')">返回</button>
          <button type="button" class="maliang-nav-button maliang-nav-button-active">写作</button>
          <button type="button" class="maliang-nav-button" @click="currentStep = 1">小说架构</button>
          <button type="button" class="maliang-nav-button" @click="currentStep = 2">文档</button>
          <button type="button" class="maliang-nav-button" @click="currentStep = 3">规划</button>
        </div>
        <div class="maliang-topbar-right">
          <span>{{ form.title ? '草稿已同步到表单' : '尚未保存' }}</span>
          <button type="button" class="maliang-pill-button" @click="currentStep = 2">AI 助手</button>
        </div>
      </header>

      <section class="maliang-hero-card">
        <div>
          <p class="maliang-eyebrow">创建小说后的启动页</p>
          <h1>{{ form.title || '开始搭建你的小说世界' }}</h1>
          <p class="maliang-hero-copy">
            参考马良写作编辑页的暖色工作台风格，把原先偏表单堆叠的界面改成“创作启动页”。你可以先写第一步，也可以按步骤推进到创建成功。
          </p>
        </div>
        <div class="maliang-hero-actions">
          <button type="button" class="maliang-primary-action" @click="currentStep = 1">开始立项</button>
          <button type="button" class="maliang-secondary-action" @click="currentStep = 2">AI 帮我生成大纲</button>
        </div>
      </section>

      <section class="maliang-quick-grid">
        <button type="button" class="maliang-quick-card" @click="currentStep = 1">
          <span class="maliang-quick-index">01</span>
          <strong>设定作品基调</strong>
          <p>填写标题、题材、项目目录与风格 Skill。</p>
        </button>
        <button type="button" class="maliang-quick-card" @click="currentStep = 2">
          <span class="maliang-quick-index">02</span>
          <strong>孵化目录与大纲</strong>
          <p>根据故事简介生成卷章结构，并可手动编辑。</p>
        </button>
        <button type="button" class="maliang-quick-card" @click="currentStep = 3">
          <span class="maliang-quick-index">03</span>
          <strong>配置写作规模</strong>
          <p>设置卷数、章节目标和 Chunk 大小。</p>
        </button>
        <button type="button" class="maliang-quick-card" @click="currentStep = 4">
          <span class="maliang-quick-index">04</span>
          <strong>创建并进入观测站</strong>
          <p>确认摘要、查看预估时长，然后正式立项。</p>
        </button>
      </section>

      <div v-if="studio.forgeError" class="maliang-error-banner">
        {{ studio.forgeError }}
      </div>

      <section class="maliang-workbench">
        <div class="maliang-workbench-main">
          <div class="maliang-section-header">
            <div>
              <p class="maliang-eyebrow">Step {{ currentStep }}</p>
              <h2>{{ stepper[currentStep - 1].name }}</h2>
              <p>{{ stepper[currentStep - 1].description }}</p>
            </div>
            <div class="maliang-step-switcher">
              <button
                v-for="step in stepper"
                :key="step.id"
                type="button"
                class="maliang-step-dot"
                :class="{ active: currentStep === step.id, done: step.complete }"
                @click="currentStep = step.id"
              >
                {{ step.id }}
              </button>
            </div>
          </div>

          <template v-if="currentStep === 1">
            <div class="maliang-grid two-col">
              <div class="maliang-panel">
                <label class="maliang-label">小说标题</label>
                <input v-model="form.title" class="maliang-input" placeholder="例如：阴阳眼·第七号档案" />
                <p v-if="fieldError('title')" class="maliang-field-error">{{ fieldError('title') }}</p>

                <div class="maliang-grid two-col compact-top">
                  <div>
                    <label class="maliang-label">系列名称</label>
                    <input v-model="form.seriesName" class="maliang-input" placeholder="选填：系列名" />
                  </div>
                  <div>
                    <label class="maliang-label">项目根目录</label>
                    <input v-model="form.projectRoot" class="maliang-input" placeholder="例如：F:\my-vault\CN\新小说A" />
                    <p v-if="fieldError('projectRoot')" class="maliang-field-error">{{ fieldError('projectRoot') }}</p>
                  </div>
                </div>

                <label class="maliang-label compact-top">题材</label>
                <div class="maliang-genre-wrap">
                  <button
                    v-for="genre in genres"
                    :key="genre"
                    type="button"
                    class="maliang-genre-chip"
                    :class="{ active: form.genre === genre }"
                    @click="form.genre = genre"
                  >
                    {{ genre }}
                  </button>
                </div>
                <p v-if="fieldError('genre')" class="maliang-field-error">{{ fieldError('genre') }}</p>

                <label class="maliang-label compact-top">故事简介</label>
                <textarea v-model="form.intro" class="maliang-textarea" rows="6" placeholder="用一段话说明故事核心冲突与主角处境" />
                <p v-if="fieldError('intro')" class="maliang-field-error">{{ fieldError('intro') }}</p>

                <div class="maliang-grid two-col compact-top">
                  <div>
                    <label class="maliang-label">背景设定</label>
                    <textarea v-model="form.background" class="maliang-textarea small" rows="5" placeholder="世界观、时代背景、重要规则" />
                  </div>
                  <div>
                    <label class="maliang-label">角色小传</label>
                    <textarea v-model="form.characters" class="maliang-textarea small" rows="5" placeholder="主角、配角、关系与目标" />
                  </div>
                </div>
              </div>

              <div class="maliang-panel accent-panel">
                <div class="flex items-center justify-between gap-3">
                  <div>
                    <div class="maliang-panel-title">作者风格 Skill</div>
                    <p class="maliang-panel-desc">用暖色卡片代替生硬下拉，更像编辑台里的风格抽屉。</p>
                  </div>
                  <span v-if="loadingSkills" class="maliang-meta">加载中...</span>
                </div>

                <div v-if="!loadingSkills && !styleOptions.length" class="maliang-warning-box">
                  当前没有可用的风格 Skill。这通常表示后端 registry 里还没有 ready skill，而不是页面错误。
                </div>

                <div v-else class="maliang-skill-list">
                  <button
                    v-for="skill in styleOptions"
                    :key="skill.id"
                    type="button"
                    class="maliang-skill-card"
                    :class="{ selected: form.authorStyleSkill === skill.id }"
                    @click="selectSkill(skill.id)"
                  >
                    <div class="flex items-start justify-between gap-3">
                      <div>
                        <div class="font-semibold text-[#5c4331]">{{ skill.label }}</div>
                        <div class="mt-1 text-sm text-[#8c715f]">{{ skill.description || '适合当前项目的风格模板。' }}</div>
                      </div>
                      <span class="maliang-check">{{ form.authorStyleSkill === skill.id ? '✓' : '○' }}</span>
                    </div>
                    <div class="maliang-tag-row">
                      <span v-for="tag in skillTags(skill)" :key="tag" class="maliang-tag">{{ tag }}</span>
                    </div>
                  </button>
                </div>
                <p v-if="fieldError('authorStyleSkill')" class="maliang-field-error">{{ fieldError('authorStyleSkill') }}</p>

                <div class="maliang-template-strip">
                  <button type="button" class="maliang-template-button" @click="applyTemplate('urban')">套用都市灵异模板</button>
                  <button type="button" class="maliang-template-button" @click="applyTemplate('sci-fi')">套用科幻悬疑模板</button>
                </div>
              </div>
            </div>
          </template>

          <template v-else-if="currentStep === 2">
            <div class="maliang-grid two-col">
              <div class="maliang-panel">
                <div class="flex items-center justify-between gap-3">
                  <div>
                    <div class="maliang-panel-title">创作输入池</div>
                    <p class="maliang-panel-desc">故事简介是主输入，背景设定和角色小传会自动拼接成提交给后端的 intro。</p>
                  </div>
                  <button type="button" class="maliang-primary-action small" @click="generateOutline">
                    {{ studio.loadingForge ? '生成中...' : 'AI 生成大纲' }}
                  </button>
                </div>

                <label class="maliang-label compact-top">提交给后端的 intro 预览</label>
                <textarea :value="compiledIntro" class="maliang-textarea preview" rows="12" readonly />

                <div class="maliang-tip-box compact-top">
                  提示：如果你想让生成结果更像参考站里的“先搭目录再进入编辑器”，就先把背景规则、人物目标和主线矛盾写得更具体。
                </div>
              </div>

              <div class="maliang-panel accent-panel">
                <div class="maliang-panel-title">大纲编辑器</div>
                <p class="maliang-panel-desc">左写 Markdown，右看渲染效果，让“创建小说后”的启动页更接近真正的写作工作台。</p>
                <textarea
                  v-model="form.outlineMarkdown"
                  class="maliang-textarea editor"
                  rows="14"
                  placeholder="# 第1卷\n- 第1章：开场\n- 第2章：冲突升级"
                />
                <p v-if="fieldError('outlineMarkdown')" class="maliang-field-error">{{ fieldError('outlineMarkdown') }}</p>
                <div class="maliang-preview-card compact-top" v-html="markdownPreview"></div>
              </div>
            </div>
          </template>

          <template v-else-if="currentStep === 3">
            <div class="maliang-grid three-col">
              <div class="maliang-stat-panel">
                <div class="maliang-panel-title">目标卷数</div>
                <input v-model="form.targetVolumes" type="number" min="1" class="maliang-input large-number" />
                <p v-if="fieldError('targetVolumes')" class="maliang-field-error">{{ fieldError('targetVolumes') }}</p>
              </div>
              <div class="maliang-stat-panel">
                <div class="maliang-panel-title">目标章节数</div>
                <input v-model="form.targetChapters" type="number" min="1" class="maliang-input large-number" />
                <p v-if="fieldError('targetChapters')" class="maliang-field-error">{{ fieldError('targetChapters') }}</p>
              </div>
              <div class="maliang-stat-panel">
                <div class="maliang-panel-title">Chunk Size</div>
                <input v-model="form.chunkSize" type="number" min="1" class="maliang-input large-number" />
                <p v-if="fieldError('chunkSize')" class="maliang-field-error">{{ fieldError('chunkSize') }}</p>
              </div>
            </div>

            <div class="maliang-grid two-col compact-top">
              <div class="maliang-panel">
                <div class="maliang-panel-title">写作规模预估</div>
                <div class="maliang-estimate-grid">
                  <div>
                    <span>预计 Token</span>
                    <strong>{{ estimatedTokens.toLocaleString('zh-CN') }}</strong>
                  </div>
                  <div>
                    <span>预计运行时长</span>
                    <strong>{{ estimatedRuntime }}</strong>
                  </div>
                  <div>
                    <span>目录层级</span>
                    <strong>{{ form.targetVolumes || 0 }} 卷 / {{ form.targetChapters || 0 }} 章</strong>
                  </div>
                  <div>
                    <span>当前风格</span>
                    <strong>{{ selectedSkill?.label || '未选择' }}</strong>
                  </div>
                </div>
              </div>

              <div class="maliang-panel accent-panel">
                <div class="maliang-panel-title">改版后的交互重点</div>
                <ul class="maliang-bullet-list">
                  <li>把“创建小说”后的第一页改成创作启动台，而不是冷冰冰的长表单。</li>
                  <li>维持四步流程，但视觉上更接近参考站的暖色编辑器和侧栏结构。</li>
                  <li>保留项目创建闭环，不影响后端已有的 create / outline API。</li>
                </ul>
              </div>
            </div>
          </template>

          <template v-else>
            <div class="maliang-grid two-col launch-grid">
              <div class="maliang-panel">
                <div class="maliang-panel-title">项目确认摘要</div>
                <dl class="maliang-summary-list">
                  <div><dt>书名</dt><dd>{{ form.title || '未填写' }}</dd></div>
                  <div><dt>系列</dt><dd>{{ form.seriesName || '—' }}</dd></div>
                  <div><dt>题材</dt><dd>{{ form.genre }}</dd></div>
                  <div><dt>风格 Skill</dt><dd>{{ selectedSkill?.label || '未选择' }}</dd></div>
                  <div><dt>目录</dt><dd>{{ form.projectRoot || '未填写' }}</dd></div>
                  <div><dt>卷 / 章</dt><dd>{{ form.targetVolumes }} 卷 / {{ form.targetChapters }} 章</dd></div>
                  <div><dt>Chunk Size</dt><dd>{{ form.chunkSize }}</dd></div>
                  <div><dt>预计运行</dt><dd>{{ estimatedRuntime }}</dd></div>
                </dl>
              </div>

              <div class="maliang-panel accent-panel">
                <div class="maliang-panel-title">创建结果反馈</div>
                <div v-if="latestCreateResult?.saved?.projectId" class="maliang-success-box">
                  <strong>项目已创建成功</strong>
                  <p>项目 ID：{{ latestCreateResult.saved.projectId }}</p>
                  <p>目录：{{ latestCreateResult.saved.projectRoot }}</p>
                  <p>初始化状态：{{ latestCreateResult.initialized?.status || 'ready' }}</p>
                </div>
                <div v-else class="maliang-tip-box">
                  点击底部主按钮后会调用创建接口，并自动跳转到写作观测站。
                </div>
                <label class="maliang-label compact-top">最终提交的大纲</label>
                <textarea :value="form.outlineMarkdown" class="maliang-textarea preview" rows="10" readonly />
              </div>
            </div>
          </template>
        </div>

        <aside class="maliang-workbench-side">
          <div class="maliang-side-panel">
            <div class="maliang-side-panel-title">作品概览</div>
            <div class="maliang-side-kv"><span>标题</span><strong>{{ form.title || '未命名新书' }}</strong></div>
            <div class="maliang-side-kv"><span>题材</span><strong>{{ form.genre }}</strong></div>
            <div class="maliang-side-kv"><span>风格</span><strong>{{ selectedSkill?.label || '待选择' }}</strong></div>
            <div class="maliang-side-kv"><span>大纲状态</span><strong>{{ form.outlineMarkdown ? '已准备' : '未生成' }}</strong></div>
          </div>

          <div class="maliang-side-panel">
            <div class="maliang-side-panel-title">创建建议</div>
            <ul class="maliang-bullet-list small">
              <li>先把冲突说清，再点 AI 生成大纲。</li>
              <li>先写 3~5 个关键章节标题，生成结果会更稳。</li>
              <li>如果只想快速体验，可用模板直接推进到 Step 4。</li>
            </ul>
          </div>

          <div class="maliang-side-panel warm">
            <div class="maliang-side-panel-title">当前节奏</div>
            <div class="maliang-progress-stack">
              <div v-for="step in stepper" :key="step.id" class="maliang-progress-row">
                <span>{{ step.name }}</span>
                <span>{{ step.complete ? '已就绪' : currentStep === step.id ? '进行中' : '待完成' }}</span>
              </div>
            </div>
          </div>
        </aside>
      </section>

      <footer class="maliang-footer-bar">
        <div class="maliang-footer-copy">
          <span>总字数：0</span>
          <span>·</span>
          <span>{{ form.outlineMarkdown ? '已准备启动' : '请先完成当前步骤' }}</span>
        </div>
        <div class="flex items-center gap-3">
          <button type="button" class="maliang-secondary-action" :disabled="currentStep === 1" @click="goPrevious">上一步</button>
          <button type="button" class="maliang-primary-action" :disabled="nextDisabled" @click="goNext">
            {{ currentStep === 4 ? (isSubmitting ? '创建中...' : '创建项目并进入观测站') : nextButtonText }}
          </button>
        </div>
      </footer>
    </main>
  </div>
</template>

<style scoped>
.maliang-shell {
  display: grid;
  grid-template-columns: 320px minmax(0, 1fr);
  background:
    radial-gradient(circle at top left, rgba(237, 204, 155, 0.28), transparent 28%),
    linear-gradient(180deg, #f5eddc 0%, #efe2c8 100%);
}

.maliang-sidebar {
  min-height: 100vh;
  border-right: 1px solid rgba(133, 99, 72, 0.16);
  background: rgba(245, 235, 214, 0.78);
  padding: 26px 20px 22px;
  display: flex;
  flex-direction: column;
  gap: 18px;
  backdrop-filter: blur(18px);
}

.maliang-project-card,
.maliang-workbench,
.maliang-panel,
.maliang-stat-panel,
.maliang-side-panel,
.maliang-hero-card,
.maliang-quick-card,
.maliang-footer-bar {
  border: 1px solid rgba(138, 104, 76, 0.15);
  background: rgba(255, 250, 239, 0.88);
  box-shadow: 0 10px 30px rgba(98, 70, 45, 0.06);
}

.maliang-project-card {
  display: flex;
  align-items: center;
  gap: 14px;
  border-radius: 24px;
  padding: 16px;
}

.maliang-book-icon {
  width: 46px;
  height: 46px;
  border-radius: 16px;
  display: grid;
  place-items: center;
  background: linear-gradient(180deg, #d7ab67, #c28a45);
  color: #fff9ef;
  font-weight: 700;
}

.maliang-sidebar-caption,
.maliang-eyebrow,
.maliang-meta {
  font-size: 12px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: #9a7c66;
}

.maliang-icon-button,
.maliang-tab,
.maliang-side-chip,
.maliang-nav-button,
.maliang-pill-button,
.maliang-step-dot,
.maliang-template-button,
.maliang-genre-chip,
.maliang-primary-action,
.maliang-secondary-action {
  transition: all 0.2s ease;
}

.maliang-icon-button,
.maliang-pill-button,
.maliang-nav-button,
.maliang-side-chip,
.maliang-template-button,
.maliang-secondary-action {
  border: 1px solid rgba(138, 104, 76, 0.14);
  background: rgba(255, 248, 234, 0.92);
  color: #654734;
}

.maliang-icon-button {
  width: 38px;
  height: 38px;
  border-radius: 12px;
}

.maliang-tabs {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 8px;
}

.maliang-tab {
  border: none;
  border-radius: 14px;
  padding: 10px 8px;
  background: rgba(246, 235, 212, 0.92);
  color: #8a6d59;
  font-size: 14px;
}

.maliang-tab-active,
.maliang-nav-button-active,
.maliang-genre-chip.active,
.maliang-step-dot.active {
  background: linear-gradient(180deg, #f0cf8a, #e3bc72);
  color: #5b3d21;
}

.maliang-search-box {
  display: flex;
  align-items: center;
  gap: 10px;
  border-radius: 16px;
  padding: 12px 14px;
  border: 1px solid rgba(138, 104, 76, 0.12);
  background: rgba(255, 248, 234, 0.7);
}

.maliang-search-box input {
  flex: 1;
  border: none;
  background: transparent;
  outline: none;
  color: #8c715f;
}

.maliang-sidebar-stats,
.maliang-side-actions,
.maliang-tag-row,
.maliang-template-strip,
.maliang-topbar-left,
.maliang-topbar-right,
.maliang-hero-actions,
.maliang-genre-wrap {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.maliang-sidebar-stats {
  color: #765844;
  font-size: 14px;
}

.maliang-side-chip,
.maliang-template-button,
.maliang-genre-chip,
.maliang-nav-button,
.maliang-pill-button,
.maliang-secondary-action,
.maliang-primary-action {
  border-radius: 999px;
  padding: 10px 16px;
  font-size: 14px;
}

.maliang-primary-action {
  border: none;
  background: linear-gradient(180deg, #d89e55, #c18235);
  color: #fffaf3;
}

.maliang-primary-action.small {
  padding: 9px 14px;
}

.maliang-primary-action:disabled,
.maliang-secondary-action:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

.maliang-outline-empty,
.maliang-tip-box,
.maliang-success-box,
.maliang-warning-box,
.maliang-preview-card {
  border-radius: 22px;
  padding: 18px;
  border: 1px solid rgba(138, 104, 76, 0.12);
  background: rgba(247, 238, 221, 0.78);
}

.maliang-outline-title,
.maliang-panel-title,
.maliang-side-panel-title {
  font-size: 16px;
  font-weight: 700;
  color: #5d4332;
}

.maliang-outline-empty ul,
.maliang-bullet-list {
  margin: 14px 0 0;
  padding-left: 18px;
  color: #7e6251;
  line-height: 1.7;
}

.maliang-outline-empty li.done {
  color: #4f7a3f;
}

.maliang-side-footer {
  margin-top: auto;
  padding-top: 14px;
  border-top: 1px solid rgba(138, 104, 76, 0.12);
}

.maliang-main {
  min-width: 0;
  padding: 20px 24px 24px;
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.maliang-topbar {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  align-items: center;
  border-radius: 22px;
  padding: 12px 16px;
  background: rgba(252, 247, 236, 0.74);
  border: 1px solid rgba(138, 104, 76, 0.12);
}

.maliang-topbar-right {
  align-items: center;
  color: #8c715f;
  font-size: 14px;
}

.maliang-hero-card {
  border-radius: 28px;
  padding: 28px;
  display: flex;
  justify-content: space-between;
  gap: 20px;
  align-items: flex-end;
}

.maliang-hero-card h1 {
  margin: 6px 0 0;
  font-size: clamp(30px, 4vw, 44px);
  line-height: 1.05;
  font-family: 'Lora', serif;
  color: #563a29;
}

.maliang-hero-copy,
.maliang-panel-desc,
.maliang-section-header p {
  margin-top: 10px;
  max-width: 760px;
  color: #846957;
  line-height: 1.75;
}

.maliang-quick-grid,
.maliang-grid.two-col,
.maliang-grid.three-col {
  display: grid;
  gap: 16px;
}

.maliang-quick-grid {
  grid-template-columns: repeat(4, minmax(0, 1fr));
}

.maliang-quick-card {
  border-radius: 24px;
  padding: 18px;
  text-align: left;
}

.maliang-quick-card strong {
  display: block;
  margin-top: 12px;
  font-size: 18px;
  color: #573d2a;
}

.maliang-quick-card p,
.maliang-quick-index,
.maliang-summary-list dt,
.maliang-progress-row,
.maliang-side-kv span {
  color: #8c715f;
}

.maliang-quick-card p {
  margin-top: 8px;
  line-height: 1.65;
}

.maliang-workbench {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 300px;
  gap: 18px;
  border-radius: 30px;
  padding: 20px;
}

.maliang-workbench-main,
.maliang-workbench-side {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.maliang-section-header {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  align-items: flex-start;
}

.maliang-section-header h2 {
  margin: 6px 0 0;
  font-size: 28px;
  color: #573c2a;
}

.maliang-step-switcher {
  display: flex;
  gap: 8px;
}

.maliang-step-dot {
  width: 42px;
  height: 42px;
  border-radius: 999px;
  border: 1px solid rgba(138, 104, 76, 0.12);
  background: rgba(247, 238, 221, 0.9);
  color: #7b5d49;
}

.maliang-step-dot.done {
  box-shadow: inset 0 0 0 1px rgba(99, 143, 66, 0.26);
}

.maliang-grid.two-col {
  grid-template-columns: minmax(0, 1.2fr) minmax(320px, 0.9fr);
}

.maliang-grid.three-col {
  grid-template-columns: repeat(3, minmax(0, 1fr));
}

.maliang-panel,
.maliang-stat-panel,
.maliang-side-panel {
  border-radius: 28px;
  padding: 20px;
}

.accent-panel,
.maliang-side-panel.warm {
  background: rgba(247, 236, 214, 0.96);
}

.maliang-label {
  display: block;
  margin-bottom: 8px;
  font-size: 14px;
  font-weight: 600;
  color: #624736;
}

.compact-top {
  margin-top: 18px;
}

.maliang-input,
.maliang-textarea {
  width: 100%;
  border-radius: 18px;
  border: 1px solid rgba(138, 104, 76, 0.14);
  background: rgba(255, 251, 244, 0.98);
  color: #533928;
  outline: none;
  padding: 14px 16px;
  font-size: 15px;
}

.maliang-input:focus,
.maliang-textarea:focus {
  border-color: rgba(204, 149, 74, 0.7);
  box-shadow: 0 0 0 3px rgba(227, 190, 125, 0.24);
}

.maliang-textarea {
  resize: vertical;
  line-height: 1.7;
}

.maliang-textarea.small {
  min-height: 132px;
}

.maliang-textarea.editor {
  min-height: 280px;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
}

.maliang-textarea.preview {
  background: rgba(248, 241, 226, 0.86);
}

.large-number {
  font-size: 28px;
  font-weight: 700;
  text-align: center;
}

.maliang-field-error,
.maliang-error-banner {
  margin-top: 8px;
  color: #b3504d;
  font-size: 13px;
}

.maliang-error-banner {
  border-radius: 18px;
  padding: 14px 16px;
  border: 1px solid rgba(179, 80, 77, 0.22);
  background: rgba(255, 231, 227, 0.75);
}

.maliang-skill-list {
  display: grid;
  gap: 12px;
  margin-top: 16px;
}

.maliang-skill-card {
  width: 100%;
  text-align: left;
  border-radius: 22px;
  padding: 16px;
  border: 1px solid rgba(138, 104, 76, 0.12);
  background: rgba(255, 249, 238, 0.95);
}

.maliang-skill-card.selected {
  border-color: rgba(199, 145, 74, 0.48);
  background: rgba(255, 242, 214, 0.96);
}

.maliang-check,
.maliang-tag {
  color: #9d7648;
}

.maliang-tag {
  border-radius: 999px;
  padding: 4px 10px;
  background: rgba(227, 196, 152, 0.28);
  font-size: 12px;
}

.maliang-estimate-grid,
.maliang-summary-list {
  display: grid;
  gap: 14px;
}

.maliang-estimate-grid {
  grid-template-columns: repeat(2, minmax(0, 1fr));
  margin-top: 18px;
}

.maliang-estimate-grid span,
.maliang-side-kv,
.maliang-progress-row,
.maliang-summary-list div {
  display: flex;
  justify-content: space-between;
  gap: 12px;
}

.maliang-estimate-grid strong,
.maliang-summary-list dd,
.maliang-side-kv strong {
  color: #563b29;
  font-weight: 700;
}

.maliang-summary-list {
  margin-top: 18px;
}

.maliang-summary-list dt,
.maliang-summary-list dd {
  margin: 0;
}

.maliang-side-panel {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.maliang-progress-stack {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.maliang-footer-bar {
  border-radius: 24px;
  padding: 16px 18px;
  display: flex;
  justify-content: space-between;
  gap: 16px;
  align-items: center;
  position: sticky;
  bottom: 16px;
}

.maliang-footer-copy {
  display: flex;
  gap: 10px;
  color: #8c715f;
  font-size: 14px;
}

:deep(.markdown-preview h1) {
  font-size: 1.5rem;
  font-weight: 700;
  margin: 0 0 0.75rem;
}

:deep(.markdown-preview h2) {
  font-size: 1.2rem;
  font-weight: 700;
  margin: 1.25rem 0 0.65rem;
}

:deep(.markdown-preview h3) {
  font-size: 1rem;
  font-weight: 700;
  margin: 1rem 0 0.5rem;
}

:deep(.markdown-preview p) {
  margin: 0 0 0.9rem;
  line-height: 1.75;
}

:deep(.markdown-preview ul) {
  margin: 0.5rem 0 1rem 1.25rem;
  list-style: disc;
}

:deep(.markdown-preview blockquote) {
  margin: 0 0 1rem;
  padding-left: 0.9rem;
  border-left: 3px solid rgba(201, 146, 78, 0.55);
  opacity: 0.9;
}

:deep(.markdown-preview code) {
  padding: 0.15rem 0.35rem;
  border-radius: 0.35rem;
  background: rgba(127, 127, 127, 0.12);
  font-size: 0.92em;
}

@media (max-width: 1200px) {
  .maliang-shell,
  .maliang-workbench,
  .maliang-grid.two-col,
  .maliang-grid.three-col,
  .maliang-quick-grid {
    grid-template-columns: 1fr;
  }

  .maliang-sidebar {
    min-height: auto;
  }

  .maliang-topbar,
  .maliang-hero-card,
  .maliang-footer-bar,
  .maliang-section-header {
    flex-direction: column;
    align-items: stretch;
  }
}

@media (max-width: 768px) {
  .maliang-main {
    padding: 16px;
  }

  .maliang-sidebar {
    padding: 16px;
  }

  .maliang-estimate-grid {
    grid-template-columns: 1fr;
  }

  .maliang-footer-copy {
    flex-wrap: wrap;
  }
}
</style>
