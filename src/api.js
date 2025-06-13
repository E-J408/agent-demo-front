// 根据环境变量获取当前环境
const env = process.env.NODE_ENV || 'development';

// 所有环境配置
const environments = {
  development: {
    apiUrl: 'http://localhost:8899',
  },
  production: {
    apiUrl: '/api',
  },
};
const config = environments[env];
// 后端API配置
export const BASE_URL = config.apiUrl

export const API = {
  LOGIN: BASE_URL + '/auth/login',
  REGISTER: BASE_URL + '/auth/register',
  CHAT_BOT: BASE_URL + '/ai/chat/mem', 
  CHAT_BOT_NEW: BASE_URL + '/ai/chat/new',
  GET_CHAT_HISTORY: BASE_URL + '/ai/chat/allHistory',
  DELETE_CHAT_HISTORY: BASE_URL + '/ai/chat/history',
  GET_CHAT_HISTORY_BY_ID: BASE_URL + '/ai/chat/history',
  // 其他接口可继续添加

  GET_PDF_HISTORY: BASE_URL + '/ai/pdf/searchAll',
  GET_PDF_HISTORY_BY_ID: BASE_URL + '/ai/pdf/history',
  DELETE_PDF_HISTORY: BASE_URL + '/ai/pdf/delete',
  GET_PDF: BASE_URL + '/ai/pdf/get',
  SAVE_PDF: BASE_URL + '/ai/pdf/save',
  CHAT_PDF: BASE_URL + '/ai/pdf/chat',
} 