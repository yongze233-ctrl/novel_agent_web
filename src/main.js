import { createPinia } from 'pinia'
import { createApp } from 'vue'

import App from './App.vue'
import router from './router'
import './styles/main.css'

// 引入 Lora 字体（马良写作风格）
import '@fontsource/lora/400.css'  // 常规字重
import '@fontsource/lora/700.css'  // 粗体字重

createApp(App).use(createPinia()).use(router).mount('#app')