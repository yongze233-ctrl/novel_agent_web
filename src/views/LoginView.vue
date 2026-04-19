<script setup>
import { computed, inject, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import { api } from '@/services/api'
import { persistAuthSession, resolveAuthRedirect } from '@/utils/auth'

const router = useRouter()
const route = useRoute()
const isDark = inject('theme-is-dark', ref(true))

const activeMode = ref('login')
const loginMethod = ref('email')
const loginStep = ref('choice')

const loginForm = ref({
  email: '',
  password: '',
})

const phoneForm = ref({
  phone: '',
  code: '',
})

const registerForm = ref({
  email: '',
  password: '',
  confirmPassword: '',
  agreeTerms: false,
})

const loginErrors = ref({})
const phoneErrors = ref({})
const registerErrors = ref({})
const authError = ref('')
const isSubmitting = ref(false)
const redirectTarget = computed(() => resolveAuthRedirect(route.query.redirect))

const cardClass = computed(() =>
  isDark.value
    ? 'border border-white/10 bg-white/[0.045] text-white shadow-[0_24px_80px_rgba(0,0,0,0.42)]'
    : 'border border-black/5 bg-white text-[#0d0d0d] shadow-[0_20px_60px_rgba(15,23,42,0.12)]',
)

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

function isValidPhone(phone) {
  return /^1\d{10}$/.test(phone)
}

function clearErrors() {
  loginErrors.value = {}
  phoneErrors.value = {}
  registerErrors.value = {}
  authError.value = ''
}

function resetForms() {
  loginForm.value = {
    email: '',
    password: '',
  }
  phoneForm.value = {
    phone: '',
    code: '',
  }
  registerForm.value = {
    email: '',
    password: '',
    confirmPassword: '',
    agreeTerms: false,
  }
  activeMode.value = 'login'
  loginMethod.value = 'email'
  loginStep.value = 'choice'
  clearErrors()
}

function openLoginMethod(method) {
  loginMethod.value = method
  loginStep.value = 'form'
  clearErrors()
}

function backToLoginChoice() {
  loginStep.value = 'choice'
  clearErrors()
}

function switchMode(mode) {
  activeMode.value = mode
  clearErrors()

  if (mode === 'register') {
    loginMethod.value = 'email'
    loginStep.value = 'choice'
    return
  }

  loginStep.value = 'choice'
}

async function handleLogin() {
  loginErrors.value = {}
  authError.value = ''

  if (!loginForm.value.email) {
    loginErrors.value.email = '请输入邮箱地址'
  } else if (!isValidEmail(loginForm.value.email)) {
    loginErrors.value.email = '邮箱格式不正确'
  }

  if (!loginForm.value.password) {
    loginErrors.value.password = '请输入密码'
  }

  if (Object.keys(loginErrors.value).length > 0) {
    return
  }

  isSubmitting.value = true
  try {
    const response = await api.login(loginForm.value)
    persistAuthSession({
      token: response?.token || '',
      tokenType: response?.token_type || 'bearer',
      expiresAt: response?.expires_at || '',
      user: response?.user || null,
    })
    await router.push(redirectTarget.value)
  } catch (error) {
    authError.value = error?.message || '登录失败，请稍后重试'
  } finally {
    isSubmitting.value = false
  }
}

async function handlePhoneLogin() {
  phoneErrors.value = {}
  authError.value = ''

  if (!phoneForm.value.phone) {
    phoneErrors.value.phone = '请输入手机号'
  } else if (!isValidPhone(phoneForm.value.phone)) {
    phoneErrors.value.phone = '手机号格式不正确'
  }

  if (!phoneForm.value.code) {
    phoneErrors.value.code = '请输入验证码'
  } else if (!/^\d{6}$/.test(phoneForm.value.code)) {
    phoneErrors.value.code = '验证码应为 6 位数字'
  }

  if (Object.keys(phoneErrors.value).length > 0) {
    return
  }

  authError.value = '当前版本暂不支持手机号登录，请先使用邮箱注册/登录。'
}

async function handleRegister() {
  registerErrors.value = {}
  authError.value = ''

  if (!registerForm.value.email) {
    registerErrors.value.email = '请输入邮箱地址'
  } else if (!isValidEmail(registerForm.value.email)) {
    registerErrors.value.email = '邮箱格式不正确'
  }

  if (!registerForm.value.password) {
    registerErrors.value.password = '请输入密码'
  } else if (registerForm.value.password.length < 6) {
    registerErrors.value.password = '密码至少需要 6 位'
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
  try {
    const response = await api.register({
      email: registerForm.value.email,
      password: registerForm.value.password,
      displayName: registerForm.value.email.split('@')[0] || '新用户',
    })
    persistAuthSession({
      token: response?.token || '',
      tokenType: response?.token_type || 'bearer',
      expiresAt: response?.expires_at || '',
      user: response?.user || null,
    })
    await router.push(redirectTarget.value)
  } catch (error) {
    authError.value = error?.message || '注册失败，请稍后重试'
  } finally {
    isSubmitting.value = false
  }
}

function getInputClasses(hasError = false) {
  return [
    'focus-ring w-full rounded-lg border px-4 py-3 text-sm transition',
    hasError
      ? isDark.value
        ? 'border-rose-500/40 bg-rose-500/10 text-white placeholder:text-rose-200/60'
        : 'border-rose-300 bg-rose-50 text-rose-900 placeholder:text-rose-400'
      : isDark.value
        ? 'border-white/10 bg-[#12161b] text-white placeholder:text-[#677384]'
        : 'border-black/10 bg-white text-[#0d0d0d] placeholder:text-gray-400',
  ]
}

function getPrimaryButtonClasses() {
  return [
    'focus-ring inline-flex w-full items-center justify-center rounded-lg px-4 py-3 text-sm font-medium transition',
    isSubmitting.value
      ? isDark.value
        ? 'cursor-not-allowed bg-[#49dcb1]/70 text-[#07100d] opacity-70'
        : 'cursor-not-allowed bg-emerald-600/70 text-white opacity-70'
      : isDark.value
        ? 'bg-[#49dcb1] text-[#07100d] hover:bg-[#77f0cf]'
        : 'bg-emerald-600 text-white hover:bg-emerald-700',
  ]
}

function getSecondaryButtonClasses(fullWidth = false) {
  return [
    'focus-ring inline-flex items-center justify-center rounded-lg border px-4 py-3 text-sm font-medium transition',
    fullWidth ? 'w-full' : '',
    isDark.value
      ? 'border-white/10 bg-transparent text-white hover:bg-white/[0.04]'
      : 'border-black/10 bg-white text-[#0d0d0d] hover:bg-black/[0.03]',
  ]
}

onMounted(() => {
  resetForms()
})
</script>

<template>
  <div class="min-h-screen" :class="isDark ? 'bg-[#0b0d10]' : 'bg-[#f9f8f5]'">
    <div class="flex min-h-screen items-center justify-center p-4 sm:p-6 md:p-8">
      <div class="w-full max-w-md">
        <section :class="['relative rounded-lg p-6 sm:p-8', cardClass]">
          <div class="flex flex-col items-center">
            <RouterLink to="/" class="focus-ring mb-8 flex items-center justify-center">
              <div
                :class="[
                  'flex h-12 w-12 items-center justify-center rounded-full text-xl font-semibold',
                  isDark ? 'bg-[#49dcb1] text-[#07100d]' : 'bg-emerald-600 text-white',
                ]"
                style="font-family: 'Lora', serif;"
              >
                N
              </div>
            </RouterLink>

            <h1
              class="text-center text-[32px] font-semibold leading-tight"
              style="font-family: 'Lora', serif;"
            >
              {{ activeMode === 'login' ? '欢迎回来' : '创建你的账号' }}
            </h1>

            <p class="mt-2 text-center text-sm" :class="isDark ? 'text-[#aeb8c5]' : 'text-gray-600'">
              {{ activeMode === 'login' ? '登录后继续你的创作流程。' : '注册后立即进入创作平台。' }}
            </p>
          </div>

          <div class="mt-6 w-full space-y-4">
            <div
              v-if="authError"
              class="rounded-lg border px-4 py-3 text-sm"
              :class="isDark ? 'border-rose-500/30 bg-rose-500/10 text-rose-200' : 'border-rose-200 bg-rose-50 text-rose-700'"
            >
              {{ authError }}
            </div>

            <template v-if="activeMode === 'login' && loginStep === 'choice'">
              <button type="button" :class="getPrimaryButtonClasses()" @click="openLoginMethod('email')">
                继续使用邮箱
              </button>

              <button type="button" :class="getSecondaryButtonClasses(true)" @click="openLoginMethod('phone')">
                使用手机号登录
              </button>
            </template>

            <template v-else-if="activeMode === 'login'">
              <div class="flex items-center justify-between text-sm" :class="isDark ? 'text-[#8893a3]' : 'text-gray-600'">
                <button type="button" class="transition hover:underline" @click="backToLoginChoice">
                  其他登录方式
                </button>

                <button
                  type="button"
                  class="transition hover:underline"
                  @click="openLoginMethod(loginMethod === 'email' ? 'phone' : 'email')"
                >
                  {{ loginMethod === 'email' ? '使用手机号' : '使用邮箱' }}
                </button>
              </div>

              <form v-if="loginMethod === 'email'" class="space-y-4" @submit.prevent="handleLogin">
                <div>
                  <label class="mb-2 block text-sm font-medium">邮箱地址</label>
                  <input v-model="loginForm.email" type="email" placeholder="name@example.com" :class="getInputClasses(!!loginErrors.email)" />
                  <p v-if="loginErrors.email" class="mt-2 text-xs" :class="isDark ? 'text-rose-400' : 'text-rose-600'">
                    {{ loginErrors.email }}
                  </p>
                </div>

                <div>
                  <label class="mb-2 block text-sm font-medium">密码</label>
                  <input v-model="loginForm.password" type="password" placeholder="请输入密码" :class="getInputClasses(!!loginErrors.password)" />
                  <p v-if="loginErrors.password" class="mt-2 text-xs" :class="isDark ? 'text-rose-400' : 'text-rose-600'">
                    {{ loginErrors.password }}
                  </p>
                </div>

                <button type="submit" :disabled="isSubmitting" :class="getPrimaryButtonClasses()">
                  <span v-if="isSubmitting">登录中...</span>
                  <span v-else>立即登录</span>
                </button>
              </form>

              <form v-else class="space-y-4" @submit.prevent="handlePhoneLogin">
                <div>
                  <label class="mb-2 block text-sm font-medium">手机号码</label>
                  <input v-model="phoneForm.phone" type="tel" placeholder="13800138000" :class="getInputClasses(!!phoneErrors.phone)" />
                  <p v-if="phoneErrors.phone" class="mt-2 text-xs" :class="isDark ? 'text-rose-400' : 'text-rose-600'">
                    {{ phoneErrors.phone }}
                  </p>
                </div>

                <div>
                  <label class="mb-2 block text-sm font-medium">验证码</label>
                  <div class="flex gap-2">
                    <input v-model="phoneForm.code" type="text" placeholder="6 位验证码" :class="getInputClasses(!!phoneErrors.code)" />
                    <button type="button" :class="getSecondaryButtonClasses()">获取验证码</button>
                  </div>
                  <p v-if="phoneErrors.code" class="mt-2 text-xs" :class="isDark ? 'text-rose-400' : 'text-rose-600'">
                    {{ phoneErrors.code }}
                  </p>
                </div>

                <button type="submit" :disabled="isSubmitting" :class="getPrimaryButtonClasses()">
                  <span v-if="isSubmitting">登录中...</span>
                  <span v-else>立即登录</span>
                </button>
              </form>
            </template>

            <template v-else>
              <form class="space-y-4" @submit.prevent="handleRegister">
                <div>
                  <label class="mb-2 block text-sm font-medium">邮箱地址</label>
                  <input v-model="registerForm.email" type="email" placeholder="name@example.com" :class="getInputClasses(!!registerErrors.email)" />
                  <p v-if="registerErrors.email" class="mt-2 text-xs" :class="isDark ? 'text-rose-400' : 'text-rose-600'">
                    {{ registerErrors.email }}
                  </p>
                </div>

                <div>
                  <label class="mb-2 block text-sm font-medium">密码</label>
                  <input v-model="registerForm.password" type="password" placeholder="至少 6 位字符" :class="getInputClasses(!!registerErrors.password)" />
                  <p v-if="registerErrors.password" class="mt-2 text-xs" :class="isDark ? 'text-rose-400' : 'text-rose-600'">
                    {{ registerErrors.password }}
                  </p>
                </div>

                <div>
                  <label class="mb-2 block text-sm font-medium">确认密码</label>
                  <input v-model="registerForm.confirmPassword" type="password" placeholder="再次输入密码" :class="getInputClasses(!!registerErrors.confirmPassword)" />
                  <p v-if="registerErrors.confirmPassword" class="mt-2 text-xs" :class="isDark ? 'text-rose-400' : 'text-rose-600'">
                    {{ registerErrors.confirmPassword }}
                  </p>
                </div>

                <label class="flex items-start gap-3 rounded-lg border p-3 text-sm leading-6" :class="isDark ? 'border-white/10 text-[#aeb8c5]' : 'border-black/5 text-gray-600'">
                  <input
                    v-model="registerForm.agreeTerms"
                    type="checkbox"
                    class="mt-1 h-4 w-4 rounded border focus:ring-0 focus:ring-offset-0"
                    :class="isDark ? 'border-white/20 bg-[#12161b] text-white' : 'border-black/10 bg-white text-black'"
                  />
                  <span>
                    我已阅读并同意
                    <RouterLink to="/terms" class="font-medium hover:underline" :class="isDark ? 'text-[#77f0cf]' : 'text-emerald-700'">
                      《用户协议》
                    </RouterLink>
                    与
                    <RouterLink to="/privacy" class="font-medium hover:underline" :class="isDark ? 'text-[#77f0cf]' : 'text-emerald-700'">
                      《隐私政策》
                    </RouterLink>
                  </span>
                </label>
                <p v-if="registerErrors.agreeTerms" class="mt-2 text-xs" :class="isDark ? 'text-rose-400' : 'text-rose-600'">
                  {{ registerErrors.agreeTerms }}
                </p>

                <button type="submit" :disabled="isSubmitting" :class="getPrimaryButtonClasses()">
                  <span v-if="isSubmitting">注册中...</span>
                  <span v-else>免费注册</span>
                </button>
              </form>
            </template>
          </div>

          <p class="mt-6 text-center text-sm" :class="isDark ? 'text-[#8893a3]' : 'text-gray-600'">
            <template v-if="activeMode === 'login'">
              还没有账号？
              <button
                type="button"
                class="font-medium transition hover:underline"
                :class="isDark ? 'text-[#77f0cf]' : 'text-emerald-700'"
                @click="switchMode('register')"
              >
                免费注册
              </button>
            </template>
            <template v-else>
              已有账号？
              <button
                type="button"
                class="font-medium transition hover:underline"
                :class="isDark ? 'text-[#77f0cf]' : 'text-emerald-700'"
                @click="switchMode('login')"
              >
                立即登录
              </button>
            </template>
          </p>
        </section>

        <div class="mt-6 space-y-3 text-center">
          <div class="flex items-center justify-center gap-3 text-sm" :class="isDark ? 'text-[#8893a3]' : 'text-gray-600'">
            <RouterLink to="/terms" class="hover:underline">用户协议</RouterLink>
            <span>•</span>
            <RouterLink to="/privacy" class="hover:underline">隐私政策</RouterLink>
          </div>
          <p class="text-xs" :class="isDark ? 'text-[#8893a3]' : 'text-gray-600'">
            © 2024 Novel Agent AI 协同创作平台
          </p>
        </div>
      </div>
    </div>
  </div>
</template>
