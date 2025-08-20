// API服务配置
// 根据环境变量获取API基础URL，如果没有设置则使用默认值
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api'

// 通用请求方法
export const apiRequest = async (endpoint, options = {}) => {
  // 构建完整的API URL
  const url = endpoint.startsWith('http') ? endpoint : `${API_BASE_URL}${endpoint}`
  
  // 检查是否为FormData请求
  const isFormData = options.body instanceof FormData
  
  const defaultOptions = {
    headers: {
      // 如果是FormData，不设置Content-Type，让浏览器自动设置
      ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    },
  }
  
  const config = {
    ...defaultOptions,
    ...options,
    headers: {
      ...defaultOptions.headers,
      ...options.headers,
    },
  }
  
  // 如果是FormData，确保不设置Content-Type
  if (isFormData) {
    delete config.headers['Content-Type']
  }
  
  try {
    // 开发环境下输出调试信息
    if (import.meta.env.DEV) {
      console.log('🌐 [API] 请求信息:', { 
        method: config.method || 'GET', 
        url, 
        headers: config.headers, 
        body: options.body instanceof FormData ? 'FormData' : options.body,
        isFormData
      })
    }
    
    const response = await fetch(url, config)
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }
    
    const data = await response.json()
    
    // 开发环境下输出响应信息
    if (import.meta.env.DEV) {
      console.log('🌐 [API] 响应数据:', data)
    }
    
    return data
  } catch (error) {
    console.error('❌ [API] 请求错误:', error)
    throw error
  }
}

// 用户管理API方法
export const userAPI = {
  // 创建新用户
  async createNewUser(userData) {
    return await apiRequest('/v1/UserManagement/create_new_user', {
      method: 'POST',
      body: JSON.stringify({
        telegram_user_name: userData.telegram_user_name,
        telegram_user_id: userData.telegram_user_id,
        gender: userData.gender
      })
    })
  },
  
  // 编辑用户年龄
  async editUserAge(userData) {
    return await apiRequest('/v1/UserManagement/edit_user_age', {
      method: 'POST',
      body: JSON.stringify({
        user_id: userData.user_id,
        age: userData.age
      })
    })
  },
  
  // 编辑用户总结
  async editSummary(userData) {
    return await apiRequest('/v1/UserManagement/edit_summary', {
      method: 'POST',
      body: JSON.stringify({
        user_id: userData.user_id,
        summary: userData.summary
      })
    })
  }
}

// AI聊天API方法
export const aiAPI = {
  // 获取AI聊天历史记录
  async getChatHistory(userId) {
    return await apiRequest('/v1/ai/history', {
      method: 'POST',
      body: JSON.stringify({
        user_id: userId
      })
    })
  },
  
  // 发送AI聊天消息
  async sendMessage(userId, message) {
    return await apiRequest('/v1/ai/chat', {
      method: 'POST',
      body: JSON.stringify({
        user_id: userId,
        message: message
      })
    })
  }
}

// 语音交互API方法
export const voiceAPI = {
  // 语音转文字
  async transcribeAudio(audioBlob, userId, fileName = 'recording.webm') {
    const formData = new FormData()
    
    // 确保文件名有正确的扩展名
    if (!fileName.includes('.')) {
      const mimeType = audioBlob.type
      if (mimeType.includes('webm')) fileName += '.webm'
      else if (mimeType.includes('mp4')) fileName += '.mp4'
      else if (mimeType.includes('ogg')) fileName += '.ogg'
      else if (mimeType.includes('wav')) fileName += '.wav'
      else fileName += '.webm'
    }
    
    formData.append('audio_file', audioBlob, fileName)
    formData.append('user_id', userId)
    
    console.log('📤 [VoiceAPI] 转写音频文件:', {
      fileName,
      mimeType: audioBlob.type,
      blobSize: audioBlob.size,
      userId
    })
    
    return await apiRequest('/v1/voice/transcribe', {
      method: 'POST',
      headers: {}, // 不设置Content-Type，让浏览器自动设置multipart/form-data
      body: formData
    })
  },
  
  // 语音聊天（推荐使用）
  async voiceChat(audioBlob, userId, gender = 'neutral', fileName = 'recording.webm') {
    const formData = new FormData()
    
    // 确保文件名有正确的扩展名
    if (!fileName.includes('.')) {
      const mimeType = audioBlob.type
      if (mimeType.includes('webm')) fileName += '.webm'
      else if (mimeType.includes('mp4')) fileName += '.mp4'
      else if (mimeType.includes('ogg')) fileName += '.ogg'
      else if (mimeType.includes('wav')) fileName += '.wav'
      else fileName += '.webm'
    }
    
    formData.append('audio_file', audioBlob, fileName)
    formData.append('user_id', userId)
    formData.append('gender', gender)
    
    console.log('📤 [VoiceAPI] 发送音频文件:', {
      fileName,
      mimeType: audioBlob.type,
      blobSize: audioBlob.size,
      userId,
      gender
    })
    
    return await apiRequest('/v1/voice/chat', {
      method: 'POST',
      headers: {}, // 不设置Content-Type，让浏览器自动设置multipart/form-data
      body: formData
    })
  },
  
  // 语音服务健康检查
  async checkHealth() {
    return await apiRequest('/v1/voice/health', {
      method: 'GET'
    })
  }
}

// 抽卡游戏API方法
export const cardGameAPI = {
  // 开始性格测试
  async startTest(userId) {
    return await apiRequest('/v1/CardGame/start', {
      method: 'POST',
      body: JSON.stringify({
        user_id: userId
      })
    })
  },
  
  // 提交答案
  async submitAnswer(sessionId, questionId, selectedOption) {
    return await apiRequest('/v1/CardGame/answer', {
      method: 'POST',
      body: JSON.stringify({
        session_id: sessionId,
        question_id: questionId,
        selected_option: selectedOption
      })
    })
  },
  
  // 获取测试结果
  async getResult(sessionId) {
    return await apiRequest(`/v1/CardGame/result/${sessionId}`, {
      method: 'GET'
    })
  },
  
  // 获取测试历史
  async getHistory(userId, page = 1, limit = 10) {
    return await apiRequest(`/v1/CardGame/history/${userId}?page=${page}&limit=${limit}`, {
      method: 'GET'
    })
  },
  
  // 获取系统统计
  async getStats() {
    return await apiRequest('/v1/CardGame/stats', {
      method: 'GET'
    })
  }
}

// 导出API方法
export default {
  userAPI,
  aiAPI,
  voiceAPI,
  cardGameAPI
} 