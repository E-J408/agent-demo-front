<script setup>
import { ref, computed, onMounted, provide, reactive,watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ArrowDown } from '@element-plus/icons-vue'

const router = useRouter()
const route = useRoute()
const isLoggedIn = ref(false)
const username = ref('用户')
const activeIndex = ref(route.path)
const isDark = ref(true)

// 监听路由变化
watch(
  () => route.path,
  (newPath) => {
    activeIndex.value = newPath
  },
  { immediate: true }
)

// 创建 auth store
const authStore = reactive({
  isLoggedIn,
  username,
  login: (token, name) => {
    // console.log('Login called with:', { token, name })
    localStorage.setItem('token', token)
    localStorage.setItem('username', name)
    isLoggedIn.value = true
    username.value = name
    // console.log('After login:', { isLoggedIn: isLoggedIn.value, username: username.value })
  },
  logout: () => {
    // console.log('Logout called')
    localStorage.removeItem('token')
    localStorage.removeItem('username')
    isLoggedIn.value = false
    username.value = '用户'
    // console.log('After logout:', { isLoggedIn: isLoggedIn.value, username: username.value })
    router.push('/login')
  }
})

// 提供 auth store 给所有子组件
provide('auth', authStore)

onMounted(() => {
  // 初始化登录状态
  isLoggedIn.value = !!localStorage.getItem('token')
  username.value = localStorage.getItem('username') || '用户'
  
  // 设置暗黑模式
  document.documentElement.classList.add('dark')
})

const handleLogout = () => {
  authStore.logout()
}
</script>

<template>
  <el-container class="layout-container" :class="{ 'dark': isDark }">
    <el-header height="60px">
      <div class="header-content">
        <div class="logo">
          <img src="./assets/logo.jpg" alt="Logo" height="40" style="">
          <span style="font-size: 20px; font-weight: bold; padding-right: 20px;">AI助手demo</span>
        </div>
        <el-menu
          mode="horizontal"
          :router="true"
          :default-active="activeIndex"
          :background-color="isDark ? '#222222' : '#ffffff'"
          :text-color="isDark ? '#cccccc' : '#333333'"
          class="main-menu"
        >
          <el-menu-item index="/">首页</el-menu-item>
          <el-menu-item index="/chatbot">聊天</el-menu-item>
          <el-menu-item index="/chatpdf">ChatPDF</el-menu-item>
        </el-menu>
        <div class="user-info" v-if="isLoggedIn">
          <el-dropdown>
            <span class="user-dropdown">
              {{ username }}
              <el-icon><arrow-down /></el-icon>
            </span>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item @click="handleLogout">退出登录</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
        <div class="auth-buttons" v-else>
          <el-button color="#626aef" :dark="isDark" @click="$router.push('/login')" plain>登录</el-button>
          <el-button color="#626aef" :dark="isDark" @click="$router.push('/register')" plain>注册</el-button>
        </div>
      </div>
    </el-header>
    
    <el-main>
      <router-view></router-view>
    </el-main>
    
    <el-footer height="60px">
      <div class="footer-content">
        <p style="color: var(--el-text-color-regular);"><a href="https://beian.miit.gov.cn/" target="_blank">闽ICP备2025101713号</a>© 2025 本项目仅作者EJ个人学习展示使用，不用于商业用途</p>
        
    </div>
    </el-footer>
  </el-container>
</template>

<style>
:root {
  --el-bg-color: #ffffff;
  --el-bg-color-overlay: #ffffff;
  --el-text-color-primary: #303133;
  --el-text-color-regular: #606266;
  --el-border-color: #dcdfe6;
}

.dark {
  --el-bg-color: #181818;
  --el-bg-color-overlay: #222222;
  --el-text-color-primary: #ffffff;
  --el-text-color-regular: #cccccc;
  --el-border-color: #333333;
}

.layout-container {
  min-height: 100vh;
}

.header-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 100%;
  padding: 0 20px;
}

.logo {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 1.2em;
  font-weight: bold;
}

.main-menu {
  flex: 1;
  margin: 0 10px;
  border-bottom: none;
  
}

.user-info {
  margin-left: 20px;
}

.user-dropdown {
  display: flex;
  align-items: center;
  gap: 5px;
  cursor: pointer;
}

.auth-buttons {
  display: flex;
  gap: 10px;
}

.footer-content {
  text-align: center;
  color: var(--el-text-color-regular);
  padding: 10px 0;
}

:deep(.el-header) {
  background-color: var(--el-bg-color-overlay);
  border-bottom: 1px solid var(--el-border-color);
  padding: 0;
  color: var(--el-text-color-primary);
}

:deep(.el-main) {
  background-color: var(--el-bg-color);
  padding: 20px;
  color: var(--el-text-color-primary);
}

:deep(.el-footer) {
  background-color: var(--el-bg-color-overlay);
  border-top: 1px solid var(--el-border-color);
  color: var(--el-text-color-primary);
}

:deep(.el-menu) {
  background-color: var(--el-bg-color-overlay);
  border-right: none;
}

:deep(.el-menu-item) {
  color: var(--el-text-color-primary);
}

:deep(.el-menu-item.is-active) {
  color: #1976d2;
}

:deep(.el-menu-item:hover) {
  background-color: var(--el-bg-color);
}

:deep(.el-dropdown-menu) {
  background-color: var(--el-bg-color-overlay);
  border: 1px solid var(--el-border-color);
}

:deep(.el-dropdown-menu__item) {
  color: var(--el-text-color-primary);
}

:deep(.el-dropdown-menu__item:hover) {
  background-color: var(--el-bg-color);
}

:deep(.el-button) {
  --el-button-bg-color: var(--el-bg-color-overlay);
  --el-button-border-color: var(--el-border-color);
  --el-button-hover-bg-color: var(--el-bg-color);
  --el-button-hover-border-color: var(--el-border-color);
  --el-button-active-bg-color: var(--el-bg-color);
  --el-button-active-border-color: var(--el-border-color);
}

:deep(.el-button--primary) {
  --el-button-bg-color: #1976d2;
  --el-button-border-color: #1976d2;
  --el-button-hover-bg-color: #1565c0;
  --el-button-hover-border-color: #1565c0;
  --el-button-active-bg-color: #1565c0;
  --el-button-active-border-color: #1565c0;
}
</style>
