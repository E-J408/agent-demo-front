import './assets/main.css'

import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import 'element-plus/theme-chalk/dark/css-vars.css' // 添加暗黑模式样式
import 'github-markdown-css/github-markdown.css'
import hljs from 'highlight.js'
import 'highlight.js/styles/night-owl.css' // 使用 GitHub 风格的代码高亮样式
import * as ElementPlusIconsVue from '@element-plus/icons-vue'

// 初始化代码高亮
hljs.highlightAll()
const app = createApp(App)

// 注册所有图标
for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
    app.component(key, component)
}

// 配置 Element Plus
app.use(ElementPlus, {
  size: 'default',
  zIndex: 3000
})

app.use(router)
app.mount('#app')
