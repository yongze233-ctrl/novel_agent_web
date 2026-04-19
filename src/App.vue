<script setup>
import { ref, onMounted, provide, computed } from 'vue'
import { useRoute } from 'vue-router'
import AppSidebar from '@/components/AppSidebar.vue'
import ApiConfigPanel from '@/components/ApiConfigPanel.vue'
import TopNavigation from '@/components/TopNavigation.vue'

const route = useRoute()
const isDark = ref(true)

provide('theme-is-dark', isDark)

const isLoginPage = computed(() => route.name === 'login')
const isWorkspaceRoute = computed(() => ['creation', 'observation'].includes(route.name))
const hasSidebar = computed(() => false)

onMounted(() => {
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
    isWorkspaceRoute
      ? 'bg-[#efe2c8] text-[#4b3425]'
      : isDark
        ? 'bg-dark-background text-dark-foreground'
        : 'bg-light-background text-light-foreground'
  ]">
    <template v-if="isLoginPage">
      <RouterView />
    </template>

    <template v-else-if="isWorkspaceRoute">
      <RouterView />
    </template>

    <template v-else>
      <TopNavigation :is-dark="isDark" @toggle-theme="toggleTheme" />

      <template v-if="hasSidebar">
        <div class="grid min-h-[calc(100vh-4rem)] grid-cols-1 lg:grid-cols-[264px_1fr] max-w-container mx-auto">
          <AppSidebar :is-dark="isDark" />
          <main class="min-w-0 px-4 py-6 lg:px-8 lg:py-8">
            <RouterView />
          </main>
        </div>
      </template>

      <template v-else>
        <main class="min-h-[calc(100vh-4rem)]">
          <RouterView />
        </main>
      </template>
    </template>

    <ApiConfigPanel />
  </div>
</template>
