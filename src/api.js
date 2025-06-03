// 后端API配置
export const BASE_URL = 'http://localhost:8899'

export const API = {
  LOGIN: BASE_URL + '/auth/login',
  REGISTER: BASE_URL + '/auth/register',
  CHAT_BOT: BASE_URL + '/ai/chat', 
  CHAT_BOT_NEW: BASE_URL + '/ai/chat/new',
  GET_CHAT_HISTORY: BASE_URL + '/ai/chat/allHistory',
  DELETE_CHAT_HISTORY: BASE_URL + '/ai/chat/history',
  GET_CHAT_HISTORY_BY_ID: BASE_URL + '/ai/chat/history',
  // 其他接口可继续添加
} 