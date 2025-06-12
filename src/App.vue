<script setup>
import { ref, computed, onMounted, provide, reactive,watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ArrowDown } from '@element-plus/icons-vue'

const router = useRouter()
const route = useRoute()
const isLoggedIn = ref(false)
const username = ref('用户')
const activeIndex = ref(route.path)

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
})

const handleLogout = () => {
  authStore.logout()
}
</script>

<template>
  <el-container class="layout-container">
    <el-header height="60px">
      <div class="header-content">
        <div class="logo">
          <img src="./assets/logo.jpg" alt="Logo" height="40">
          <span>AI Agent Demo</span>
        </div>
        <el-menu
          mode="horizontal"
          :router="true"
          :default-active="activeIndex"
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
          <el-button type="primary" @click="$router.push('/login')">登录</el-button>
          <el-button @click="$router.push('/register')">注册</el-button>
        </div>
      </div>
    </el-header>
    
    <el-main>
      <router-view></router-view>
    </el-main>
    
    <el-footer height="60px">
      <div class="footer-content">
        <p><a href="https://beian.miit.gov.cn/" target="_blank">闽ICP备2025101713号</a>© 2025 本项目仅作者EJ个人学习展示使用，不用于商业用途</p>
        
    </div>
    </el-footer>
  </el-container>
</template>

<style scoped>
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
  color: #666;
  padding: 10px 0;
  }

:deep(.el-header) {
  background-color: #fff;
  border-bottom: 1px solid #dcdfe6;
  padding: 0;
  }

:deep(.el-main) {
  background-color: #f5f7fa;
  padding: 20px;
}

:deep(.el-footer) {
  background-color: #fff;
  border-top: 1px solid #dcdfe6;
}
</style>
