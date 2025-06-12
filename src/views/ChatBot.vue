<template>
  <div class="chatbot-container">
    <el-container >
      <!-- 历史记录侧边栏 -->
      <el-aside width="280px" class="history-panel" >
        <div class="history-header">
          <h3>历史对话</h3>
          <el-button type="primary" size="small" @click="createNewChat">
            <el-icon><Plus /></el-icon>新建对话
          </el-button>
        </div>
        
        
          <div class="history-list">
            <el-scrollbar height = "70vh" >
            <div
              v-for="(item, idx) in history"
              :key="idx"
              class="history-item"
              :class="{ active: idx === selectedIdx }"
              @click="selectHistory(idx)"
            >
              <el-icon><ChatDotRound /></el-icon>
              <span class="history-title">{{ item.title }}</span>
              <el-button
                v-if="history.length > 1"
                type="danger"
                size="small"
                circle
                class="delete-btn"
                @click.stop="deleteHistory(idx)"
              >
                <el-icon><Delete /></el-icon>
              </el-button>
            </div>
            </el-scrollbar>
          </div>
        
      </el-aside>

      <!-- 聊天主区域 -->
      <el-main class="chat-panel">
        <div class="chat-header">
          <span class="current-title">{{ currentChat.title }}</span>
        </div>

        <el-scrollbar
          ref="chatScrollbar"
          height="50vh"
          class="chat-window"
          always
        >
          <div class="message-list">
            <div
              v-for="(msg, idx) in currentChat.messages"
              :key="idx"
              class="message-item"
              :class="msg.role"
            >
              <div class="avatar-wrapper">
                <el-avatar
                  :size="40"
                  :icon="msg.role === 'user' ? User : Service"
                  :class="msg.role"
                />
              </div>
              <div class="message-content">
                <div class="message-role">{{ msg.role === 'user' ? '我' : 'AI' }}</div>
                <div class="message-text markdown-body">
                  <span v-html="formatMessage(msg.content)"></span>
                </div>
              </div>
            </div>
          </div>
        </el-scrollbar>

        <div class="chat-input">
          <el-input
            v-model="input"
            type="textarea"
            :rows="3"
            placeholder="请输入消息..."
            resize="none"
            @keyup.enter="sendMessage"
          />
          <div class="input-actions">
            <span class="tip">按 Enter 发送</span>
            <el-button
              type="primary"
              :loading="loading"
              :disabled="!input.trim()"
              @click="sendMessage"
            >
              发送
            </el-button>
          </div>
        </div>
      </el-main>
    </el-container>
  </div>
</template>

<script setup>
import { ref, computed, nextTick, watch, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  ChatDotRound,
  Plus,
  Delete,
  User,
  Service
} from '@element-plus/icons-vue'
import axios from 'axios'
import { API } from '../api'
import { v4 as uuidv4 } from 'uuid'
import MarkdownIt from 'markdown-it'
import hljs from 'highlight.js'


const router = useRouter()
const input = ref('')
const loading = ref(false)
const chatScrollbar = ref(null)
const history = ref([
  {
    title: '新对话',
    messages: []
  }
])
const selectedIdx = ref(0)

const currentChat = computed(() => history.value[selectedIdx.value])
const md = new MarkdownIt({
  html: true,
  linkify: true,
  typographer: true,
  breaks: false,
  highlight: function (str, lang) {
    if (lang && hljs.getLanguage(lang)) {
      try {
        return hljs.highlight(str, { language: lang }).value
      } catch (__) {}
    }
    return ''
  }
})
// 初始时生成一个随机对话 ID，填入到当前对话中
onMounted(async () => {
  const token = localStorage.getItem('token')
  if (!token) {
    ElMessage.error('请先登录')
    router.push('/login')
    return
  }

  try {
    // 1. 无论是否有历史对话，始终创建一个新对话
    const newChatId = uuidv4()
    const newChat = {
      id: newChatId,
      title: '新对话',
      messages: []
    }

    // 2. 获取历史对话（仅用于展示在侧边栏）
    const response = await axios.get(API.GET_CHAT_HISTORY, {
      headers: { Authorization: `Bearer ${token}` }
    })

    // 3. 合并新对话和历史对话
    history.value = [newChat, ...(Array.isArray(response.data) 
      ? response.data.map(item => ({
          id: item.chatId,
          title: item.title,
          messages: []
        }))
      : [])]

    // 4. 默认选中新创建的对话
    selectedIdx.value = 0

  } catch (error) {
    console.error('初始化失败:', error)
    // 降级处理：仅创建本地新对话
    history.value = [{
      id: uuidv4(),
      title: '新对话',
      messages: []
    }]
    selectedIdx.value = 0
    ElMessage.warning('系统初始化失败，已创建新对话')
  }
})

