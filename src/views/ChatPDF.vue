<template>
  <div class="chat-pdf" :class="{ 'dark': isDark }">
    <div class="chat-container">
      <!-- 左侧边栏 -->
      <div class="sidebar">
        <div class="sidebar-header">
            <Document class="logo" color="#9333ea"/>
            <h1 class="title">ChatPDF</h1>
        </div>

        <div class="history-list">
          <div class="history-header">
            <span>历史记录</span>
            <button class="new-chat-btn" @click="startNewChat">
              <Plus class="icon" />
              新聊天
            </button>
          </div>
          <div 
            v-for="pdf in pdfList" 
            :key="pdf.chatId"
            class="history-item"
            :class="{ 'active': currentPdf && currentPdf.chatId === pdf.chatId }"
            @click="selectPdf(pdf)"
          >
            <Document class="icon" />
            <span class="title">{{ pdf.filename }}</span>
            <div class="pdf-actions">
              <button class="action-btn download" @click.stop="downloadPdf(pdf)">
                <Download class="icon" />
              </button>
              <button class="action-btn delete" @click.stop="deletePdf(pdf)">
                <Delete class="icon" />
              </button>
            </div>
          </div>
        </div>
      </div>
      
      <!-- 主要内容区域 -->
      <div class="chat-main">
        <!-- 未上传文件时显示上传界面 -->
        <div v-if="!currentPdf" class="upload-welcome">
          <h1 class="main-title">
            与任何 <span class="highlight">PDF</span> 对话
          </h1>
          <div 
            class="drop-zone"
            @dragover.prevent="handleDragOver"
            @dragleave.prevent="handleDragLeave"
            @drop.prevent="handleDrop"
            :class="{ 
              'dragging': isDragging,
              'uploading': isUploading 
            }"
          >
            <div class="upload-content">
              <div v-if="isUploading" class="upload-status">
                <div class="spinner"></div>
                <div class="upload-progress">
                  <p class="status-text">正在上传文件...</p>
                  <p class="filename">{{ uploadingFileName }}</p>
                </div>
              </div>
              <template v-else>
                <Upload class="upload-icon" />
                <p class="upload-text">点击上传，或将PDF拖拽到此处</p>
                <input 
                  type="file"
                  accept=".pdf"
                  @change="handleFileUpload"
                  :disabled="isUploading"
                  class="file-input"
                >
                <button 
                  class="upload-button"
                  :class="{ 'uploading': isUploading }"
                  @click="triggerFileInput"
                >
                  <ArrowUp class="icon" />
                  上传PDF
                </button>
              </template>
            </div>
          </div>
        </div>

        <!-- 已上传文件时显示分栏界面 -->
        <div v-else class="split-view">
          <!-- PDF 预览组件 -->
          <PDFViewer 
            :file="pdfFile"
            :fileName="currentPdf.filename"
          />

          <!-- 聊天区域 -->
          <div class="chat-view">
            <div class="messages" ref="messagesRef">
              <ChatMessage
                v-for="(message, index) in chatHistory"
                :key="index"
                :message="message"
                :is-stream="isStreaming && index === chatHistory.length - 1"
              />
            </div>
            
            <div class="input-area">
              <textarea
                v-model="inputMsg"
                @keydown.enter.prevent="sendMsg"
                placeholder="请输入您的问题..."
                rows="1"
                ref="inputRef"
              ></textarea>
              <button 
                class="send-button" 
                @click="sendMsg"
                :disabled="isStreaming || !inputMsg.trim()"
              >
                <ArrowRightBold class="icon" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, nextTick, watch, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { v4 as uuidv4 } from 'uuid'
import { 
  Document,
  Delete,
  Download,
  Plus,
  Upload,
  ArrowUp,
  ArrowRightBold
} from '@element-plus/icons-vue'
import ChatMessage from '../components/ChatMessage.vue'
import PDFViewer from '../components/PDFViewer.vue'
import { API } from '../api'

const router = useRouter()
const isDark = ref(true)
const messagesRef = ref(null)
const inputRef = ref(null)
const inputMsg = ref('')
const isStreaming = ref(false)
const isUploading = ref(false)
const isDragging = ref(false)
const uploadingFileName = ref('')
const pdfList = ref([])
const chatHistory = ref([])
const currentPdf = ref(null)
const pdfFile = ref(null)

// 检查登录状态
const checkLogin = () => {
  const token = localStorage.getItem('token')
  if (!token) {
    router.push('/login')
    return false
  }
  return true
}

