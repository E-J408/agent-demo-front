<template>
  <div class="register-container">
    <el-card class="register-card">
      <template #header>
        <div class="card-header">
          <h2>注册</h2>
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
        
        <el-form-item label="确认密码" prop="confirmPassword">
          <el-input
            v-model="form.confirmPassword"
            type="password"
            placeholder="请再次输入密码"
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
            注册
          </el-button>
        </el-form-item>
        
        <div class="form-footer">
          <span>已有账号？</span>
          <el-button type="text" @click="$router.push('/login')">
            立即登录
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
import axios from 'axios'
import { API } from '../api'

const router = useRouter()
const formRef = ref(null)
const loading = ref(false)
const auth = inject('auth')

const form = reactive({
  username: '',
  password: '',
  confirmPassword: ''
})

const validatePass = (rule, value, callback) => {
  if (value === '') {
    callback(new Error('请再次输入密码'))
  } else if (value !== form.password) {
    callback(new Error('两次输入密码不一致'))
  } else {
    callback()
  }
}

const rules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { min: 3, max: 20, message: '长度在 3 到 20 个字符', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, max: 20, message: '长度在 6 到 20 个字符', trigger: 'blur' }
  ],
  confirmPassword: [
    { required: true, message: '请再次输入密码', trigger: 'blur' },
    { validator: validatePass, trigger: 'blur' }
  ]
}

const handleSubmit = async () => {
  if (!formRef.value) return
  
  try {
    await formRef.value.validate()
    loading.value = true
    
    // 注册
    const response = await axios.post(API.REGISTER, {
      username: form.username,
      password: form.password
    })
    if(response.data.code === 200){
      // 注册成功后跳转到登录页面
      ElMessage.success('注册成功')
      router.push('/login')
    }
    else{
      ElMessage.error(response.message || '注册失败，用户名已存在')
    }
  } catch (error) {
    alert(error)
    if (error.response) {
      ElMessage.error(error.response.data.message || '注册失败，用户名可能已存在')
    } else {
      ElMessage.error('注册失败，请稍后重试')
    }
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.register-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: calc(100vh - 120px);
  background-color: #181818;
}

.register-card {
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