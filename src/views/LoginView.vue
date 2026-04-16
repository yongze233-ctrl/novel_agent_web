<script setup>
import { ref, inject, onMounted } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const isDark = inject('theme-is-dark', true)

// 登录/注册模式切换
const activeMode = ref('login') // 'login' 或 'register'

// 登录方式切换（邮箱/手机）
const loginMethod = ref('email') // 'email' 或 'phone'

// 表单数据
const loginForm = ref({
  email: '',
  password: ''
})

const registerForm = ref({
  email: '',
  password: '',
  confirmPassword: '',
  agreeTerms: false
})

// 表单验证状态
const loginErrors = ref({})
const registerErrors = ref({})
const isSubmitting = ref(false)

// 处理登录
const handleLogin = async () => {
  // 简单验证
  loginErrors.value = {}
  if (!loginForm.value.email) {
    loginErrors.value.email = '请输入邮箱地址'
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(loginForm.value.email)) {
    loginErrors.value.email = '邮箱格式不正确'
  }
  
  if (!loginForm.value.password) {
    loginErrors.value.password = '请输入密码'
  }
  
  if (Object.keys(loginErrors.value).length > 0) {
    return
  }
  
  isSubmitting.value = true
  // TODO: 调用登录API
  await new Promise(resolve => setTimeout(resolve, 1000))
  isSubmitting.value = false
  
  // 登录成功后跳转到首页
  router.push('/')
}

// 处理注册
const handleRegister = async () => {
  // 简单验证
  registerErrors.value = {}
  if (!registerForm.value.email) {
    registerErrors.value.email = '请输入邮箱地址'
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(registerForm.value.email)) {
    registerErrors.value.email = '邮箱格式不正确'
  }
  
  if (!registerForm.value.password) {
    registerErrors.value.password = '请输入密码'
  } else if (registerForm.value.password.length < 6) {
    registerErrors.value.password = '密码至少需要6位'
  }
  
  if (!registerForm.value.confirmPassword) {
    registerErrors.value.confirmPassword = '请确认密码'
  } else if (registerForm.value.password !== registerForm.value.confirmPassword) {
    registerErrors.value.confirmPassword = '两次输入的密码不一致'
  }
  
  if (!registerForm.value.agreeTerms) {
    registerErrors.value.agreeTerms = '请阅读并同意用户协议'
  }
  
  if (Object.keys(registerErrors.value).length > 0) {
    return
  }
  
  isSubmitting.value = true
  // TODO: 调用注册API
  await new Promise(resolve => setTimeout(resolve, 1000))
  isSubmitting.value = false
  
  // 注册成功后自动登录并跳转
  activeMode.value = 'login'
  loginForm.value.email = registerForm.value.email
  loginForm.value.password = registerForm.value.password
}

// 重置表单
const resetForms = () => {
  loginForm.value = { email: '', password: '' }
  registerForm.value = { email: '', password: '', confirmPassword: '', agreeTerms: false }
  loginErrors.value = {}
  registerErrors.value = {}
}

// 页面加载时重置表单
onMounted(() => {
  resetForms()
})
</script>

