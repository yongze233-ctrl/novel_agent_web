<script setup>
import AppSidebar from '@/components/AppSidebar.vue'
</script>

<template>
  <div class="min-h-screen bg-[#0b0d10] text-[#f4f7fb]">
    <div class="grid min-h-screen grid-cols-1 lg:grid-cols-[264px_1fr]">
      <AppSidebar />
      <main class="min-w-0">
        <RouterView />
      </main>
    </div>
  </div>
</template>
