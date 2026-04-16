<script setup>
import { ref, onMounted, provide, computed } from 'vue'
import { useRoute } from 'vue-router'
import AppSidebar from '@/components/AppSidebar.vue'
import TopNavigation from '@/components/TopNavigation.vue'

const route = useRoute()
const isDark = ref(true)

provide('theme-is-dark', isDark)

// 判断当前路由类型
const isLoginPage = computed(() => route.name === 'login')
const isAppPage = computed(() => ['home', 'creation', 'observation'].includes(route.name))

onMounted(() => {
  // 从 localStorage 读取主题偏好
  const saved = localStorage.getItem('theme')
  if (saved === 'light') {
    isDark.value = false
    document.documentElement.classList.remove('dark')
  } else {
    isDark.value = true
    document.documentElement.classList.add('dark')
  }
})

function toggleTheme() {
  isDark.value = !isDark.value
  if (isDark.value) {
    document.documentElement.classList.add('dark')
    localStorage.setItem('theme', 'dark')
  } else {
    document.documentElement.classList.remove('dark')
    localStorage.setItem('theme', 'light')
  }
}
</script>

<template>
  <div :class="[
    'min-h-screen transition-colors duration-300',
    isDark 
      ? 'bg-dark-background text-dark-foreground' 
      : 'bg-light-background text-light-foreground'
  ]">
    <!-- 登录页：无导航栏，无侧边栏 -->
    <template v-if="isLoginPage">
      <RouterView />
    </template>

    <!-- 其他所有页面：统一顶部导航栏 -->
    <template v-else>
      <TopNavigation :is-dark="isDark" @toggle-theme="toggleTheme" />
      
      <!-- 应用内页面：带侧边栏的布局 -->
      <template v-if="isAppPage">
        <div class="grid min-h-[calc(100vh-4rem)] grid-cols-1 lg:grid-cols-[264px_1fr] max-w-container mx-auto">
          <AppSidebar :is-dark="isDark" />
          <main class="min-w-0 px-4 py-6 lg:px-8 lg:py-8">
            <RouterView />
          </main>
        </div>
      </template>

      <!-- 其他页面：无侧边栏的布局 -->
      <template v-else>
        <main class="min-h-[calc(100vh-4rem)]">
          <RouterView />
        </main>
      </template>
    </template>
  </div>
</template>