// 获取所有PDF历史
const fetchPdfHistory = async () => {
  if (!checkLogin()) return
  
  try {
    const token = localStorage.getItem('token')
    const res = await fetch(API.GET_PDF_HISTORY, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    })
    const data = await res.json()
    if (data.code === 200) {
      pdfList.value = data.data
    }
  } catch (error) {
    console.error('获取PDF历史失败:', error)
    ElMessage.error('获取PDF历史失败')
  }
}

// 上传PDF
const handleUpload = async (file) => {
  if (!checkLogin()) return
  
  const chatId = uuidv4()
  const formData = new FormData()
  formData.append('chatId', chatId)
  formData.append('file', file)
  
  try {
    const token = localStorage.getItem('token')
    const res = await fetch(API.SAVE_PDF, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`
      },
      body: formData
    })
    const data = await res.json()
    
    if (data.code === 200) {
      await fetchPdfHistory()
      const newPdf = pdfList.value.find(pdf => pdf.chatId === chatId)
      if (newPdf) {
        await selectPdf(newPdf)
      }
      ElMessage.success('上传成功')
    } else {
      ElMessage.error('上传失败')
    }
  } catch (error) {
    console.error('上传失败:', error)
    ElMessage.error('上传失败')
  }
}

// 选择PDF
const selectPdf = async (pdf) => {
  if (!checkLogin()) return
  
  currentPdf.value = pdf
  chatHistory.value = []
  
  try {
    const token = localStorage.getItem('token')
    
    // 获取PDF文件
    const pdfResponse = await fetch(API.GET_PDF + `?chatId=${pdf.chatId}&filename=${pdf.filename}`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    })
    
    if (!pdfResponse.ok) throw new Error('获取PDF失败')
    
    const blob = await pdfResponse.blob()
    pdfFile.value = new File([blob], pdf.filename, { type: 'application/pdf' })

    // 获取聊天历史
    const historyResponse = await fetch(API.GET_PDF_HISTORY_BY_ID + `?chatId=${pdf.chatId}`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    })

    if (!historyResponse.ok) throw new Error('获取聊天历史失败')

    const historyData = await historyResponse.json()
    if (historyData.code === 200 && historyData.data) {
      // 直接使用后端返回的数据结构,确保与chatHistory保持一致
      chatHistory.value = historyData.data
    }
  } catch (error) {
    console.error('加载失败:', error)
    ElMessage.error('加载失败')
  }
}

// 删除PDF
const deletePdf = async (pdf) => {
  if (!checkLogin()) return
  
  try {
    await ElMessageBox.confirm('确定删除此PDF吗？', '提示', { type: 'warning' })
    const token = localStorage.getItem('token')
    const res = await fetch(API.DELETE_PDF_HISTORY + `?chatId=${pdf.chatId}&filename=${pdf.filename}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    })
    const data = await res.json()
    
    if (data.code === 200) {
      await fetchPdfHistory()
      if (currentPdf.value && currentPdf.value.chatId === pdf.chatId) {
        currentPdf.value = null
        chatHistory.value = []
        pdfFile.value = null
      }
      ElMessage.success('删除成功')
    }
  } catch (error) {
    if (error !== 'cancel') {
      console.error('删除失败:', error)
      ElMessage.error('删除PDF失败')
    }
  }
}

// 下载PDF
const downloadPdf = async (pdf) => {
  if (!checkLogin()) return
  
  try {
    const token = localStorage.getItem('token')
    const response = await fetch(API.GET_PDF + `?chatId=${pdf.chatId}&filename=${pdf.filename}`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    })
    
    if (!response.ok) throw new Error('下载失败')
    
    const blob = await response.blob()
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.setAttribute('download', pdf.filename)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  } catch (error) {
    console.error('下载失败:', error)
    ElMessage.error('下载PDF失败')
  }
}