// 创建新对话
const createNewChat = () => {
  const newChatId = uuidv4()
  history.value.unshift({
    id: newChatId,
    title: `新对话`,
    messages: []
  })
  selectedIdx.value = 0
}

// 选择历史对话
const selectHistory = async (idx) => {
  selectedIdx.value = idx
  const chatId = history.value[idx].id
  const token = localStorage.getItem('token')

  try {
    // 获取该对话的历史消息
    const response = await axios.get(API.GET_CHAT_HISTORY_BY_ID, {
      params: { chatId },
      headers: { Authorization: `Bearer ${token}` }
    })

    // 更新消息列表
    history.value[idx].messages = response.data.map(msg => ({
      role: msg.role === 'user' ? 'user' : 'ai', // 根据后端字段调整
      content: msg.content
    }))
  } catch (error) {
    console.error('加载历史消息失败:', error)
    ElMessage.error('加载消息失败')
  }
}

// 删除历史对话
const deleteHistory = async (idx) => {
  try {
    await ElMessageBox.confirm('确定删除此对话吗？', '提示', { type: 'warning' })
    
    const token = localStorage.getItem('token')
    const chatId = history.value[idx].id

    // 调用后端删除接口
    await axios.delete(API.DELETE_CHAT_HISTORY, {
      params: { chatId },
      headers: { Authorization: `Bearer ${token}` }
    })

    // 更新前端列表
    history.value.splice(idx, 1)
    if (selectedIdx.value >= history.value.length) {
      selectedIdx.value = Math.max(0, history.value.length - 1)
    }
    // 删除后重新加载历史对话
    selectHistory(selectedIdx.value)
  } catch (error) {
    if (error !== 'cancel') {
      console.error('删除失败:', error)
      ElMessage.error('删除对话失败')
    }
  }
}

// 发送消息
const sendMessage = async () => {
  if (!input.value.trim() || loading.value) return
  
  const userMessage = {
    role: 'user',
    content: input.value.trim(),
  }
  
  // 更新对话标题（如果是第一条消息）
  if (currentChat.value.messages.length === 0) {
    currentChat.value.title = userMessage.content.slice(0, 20)
  }
  
  currentChat.value.messages.push(userMessage)
  const userInput = input.value
  input.value = ''
  loading.value = true
  
  try {
    const token = localStorage.getItem('token')
    if (!token) {
      ElMessage.error('请先登录')
      router.push('/login')
      return
    }

    // 创建 AI 消息对象
    const aiMessage = reactive({ role: 'ai', content: '' })
    currentChat.value.messages.push(aiMessage)
    // 区分是否为新建对话
    const isNewChat = currentChat.value.messages.length === 2;
    const apiUrl = isNewChat ? API.CHAT_BOT_NEW : API.CHAT_BOT;

    // 使用fetch API处理流式响应
    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        message: userInput,
        chatId: currentChat.value.id,
        title: currentChat.value.title
      })
    })

    if (!response.ok) {
      throw new Error('Network response was not ok')
    }
    // console.log(response)
    const reader = response.body.getReader()
    const decoder = new TextDecoder()
    let accumulatedContent = ''
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      
      accumulatedContent += decoder.decode(value)
      // console.log(text)
      await nextTick(() => {
        aiMessage.content = accumulatedContent
        scrollToBottom()
      })
    }
  } catch (error) {
    console.error('Chat error:', error)
    ElMessage.error('发送消息失败，请重试')
    currentChat.value.messages.push({
      role: 'ai',
      content: '抱歉，我遇到了一些问题，请稍后重试。'
    })
  } finally {
    loading.value = false
    await nextTick()
    scrollToBottom()
  }
}

