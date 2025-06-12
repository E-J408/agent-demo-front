<template>
  <div class="login-container">
    <el-card class="login-card">
      <template #header>
        <div class="card-header">
          <h2>登录</h2>
        </div>
      </template>
      
      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-position="top"
        @submit.prevent="handleSubmit"
      >
        <el-form-item label="用户名" prop="username">
          <el-input
            v-model="form.username"
            placeholder="请输入用户名"
            :prefix-icon="User"
          />
        </el-form-item>
        
        <el-form-item label="密码" prop="password">
          <el-input
            v-model="form.password"
            type="password"
            placeholder="请输入密码"
            :prefix-icon="Lock"
            show-password
          />
        </el-form-item>
        
        <el-form-item>
          <el-button
            type="primary"
            native-type="submit"
            :loading="loading"
            class="submit-button"
          >
            登录
          </el-button>
        </el-form-item>
        
        <div class="form-footer">
          <span>还没有账号？</span>
          <el-button type="text" @click="$router.push('/register')">
            立即注册
          </el-button>
        </div>
      </el-form>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive, inject } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { User, Lock } from '@element-plus/icons-vue'
import { API } from '../api'
import axios from 'axios'

const router = useRouter()
// const formRef = ref(null)
const loading = ref(false)
const auth = inject('auth')

const form = reactive({
  username: '',
  password: ''
})

const rules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { min: 3, max: 20, message: '长度在 3 到 20 个字符', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, max: 20, message: '长度在 6 到 20 个字符', trigger: 'blur' }
  ]
}

const handleSubmit = async () => {
  // if (!formRef.value) {
  //   alert('表单引用不存在')
  //   return
  // }
  
  try {
    
    loading.value = true
    const response = await axios.post(API.LOGIN, 
    {
      username: form.username,
      password: form.password
    })
    // console.log(response)
    auth.login(response.data.data, form.username)
    ElMessage.success('登录成功')
    router.push('/')
  } catch (error) {
    if (error.response) {
      ElMessage.error(error.response.data.message || '用户名或密码错误')
    } else if (error.message) {
      ElMessage.error(error.message)
    } else {
      ElMessage.error('登录失败，请稍后重试')
    }
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.login-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: calc(100vh - 120px);
  background-color: #181818;
}

.login-card {
  width: 100%;
  max-width: 400px;
  background-color: #222222;
  border: 1px solid #333333;
}

.card-header {
  text-align: center;
}

.card-header h2 {
  margin: 0;
  color: #ffffff;
}

.submit-button {
  width: 100%;
}

.form-footer {
  text-align: center;
  margin-top: 20px;
  color: #cccccc;
}

:deep(.el-input__wrapper) {
  background-color: #333333;
  box-shadow: 0 0 0 1px #444444;
}

:deep(.el-input__inner) {
  color: #ffffff;
}

:deep(.el-input__prefix) {
  color: #666666;
}

:deep(.el-form-item__label) {
  color: #cccccc;
}

:deep(.el-card__header) {
  border-bottom: 1px solid #333333;
  background-color: #222222;
}

:deep(.el-card__body) {
  background-color: #222222;
}
</style> 