// 发送消息
const sendMsg = async () => {
  if (!inputMsg.value.trim() || isStreaming.value || !currentPdf.value || !checkLogin()) return
  
  const userMessage = { role: 'user', content: inputMsg.value.trim() }
  chatHistory.value.push(userMessage)
  const userInput = inputMsg.value
  inputMsg.value = ''
  
  try {
    isStreaming.value = true
    const token = localStorage.getItem('token')
    const response = await fetch(API.CHAT_PDF, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        chatId: currentPdf.value.chatId,
        filename: currentPdf.value.filename,
        message: userInput
      })
    })
    
    const reader = response.body.getReader()
    const decoder = new TextDecoder()
    let result = ''
    
    // 添加一个空的助手消息作为流式响应的容器
    const assistantMessageIndex = chatHistory.value.length
    chatHistory.value.push({
      role: 'assistant',
      content: '',
      isMarkdown: true
    })
    
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      const text = decoder.decode(value)
      result += text
      
      // 使用索引直接替换整个消息对象，强制触发响应式更新
      chatHistory.value[assistantMessageIndex] = {
        role: 'assistant',
        content: result,
        isMarkdown: true
      }
      
      await nextTick()
      scrollToBottom()
    }
    console.log(result)
  } catch (error) {
    console.error('发送消息失败:', error)
    ElMessage.error('发送消息失败，请重试')
    chatHistory.value.push({ 
      role: 'assistant', 
      content: '抱歉，我遇到了一些问题，请稍后重试。',
      isMarkdown: true
    })
  } finally {
    isStreaming.value = false
    await nextTick()
    scrollToBottom()
  }
}

// 滚动到底部
const scrollToBottom = () => {
  nextTick(() => {
    if (messagesRef.value) {
      messagesRef.value.scrollTop = messagesRef.value.scrollHeight
    }
  })
}

// 处理文件拖放
const handleDrop = async (event) => {
  event.preventDefault()
  isDragging.value = false
  
  const files = event.dataTransfer.files
  if (files.length === 0) return
  
  const file = files[0]
  if (file.type !== 'application/pdf') {
    ElMessage.error('请上传PDF文件')
    return
  }
  
  isUploading.value = true
  uploadingFileName.value = file.name
  await handleUpload(file)
  isUploading.value = false
  uploadingFileName.value = ''
}

// 处理拖拽悬停
const handleDragOver = (event) => {
  event.preventDefault()
  isDragging.value = true
}

// 处理拖拽离开
const handleDragLeave = (event) => {
  event.preventDefault()
  isDragging.value = false
}

// 触发文件选择
const triggerFileInput = () => {
  const fileInput = document.querySelector('.file-input')
  fileInput.click()
}

// 处理文件上传
const handleFileUpload = async (event) => {
  const files = event.target.files
  if (files.length === 0) return
  
  const file = files[0]
  if (file.type !== 'application/pdf') {
    ElMessage.error('请上传PDF文件')
    return
  }
  
  isUploading.value = true
  uploadingFileName.value = file.name
  await handleUpload(file)
  isUploading.value = false
  uploadingFileName.value = ''
  event.target.value = ''
}

// 开始新聊天
const startNewChat = () => {
  currentPdf.value = null
  chatHistory.value = []
  pdfFile.value = null
}

// Logo点击处理
const handleLogoClick = (event) => {
  event.preventDefault()
  router.push('/')
}

// 组件挂载时检查登录并获取历史
onMounted(() => {
  if (checkLogin()) {
    fetchPdfHistory()
  }
})

// 监听消息列表变化，自动滚动到底部
watch(() => chatHistory.value.length, () => {
  scrollToBottom()
}, { immediate: true })
</script>