// 格式化消息内容（支持换行）
const formatMessage = (content) => {
  if (!content) return ''
   
  return md.render(content)
}

// 滚动到底部
const scrollToBottom = () => {
  nextTick(() => {
    if (chatScrollbar.value) {
      const scrollbar = chatScrollbar.value
      const wrap = scrollbar.$el.querySelector('.el-scrollbar__wrap')
      if (wrap) {
        scrollbar.setScrollTop(wrap.scrollHeight)
      }
    }
  })
}

// 监听消息列表变化，自动滚动到底部
watch(() => currentChat.value.messages.length, () => {
  scrollToBottom()
}, { immediate: true })

// 监听当前对话的消息内容变化
watch(() => currentChat.value.messages, () => {
  scrollToBottom()
}, { deep: true, immediate: true })

// 监听窗口大小变化
window.addEventListener('resize', scrollToBottom)

const formatTime = (date) => {
  return new Date(date).toLocaleTimeString()
}
</script>

<style scoped>

.chatbot-container {
  height: 80vh;
  background-color: #181818;
  border-radius: 8px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.3);
}

.history-panel {
  border-right: 1px solid #333333;
  background-color: #222222;
  border-radius: 8px;
}

.history-header {
  padding: 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 1px solid #333333;
}

.history-header h3 {
  margin: 0;
  color: #ffffff;
}

.history-list {
  padding: 10px;
}

.history-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px;
  margin-bottom: 8px;
  border-radius: 6px;
  cursor: pointer;
  transition: background-color 0.3s;
  position: relative;
  background-color: #333333;
  color: #ffffff;
}

.history-item:hover {
  background-color: #444444;
}

.history-item.active {
  background-color: #1976d2;
}

.history-title {
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: #ffffff;
}

.delete-btn {
  opacity: 0;
  transition: opacity 0.3s;
}

.history-item:hover .delete-btn {
  opacity: 1;
}

.chat-panel {
  display: flex;
  flex-direction: column;
  padding: 0;
  background-color: #222222;
}

.chat-header {
  padding: 20px;
  border-bottom: 1px solid #333333;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #222222;
}

.current-title {
  font-size: 1.1em;
  font-weight: 500;
  color: #ffffff;
}

.chat-window {
  flex: 1;
  padding: 20px;
  background-color: #222222;
}

.message-list {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.message-item {
  display: flex;
  gap: 12px;
  max-width: 80%;
}

.message-item.user {
  margin-left: auto;
  flex-direction: row-reverse;
}

.avatar-wrapper {
  flex-shrink: 0;
}

.message-content {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}

.message-item.user .message-content {
  align-items: flex-end;
}

.message-role {
  font-size: 0.9em;
  color: #999999;
}

.message-text {
  padding: 12px 16px;
  border-radius: 8px;
  background-color: #333333;
  line-height: 1.6;
  color: #ffffff;
  word-break: break-word;
}

.message-item.user .message-text {
  background-color: #1976d2;
  color: white;
}

.message-item.ai .message-text {
  background-color: #333333;
  color: white;
}

.chat-input {
  padding: 20px;
  border-top: 1px solid #333333;
  background-color: #222222;
}

.input-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 10px;
}

.tip {
  color: #999999;
  font-size: 0.9em;
}

:deep(.el-avatar.user) {
  background-color: #1976d2;
}

:deep(.el-avatar.ai) {
  background-color: #666666;
}

:deep(.el-input__wrapper) {
  background-color: #333333;
  box-shadow: 0 0 0 1px #444444;
}

:deep(.el-input__inner) {
  color: #ffffff;
}

:deep(.el-textarea__inner) {
  background-color: #333333;
  border-color: #444444;
  color: #ffffff;
}

:deep(.el-textarea__inner:focus) {
  border-color: #1976d2;
  box-shadow: 0 0 0 1px #1976d2;
}

:deep(.el-button--primary) {
  background-color: #1976d2;
  border-color: #1976d2;
}

:deep(.el-button--primary:hover) {
  background-color: #1565c0;
  border-color: #1565c0;
}

:deep(.el-scrollbar__wrap) {
  background-color: #222222;
}

:deep(.el-scrollbar__bar) {
  background-color: #444444;
}
</style> 