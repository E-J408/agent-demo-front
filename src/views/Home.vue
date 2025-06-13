<template>
  <div class="home-container">
    <el-row :gutter="30" class="feature-list">
      <el-col :span="12">
        <el-card class="feature-card" @click="$router.push('/chatbot')">
          <template #header>
            <div class="card-header">
              <el-icon class="feature-icon"><ChatDotRound /></el-icon>
              <span>聊天机器人</span>
            </div>
          </template>
          <div class="card-content">
            <p>与智能AI助手进行自然对话，获取即时帮助和解答</p>
            <el-button type="primary" class="enter-button">开始对话</el-button>
          </div>
        </el-card>
      </el-col>
      
      <el-col :span="12">
        <el-card class="feature-card" @click="$router.push('/chatpdf')">
          <template #header>
            <div class="card-header">
              <el-icon class="feature-icon"><Document /></el-icon>
              <span>ChatPDF</span>
            </div>
          </template>
          <div class="card-content">
            <p>上传PDF文档，与AI助手进行智能问答，快速获取文档信息</p>
            <el-button type="primary" class="enter-button">开始使用</el-button>
          </div>
        </el-card>
      </el-col>
       <!-- 新增智能客服卡片 -->
       <el-col :span="12">
        <el-card class="feature-card" @click="$router.push('/customer-service')">
          <template #header>
            <div class="card-header">
              <el-icon class="feature-icon"><Service /></el-icon>
              <span>智能客服</span>
            </div>
          </template>
          <div class="card-content">
            <p>与智能客服对话，快速解决您的问题</p>
            <el-button type="primary" class="enter-button" disabled>开始使用</el-button>
          </div>
        </el-card>
      </el-col>

      <!-- 新增智能订票卡片 -->
      <el-col :span="12">
        <el-card class="feature-card" @click="$router.push('/ticket-agent')">
          <template #header>
            <div class="card-header">
              <el-icon class="feature-icon"><Ticket /></el-icon>
              <span>智能订票</span>
            </div>
          </template>
          <div class="card-content">
            <p>预订机票、火车票，享受智能推荐服务</p>
            <el-button type="primary" class="enter-button" disabled>开始使用</el-button>
          </div>
        </el-card>
      </el-col>
    </el-row>

    
  </div>
</template>

<script setup>
import { ChatDotRound, Document } from '@element-plus/icons-vue'
</script>

<style scoped>
.home-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 40px 20px;
}

.feature-list {
  margin-top: 40px;
  row-gap: 30px;
}

.feature-card {
  height: 100%;
  cursor: pointer;
  transition: transform 0.3s, box-shadow 0.3s;
  background-color: #222222;
  border: 1px solid #333333;
}

.feature-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.3);
}

.card-header {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 1.2em;
  font-weight: bold;
  color: #ffffff;
}

.feature-icon {
  font-size: 24px;
  color: #1976d2;
}

.card-content {
  text-align: center;
  padding: 20px 0;
}

.card-content p {
  color: #cccccc;
  margin-bottom: 20px;
  line-height: 1.6;
}

.enter-button {
  width: 120px;
}

.subtitle {
  font-size: 1.2em;
  color: #cccccc;
}

:deep(.el-card__header) {
  padding: 20px;
  border-bottom: 1px solid #333333;
  background-color: #222222;
}

:deep(.el-card__body) {
  padding: 20px;
  background-color: #222222;
}
</style> 