<template>
  <div class="min-h-screen flex items-center justify-center p-4" :class="isDark ? 'bg-dark-background' : 'bg-light-background'">
    <div class="w-full max-w-md">
      <!-- Logo 和标题 -->
      <div class="text-center mb-8">
        <div class="inline-flex items-center justify-center p-3 rounded-2xl mb-4" :class="isDark ? 'bg-dark-primary/10' : 'bg-light-primary/10'">
          <svg viewBox="0 0 24 24" class="h-10 w-10" :class="isDark ? 'text-dark-primary' : 'text-light-primary'" fill="none" aria-hidden="true">
            <path d="M5 4h9.5A4.5 4.5 0 0 1 19 8.5V20H8.5A3.5 3.5 0 0 1 5 16.5V4Z" stroke="currentColor" stroke-width="2" />
            <path d="M9 8h5M9 12h6M9 16h4" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
          </svg>
        </div>
        <h1 class="text-3xl font-bold mb-2" :class="isDark ? 'text-white' : 'text-light-foreground'" style="font-family: 'Lora', serif;">
          Novel Agent
        </h1>
        <p :class="['text-sm', isDark ? 'text-dark-muted' : 'text-light-muted']">
          AI 小说协同创作平台
        </p>
      </div>

      <!-- 登录/注册卡片 -->
      <div class="rounded-2xl border overflow-hidden shadow-xl" :class="[
        isDark 
          ? 'border-white/10 bg-dark-card/95' 
          : 'border-light-card-border bg-white'
      ]">
        <!-- 模式切换选项卡 -->
        <div class="flex border-b" :class="isDark ? 'border-white/10' : 'border-light-card-border'">
          <button
            type="button"
            :class="[
              'flex-1 py-4 text-sm font-medium transition',
              activeMode === 'login'
                ? (isDark 
                    ? 'text-white border-b-2 border-dark-primary' 
                    : 'text-light-foreground border-b-2 border-light-primary')
                : (isDark 
                    ? 'text-dark-muted hover:text-white' 
                    : 'text-light-muted hover:text-light-foreground')
            ]"
            @click="activeMode = 'login'; resetForms()"
          >
            登录账户
          </button>
          <button
            type="button"
            :class="[
              'flex-1 py-4 text-sm font-medium transition',
              activeMode === 'register'
                ? (isDark 
                    ? 'text-white border-b-2 border-dark-primary' 
                    : 'text-light-foreground border-b-2 border-light-primary')
                : (isDark 
                    ? 'text-dark-muted hover:text-white' 
                    : 'text-light-muted hover:text-light-foreground')
            ]"
            @click="activeMode = 'register'; resetForms()"
          >
            注册账户
          </button>
        </div>

        <!-- 登录表单 -->
        <div v-if="activeMode === 'login'" class="p-6">
          <!-- 登录方式切换 -->
          <div class="flex rounded-lg border mb-6 p-1" :class="isDark ? 'border-white/10 bg-white/[0.04]' : 'border-light-card-border bg-black/[0.04]'">
            <button
              type="button"
              :class="[
                'flex-1 py-2 text-sm font-medium rounded-md transition',
                loginMethod === 'email'
                  ? (isDark 
                      ? 'bg-dark-primary text-[#07100d]' 
                      : 'bg-light-primary text-white')
                  : (isDark 
                      ? 'text-dark-muted hover:text-white' 
                      : 'text-light-muted hover:text-light-foreground')
              ]"
              @click="loginMethod = 'email'"
            >
              邮箱登录
            </button>
            <button
              type="button"
              :class="[
                'flex-1 py-2 text-sm font-medium rounded-md transition',
                loginMethod === 'phone'
                  ? (isDark 
                      ? 'bg-dark-primary text-[#07100d]' 
                      : 'bg-light-primary text-white')
                  : (isDark 
                      ? 'text-dark-muted hover:text-white' 
                      : 'text-light-muted hover:text-light-foreground')
              ]"
              @click="loginMethod = 'phone'"
            >
              手机登录
            </button>
          </div>

          <!-- 邮箱登录表单 -->
          <form v-if="loginMethod === 'email'" @submit.prevent="handleLogin" class="space-y-4">
            <div>
              <label class="block text-sm font-medium mb-2" :class="isDark ? 'text-white' : 'text-light-foreground'">
                邮箱地址
              </label>
              <input
                v-model="loginForm.email"
                type="email"
                placeholder="name@example.com"
                :class="[
                  'focus-ring w-full rounded-lg border px-3 py-3 text-sm transition',
                  loginErrors.email
                    ? (isDark 
                        ? 'border-rose-500/50 bg-rose-500/5 text-white' 
                        : 'border-rose-400 bg-rose-50 text-rose-900')
                    : (isDark 
                        ? 'border-white/10 bg-white/[0.04] text-white placeholder:text-dark-muted' 
                        : 'border-light-card-border bg-white text-light-foreground placeholder:text-light-muted')
                ]"
              />
              <p v-if="loginErrors.email" class="mt-1 text-xs" :class="isDark ? 'text-rose-400' : 'text-rose-600'">
                {{ loginErrors.email }}
              </p>
            </div>

            <div>
              <div class="flex items-center justify-between mb-2">
                <label class="block text-sm font-medium" :class="isDark ? 'text-white' : 'text-light-foreground'">
                  安全密码
                </label>
                <button
                  type="button"
                  class="text-xs hover:underline"
                  :class="isDark ? 'text-dark-primary hover:text-dark-primary/80' : 'text-light-primary hover:text-light-primary/80'"
                >
                  忘记密码？
                </button>
              </div>
              <input
                v-model="loginForm.password"
                type="password"
                placeholder="••••••••"
                :class="[
                  'focus-ring w-full rounded-lg border px-3 py-3 text-sm transition',
                  loginErrors.password
                    ? (isDark 
                        ? 'border-rose-500/50 bg-rose-500/5 text-white' 
                        : 'border-rose-400 bg-rose-50 text-rose-900')
                    : (isDark 
                        ? 'border-white/10 bg-white/[0.04] text-white placeholder:text-dark-muted' 
                        : 'border-light-card-border bg-white text-light-foreground placeholder:text-light-muted')
                ]"
              />
              <p v-if="loginErrors.password" class="mt-1 text-xs" :class="isDark ? 'text-rose-400' : 'text-rose-600'">
                {{ loginErrors.password }}
              </p>
            </div>

            <div class="flex items-center">
              <input
                id="remember-me"
                type="checkbox"
                class="h-4 w-4 rounded border focus:ring-0 focus:ring-offset-0"
                :class="isDark ? 'border-white/20 bg-white/[0.04] text-dark-primary' : 'border-light-card-border bg-white text-light-primary'"
              />
              <label for="remember-me" class="ml-2 text-sm" :class="isDark ? 'text-dark-muted' : 'text-light-muted'">
                保持登录状态
              </label>
            </div>

            <button
              type="submit"
              :disabled="isSubmitting"
              :class="[
                'focus-ring w-full rounded-lg py-3 text-sm font-medium transition',
                isSubmitting
                  ? (isDark 
                      ? 'bg-dark-primary/70 cursor-not-allowed text-[#07100d]' 
                      : 'bg-light-primary/70 cursor-not-allowed text-white')
                  : (isDark 
                      ? 'bg-dark-primary hover:bg-dark-primary/90 text-[#07100d]' 
                      : 'bg-light-primary hover:bg-light-primary/90 text-white')
              ]"
            >
              <span v-if="isSubmitting">登录中...</span>
              <span v-else>立即登录</span>
            </button>
          </form>

          <!-- 手机登录表单 -->
          <form v-if="loginMethod === 'phone'" @submit.prevent="handleLogin" class="space-y-4">
            <div>
              <label class="block text-sm font-medium mb-2" :class="isDark ? 'text-white' : 'text-light-foreground'">
                手机号码
              </label>
              <input
                type="tel"
                placeholder="13800138000"
                :class="[
                  'focus-ring w-full rounded-lg border px-3 py-3 text-sm transition',
                  isDark 
                    ? 'border-white/10 bg-white/[0.04] text-white placeholder:text-dark-muted' 
                    : 'border-light-card-border bg-white text-light-foreground placeholder:text-light-muted'
                ]"
              />
            </div>

            <div>
              <label class="block text-sm font-medium mb-2" :class="isDark ? 'text-white' : 'text-light-foreground'">
                验证码
              </label>
              <div class="flex gap-2">
                <input
                  type="text"
                  placeholder="6位验证码"
                  :class="[
                    'focus-ring flex-1 rounded-lg border px-3 py-3 text-sm transition',
                    isDark 
                      ? 'border-white/10 bg-white/[0.04] text-white placeholder:text-dark-muted' 
                      : 'border-light-card-border bg-white text-light-foreground placeholder:text-light-muted'
                  ]"
                />
                <button
                  type="button"
                  class="focus-ring rounded-lg border px-4 text-sm font-medium transition whitespace-nowrap"
                  :class="isDark 
                    ? 'border-white/10 bg-white/[0.04] text-white hover:bg-white/[0.08]' 
                    : 'border-light-card-border bg-black/[0.04] text-black hover:bg-black/[0.08]'"
                >
                  获取验证码
                </button>
              </div>
            </div>

            <button
              type="submit"
              :disabled="isSubmitting"
              :class="[
                'focus-ring w-full rounded-lg py-3 text-sm font-medium transition',
                isSubmitting
                  ? (isDark 
                      ? 'bg-dark-primary/70 cursor-not-allowed text-[#07100d]' 
                      : 'bg-light-primary/70 cursor-not-allowed text-white')
                  : (isDark 
                      ? 'bg-dark-primary hover:bg-dark-primary/90 text-[#07100d]' 
                      : 'bg-light-primary hover:bg-light-primary/90 text-white')
              ]"
            >
              <span v-if="isSubmitting">登录中...</span>
              <span v-else>立即登录</span>
            </button>
          </form>

          <!-- 注册提示 -->
          <div class="mt-6 pt-6 border-t text-center" :class="isDark ? 'border-white/10' : 'border-light-card-border'">
            <p class="text-sm" :class="isDark ? 'text-dark-muted' : 'text-light-muted'">
              还没有创作账号？
              <button
                type="button"
                class="font-medium hover:underline"
                :class="isDark ? 'text-dark-primary' : 'text-light-primary'"
                @click="activeMode = 'register'"
              >
                免费注册
              </button>
            </p>
          </div>
        </div>

        <!-- 注册表单 -->
        <div v-if="activeMode === 'register'" class="p-6">
          <form @submit.prevent="handleRegister" class="space-y-4">
            <div>
              <label class="block text-sm font-medium mb-2" :class="isDark ? 'text-white' : 'text-light-foreground'">
                邮箱地址
              </label>
              <input
                v-model="registerForm.email"
                type="email"
                placeholder="name@example.com"
                :class="[
                  'focus-ring w-full rounded-lg border px-3 py-3 text-sm transition',
                  registerErrors.email
                    ? (isDark 
                        ? 'border-rose-500/50 bg-rose-500/5 text-white' 
                        : 'border-rose-400 bg-rose-50 text-rose-900')
                    : (isDark 
                        ? 'border-white/10 bg-white/[0.04] text-white placeholder:text-dark-muted' 
                        : 'border-light-card-border bg-white text-light-foreground placeholder:text-light-muted')
                ]"
              />
              <p v-if="registerErrors.email" class="mt-1 text-xs" :class="isDark ? 'text-rose-400' : 'text-rose-600'">
                {{ registerErrors.email }}
              </p>
            </div>

            <div>
              <label class="block text-sm font-medium mb-2" :class="isDark ? 'text-white' : 'text-light-foreground'">
                设置密码
              </label>
              <input
                v-model="registerForm.password"
                type="password"
                placeholder="至少6位"
                :class="[
                  'focus-ring w-full rounded-lg border px-3 py-3 text-sm transition',
                  registerErrors.password
                    ? (isDark 
                        ? 'border-rose-500/50 bg-rose-500/5 text-white' 
                        : 'border-rose-400 bg-rose-50 text-rose-900')
                    : (isDark 
                        ? 'border-white/10 bg-white/[0.04] text-white placeholder:text-dark-muted' 
                        : 'border-light-card-border bg-white text-light-foreground placeholder:text-light-muted')
                ]"
              />
              <p v-if="registerErrors.password" class="mt-1 text-xs" :class="isDark ? 'text-rose-400' : 'text-rose-600'">
                {{ registerErrors.password }}
              </p>
            </div>

            <div>
              <label class="block text-sm font-medium mb-2" :class="isDark ? 'text-white' : 'text-light-foreground'">
                确认密码
              </label>
              <input
                v-model="registerForm.confirmPassword"
                type="password"
                placeholder="重复输入"
                :class="[
                  'focus-ring w-full rounded-lg border px-3 py-3 text-sm transition',
                  registerErrors.confirmPassword
                    ? (isDark 
                        ? 'border-rose-500/50 bg-rose-500/5 text-white' 
                        : 'border-rose-400 bg-rose-50 text-rose-900')
                    : (isDark 
                        ? 'border-white/10 bg-white/[0.04] text-white placeholder:text-dark-muted' 
                        : 'border-light-card-border bg-white text-light-foreground placeholder:text-light-muted')
                ]"
              />
              <p v-if="registerErrors.confirmPassword" class="mt-1 text-xs" :class="isDark ? 'text-rose-400' : 'text-rose-600'">
                {{ registerErrors.confirmPassword }}
              </p>
            </div>

            <div class="flex items-start">
              <input
                id="agree-terms"
                v-model="registerForm.agreeTerms"
                type="checkbox"
                class="h-4 w-4 mt-0.5 rounded border focus:ring-0 focus:ring-offset-0"
                :class="isDark ? 'border-white/20 bg-white/[0.04] text-dark-primary' : 'border-light-card-border bg-white text-light-primary'"
              />
              <label for="agree-terms" class="ml-2 text-xs leading-relaxed" :class="isDark ? 'text-dark-muted' : 'text-light-muted'">
                我已阅读并同意
                <button
                  type="button"
                  class="hover:underline"
                  :class="isDark ? 'text-dark-primary' : 'text-light-primary'"
                >
                  《用户协议》
                </button>
                与
                <button
                  type="button"
                  class="hover:underline"
                  :class="isDark ? 'text-dark-primary' : 'text-light-primary'"
                >
                  《隐私政策》
                </button>
                勾选即表示您已同意服务条款
              </label>
            </div>
            <p v-if="registerErrors.agreeTerms" class="mt-1 text-xs" :class="isDark ? 'text-rose-400' : 'text-rose-600'">
              {{ registerErrors.agreeTerms }}
            </p>

            <button
              type="submit"
              :disabled="isSubmitting"
              :class="[
                'focus-ring w-full rounded-lg py-3 text-sm font-medium transition',
                isSubmitting
                  ? (isDark 
                      ? 'bg-dark-primary/70 cursor-not-allowed text-[#07100d]' 
                      : 'bg-light-primary/70 cursor-not-allowed text-white')
                  : (isDark 
                      ? 'bg-dark-primary hover:bg-dark-primary/90 text-[#07100d]' 
                      : 'bg-light-primary hover:bg-light-primary/90 text-white')
              ]"
            >
              <span v-if="isSubmitting">注册中...</span>
              <span v-else>开启创作之旅</span>
            </button>
          </form>

          <!-- 登录提示 -->
          <div class="mt-6 pt-6 border-t text-center" :class="isDark ? 'border-white/10' : 'border-light-card-border'">
            <p class="text-sm" :class="isDark ? 'text-dark-muted' : 'text-light-muted'">
              已有创作账号？
              <button
                type="button"
                class="font-medium hover:underline"
                :class="isDark ? 'text-dark-primary' : 'text-light-primary'"
                @click="activeMode = 'login'"
              >
                立即登录
              </button>
            </p>
          </div>
        </div>
      </div>

      <!-- 页脚 -->
      <div class="mt-8 text-center">
        <p class="text-xs" :class="isDark ? 'text-dark-muted' : 'text-light-muted'">
          © 2024 Novel Agent AI 小说协同创作平台
        </p>
        <p class="mt-1 text-xs" :class="isDark ? 'text-dark-muted' : 'text-light-muted'">
          本产品仅供学习交流使用
        </p>
      </div>
    </div>
  </div>
</template>