<style scoped lang="scss">
// 复用 ChatPDF2.vue 的样式
.chat-pdf {
  position: fixed;
  top: 64px;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  background: var(--bg-color);
  overflow: hidden;

  .chat-container {
    flex: 1;
    display: flex;
    max-width: 1800px;
    width: 100%;
    margin: 0 auto;
    padding: 1.5rem 2rem;
    gap: 1.5rem;
    height: 85vh;
    overflow: hidden;
  }

  .sidebar {
    width: 300px;
    background: rgba(255, 255, 255, 0.95);
    backdrop-filter: blur(10px);
    border-radius: 1rem;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    
    .sidebar-header {
      padding: 1.5rem;
      display: flex;
      align-items: center;
      gap: 0.75rem;
      border-bottom: 1px solid rgba(0, 0, 0, 0.05);


      .logo {
        width: 2rem;
        height: 2rem;
        color: #9333ea;
      }

      .title {
        font-size: 1.5rem;
        font-weight: bold;
        background: linear-gradient(120deg, #9333ea 0%, #c026d3 100%);
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
      }
    }
    
    .history-list {
      flex: 1;
      overflow-y: auto;
      padding: 1rem 0;
      
      .history-header {
        padding: 0.5rem 1.5rem;
        display: flex;
        align-items: center;
        justify-content: space-between;
        
        span {
          font-size: 0.875rem;
          font-weight: 500;
          color: #666;
          text-transform: uppercase;
        }

        .new-chat-btn {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.5rem 0.75rem;
          border: none;
          border-radius: 0.5rem;
          background: #9333ea;
          color: white;
          font-size: 0.875rem;
          cursor: pointer;
          transition: all 0.2s;

          &:hover {
            background: #7e22ce;
          }

          .icon {
            width: 1rem;
            height: 1rem;
          }
        }
      }
      
      .history-item {
        display: flex;
        align-items: center;
        gap: 0.75rem;
        padding: 0.75rem 1.5rem;
        cursor: pointer;
        transition: background-color 0.2s;
        position: relative;
        
        &:hover {
          background: rgba(0, 0, 0, 0.05);
          
          .pdf-actions {
            opacity: 1;
          }
        }
        
        &.active {
          background: rgba(147, 51, 234, 0.1);
          
          .icon {
            color: #9333ea;
          }
          
          .title {
            color: #9333ea;
          }
        }
        
        .icon {
          width: 1.25rem;
          height: 1.25rem;
          color: #666;
        }
        
        .title {
          flex: 1;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
          color: #333;
        }

        .pdf-actions {
          display: flex;
          gap: 0.5rem;
          opacity: 0;
          transition: opacity 0.2s;

          .action-btn {
            width: 1.75rem;
            height: 1.75rem;
            border: none;
            border-radius: 0.375rem;
            display: flex;
            align-items: center;
            justify-content: center;
            cursor: pointer;
            transition: all 0.2s;

            &.download {
              background: rgba(34, 197, 94, 0.1);
              color: #22c55e;

              &:hover {
                background: rgba(34, 197, 94, 0.2);
              }
            }

            &.delete {
              background: rgba(239, 68, 68, 0.1);
              color: #ef4444;

              &:hover {
                background: rgba(239, 68, 68, 0.2);
              }
            }

            .icon {
              width: 1rem;
              height: 1rem;
            }
          }
        }
      }
    }
  }

  .chat-main {
    flex: 1;
    display: flex;
    flex-direction: column;
    background: rgba(255, 255, 255, 0.95);
    backdrop-filter: blur(10px);
    border-radius: 1rem;
    overflow: hidden;
  }
}

// 暗色模式
.dark {
  .sidebar {
    background: rgba(40, 40, 40, 0.95);

    .sidebar-header {
      border-bottom-color: rgba(255, 255, 255, 0.05);
    }

    .history-list {
      .history-header {
        span {
          color: #999;
        }

        .new-chat-btn {
          background: rgba(147, 51, 234, 0.8);

          &:hover {
            background: #9333ea;
          }
        }
      }

      .history-item {
        &:hover {
          background: rgba(255, 255, 255, 0.05);
        }

        &.active {
          background: rgba(147, 51, 234, 0.15);
        }

        .icon {
          color: #999;
        }

        .title {
          color: #fff;
        }

        .pdf-actions {
          .action-btn {
            &.download {
              background: rgba(34, 197, 94, 0.2);
              color: #4ade80;

              &:hover {
                background: rgba(34, 197, 94, 0.3);
              }
            }

            &.delete {
              background: rgba(239, 68, 68, 0.2);
              color: #f87171;

              &:hover {
                background: rgba(239, 68, 68, 0.3);
              }
            }
          }
        }
      }
    }
  }
  
  .chat-main {
    background: rgba(40, 40, 40, 0.95);
  }
}

// 上传欢迎界面
.upload-welcome {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 2rem;
  gap: 3rem;

  .main-title {
    font-size: 3rem;
    font-weight: bold;
    text-align: center;

    .highlight {
      color: #9333ea;
      background: linear-gradient(120deg, #9333ea 0%, #c026d3 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
    }
  }

  .drop-zone {
    width: 100%;
    max-width: 600px;
    min-height: 300px;
    border: 2px dashed #e5e7eb;
    border-radius: 1rem;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: all 0.3s ease;
    background: rgba(255, 255, 255, 0.5);
    backdrop-filter: blur(10px);

    &.dragging {
      border-color: #9333ea;
      background: rgba(147, 51, 234, 0.05);
    }

    &.uploading {
      border-style: dashed;
      border-color: #007CF0;
      background: rgba(0, 124, 240, 0.05);
    }

    .upload-content {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 1rem;
      padding: 2rem;

      .upload-status {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 1.5rem;

        .spinner {
          width: 48px;
          height: 48px;
          border: 4px solid rgba(0, 124, 240, 0.1);
          border-left-color: #007CF0;
          border-radius: 50%;
          animation: spin 1s linear infinite;
        }

        .upload-progress {
          text-align: center;

          .status-text {
            font-size: 1.25rem;
            color: #007CF0;
            margin-bottom: 0.5rem;
          }

          .filename {
            font-size: 0.875rem;
            color: #666;
            max-width: 300px;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
          }
        }
      }

      .upload-icon {
        width: 4rem;
        height: 4rem;
        color: #9333ea;
      }

      .upload-text {
        font-size: 1.25rem;
        color: #ffffff;
        font-weight: bold;
      }

      .file-input {
        display: none;
      }

      .upload-button {
        background: #9333ea;
        color: white;
        border: none;
        padding: 0.75rem 2rem;
        border-radius: 0.5rem;
        font-size: 1rem;
        display: flex;
        align-items: center;
        gap: 0.5rem;
        cursor: pointer;
        transition: all 0.3s ease;

        &:hover {
          background: #7e22ce;
        }

        &.uploading {
          background: #9333ea80;
          cursor: not-allowed;
        }

        .icon {
          width: 1.25rem;
          height: 1.25rem;
        }
      }
    }
  }
}

// 分栏视图
.split-view {
  flex: 1;
  display: flex;
  overflow: hidden;

  .chat-view {
    flex: 1;
    min-width: 400px;
    max-width: 50%;
    display: flex;
    flex-direction: column;
    background: #fff;

    .messages {
      flex: 1;
      overflow-y: auto;
      padding: 1.5rem;
    }

    .input-area {
      flex-shrink: 0;
      padding: 1.5rem 2rem;
      background: rgba(255, 255, 255, 0.98);
      border-top: 1px solid rgba(0, 0, 0, 0.05);
      display: flex;
      gap: 1rem;
      align-items: flex-end;
      
      textarea {
        flex: 1;
        resize: none;
        border: 1px solid rgba(0, 0, 0, 0.1);
        background: white;
        border-radius: 0.75rem;
        padding: 1rem;
        color: inherit;
        font-family: inherit;
        font-size: 1rem;
        line-height: 1.5;
        max-height: 150px;
        
        &:focus {
          outline: none;
          border-color: #333;
          box-shadow: 0 0 0 2px rgba(0, 0, 0, 0.1);
        }

        &:disabled {
          background: #f5f5f5;
          cursor: not-allowed;
        }
      }
      
      .send-button {
        background: #333;
        color: white;
        border: none;
        border-radius: 0.5rem;
        width: 2.5rem;
        height: 2.5rem;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        transition: background-color 0.3s;
        
        &:hover:not(:disabled) {
          background: #000;
        }
        
        &:disabled {
          background: #ccc;
          cursor: not-allowed;
        }
        
        .icon {
          width: 1.25rem;
          height: 1.25rem;
        }
      }
    }
  }
}

// 暗色模式下的分栏视图
.dark {
  .split-view {
    .chat-view {
      background: #1a1a1a;

      .input-area {
        background: rgba(30, 30, 30, 0.98);
        border-top-color: rgba(255, 255, 255, 0.05);
        
        textarea {
          background: rgba(50, 50, 50, 0.95);
          border-color: rgba(255, 255, 255, 0.1);
          color: white;
          
          &:focus {
            border-color: #666;
            box-shadow: 0 0 0 2px rgba(255, 255, 255, 0.1);
          }

          &:disabled {
            background: rgba(30, 30, 30, 0.95);
          }
        }
      }
    }
  }
}

// 响应式布局
@media (max-width: 1024px) {
  .split-view {
    flex-direction: column;

    .pdf-view {
      height: 50vh;
      border-right: none;
      border-bottom: 1px solid rgba(0, 0, 0, 0.1);
    }

    .chat-view {
      width: 100%;
      min-width: 0;
      height: 50vh;
    }
  }

  .dark .split-view .pdf-view {
    border-bottom-color: rgba(255, 255, 255, 0.1);
  }
}

@media (max-width: 768px) {
  .chat-pdf {
    .chat-container {
      padding: 0;
    }
    
    .sidebar {
      display: none;
    }
    
    .chat-main {
      border-radius: 0;
    }
  }
}

// 动画
@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}
</style>
