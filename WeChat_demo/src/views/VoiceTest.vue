<template>
  <div class="voice-test-container">
    <div class="header">
      <h1>🎤 语音交互功能测试</h1>
      <p class="subtitle">测试语音转文字和语音聊天功能</p>
    </div>

    <!-- 用户信息配置 -->
    <div class="user-config-section">
      <h2>用户配置</h2>
      <div class="config-grid">
        <div class="config-item">
          <label for="userId">用户ID:</label>
          <input 
            id="userId"
            v-model.number="userId" 
            type="number" 
            placeholder="请输入用户ID"
            min="1"
          />
        </div>
        <div class="config-item">
          <label for="gender">性别:</label>
          <select id="gender" v-model="gender">
            <option value="neutral">中性</option>
            <option value="male">男性</option>
            <option value="female">女性</option>
          </select>
        </div>
      </div>
    </div>

    <!-- 语音输入组件 -->
    <div class="voice-section">
      <h2>语音输入</h2>
      <VoiceInput
        :userId="userId"
        :gender="gender"
        :disabled="!userId"
        @transcription-complete="handleTranscriptionComplete"
        @voice-chat-complete="handleVoiceChatComplete"
        @error="handleVoiceError"
      />
    </div>

    <!-- 功能测试区域 -->
    <div class="test-section">
      <h2>功能测试</h2>
      <div class="test-buttons">
        <button 
          @click="testHealthCheck" 
          class="test-btn health-btn"
          :disabled="!userId"
        >
          🔍 健康检查
        </button>
        <button 
          @click="clearAllData" 
          class="test-btn clear-btn"
        >
          🗑️ 清除数据
        </button>
      </div>
    </div>

    <!-- 浏览器兼容性检测 -->
    <div class="compatibility-section">
      <h3>🔍 浏览器兼容性检测</h3>
      
      <!-- iPad Safari 特殊提示 -->
      <div v-if="isIPadSafari" class="ipad-warning">
        <div class="warning-icon">⚠️</div>
        <div class="warning-content">
          <h4>iPad Safari 兼容性提示</h4>
          <p>检测到您正在使用 iPad Safari 浏览器，该浏览器对音频录制有一些限制：</p>
          <ul>
            <li>支持的音频格式有限</li>
            <li>可能需要用户手动触发录音</li>
            <li>某些音频编解码器可能不支持</li>
          </ul>
          <p><strong>建议：</strong>如果遇到问题，请尝试使用 Chrome 或 Firefox 浏览器</p>
        </div>
      </div>
      
      <div class="compatibility-info">
        <div class="info-item">
          <strong>用户代理:</strong> {{ userAgent }}
        </div>
        <div class="info-item">
          <strong>平台:</strong> {{ platform }}
        </div>
        <div class="info-item">
          <strong>安全上下文:</strong> 
          <span :class="isSecureContext ? 'status-success' : 'status-error'">
            {{ isSecureContext ? '✅ 是' : '❌ 否' }}
          </span>
        </div>
        <div class="info-item">
          <strong>MediaRecorder支持:</strong> 
          <span :class="mediaRecorderSupported ? 'status-success' : 'status-error'">
            {{ mediaRecorderSupported ? '✅ 是' : '❌ 否' }}
          </span>
        </div>
        <div class="info-item">
          <strong>getUserMedia支持:</strong> 
          <span :class="getUserMediaSupported ? 'status-success' : 'status-error'">
            {{ getUserMediaSupported ? '✅ 是' : '❌ 否' }}
          </span>
        </div>
        <div class="info-item">
          <strong>设备类型:</strong> 
          <span :class="isIPadSafari ? 'status-warning' : 'status-success'">
            {{ isIPadSafari ? '⚠️ iPad Safari' : '✅ 标准浏览器' }}
          </span>
        </div>
      </div>
    </div>

    <!-- 音频格式支持检测 -->
    <div class="format-section">
      <h3>🎵 音频格式支持检测</h3>
      
      <!-- iPad Safari 特殊测试 -->
      <div v-if="isIPadSafari" class="ipad-audio-test">
        <h4>iPad Safari 音频录制测试</h4>
        <p>由于iPad Safari的特殊性，我们提供专门的测试工具：</p>
        
        <!-- 详细的状态信息 -->
        <div class="ipad-status-info">
          <div class="status-item">
            <strong>MediaRecorder状态:</strong> 
            <span :class="mediaRecorderSupported ? 'status-success' : 'status-error'">
              {{ mediaRecorderSupported ? '✅ 支持' : '❌ 不支持' }}
            </span>
          </div>
          <div class="status-item">
            <strong>getUserMedia状态:</strong> 
            <span :class="getUserMediaSupported ? 'status-success' : 'status-error'">
              {{ getUserMediaSupported ? '✅ 支持' : '❌ 不支持' }}
            </span>
          </div>
          <div class="status-item">
            <strong>安全上下文:</strong> 
            <span :class="isSecureContext ? 'status-success' : 'status-error'">
              {{ isSecureContext ? '✅ 是' : '❌ 否' }}
            </span>
          </div>
        </div>
        
        <button @click="testIPadAudioRecording" class="ipad-test-btn" :disabled="testingIPadAudio">
          {{ testingIPadAudio ? '测试中...' : '测试iPad音频录制' }}
        </button>
        
        <!-- 测试结果 -->
        <div v-if="ipadTestResult" class="ipad-test-result">
          <h5>测试结果:</h5>
          <div class="result-details">
            <div class="result-item">
              <strong>状态:</strong> 
              <span :class="ipadTestResult.status === 'success' ? 'status-success' : 'status-error'">
                {{ ipadTestResult.status === 'success' ? '✅ 成功' : '❌ 失败' }}
              </span>
            </div>
            <div class="result-item">
              <strong>消息:</strong> {{ ipadTestResult.message }}
            </div>
            <div v-if="ipadTestResult.data" class="result-item">
              <strong>数据大小:</strong> {{ ipadTestResult.data.length }} 字符
            </div>
            <div v-if="ipadTestResult.type" class="result-item">
              <strong>音频类型:</strong> {{ ipadTestResult.type }}
            </div>
          </div>
          <pre v-if="ipadTestResult.error" class="error-details">{{ JSON.stringify(ipadTestResult.error, null, 2) }}</pre>
        </div>
        
        <!-- 建议和解决方案 -->
        <div class="ipad-suggestions">
          <h5>💡 iPad Safari 使用建议:</h5>
          <ul>
            <li>确保使用HTTPS协议访问页面</li>
            <li>在iPad设置中允许Safari访问麦克风</li>
            <li>如果问题持续，建议使用Chrome或Firefox for iPad</li>
            <li>检查音频格式支持情况</li>
          </ul>
        </div>
      </div>
      
      <div class="format-info">
        <div v-for="format in supportedFormats" :key="format" class="format-item">
          <span :class="format.supported ? 'status-success' : 'status-error'">
            {{ format.supported ? '✅' : '❌' }}
          </span>
          <code>{{ format.mimeType }}</code>
        </div>
      </div>
    </div>

    <!-- 设备检测 -->
    <div class="device-section">
      <h3>🎤 音频设备检测</h3>
      <button @click="detectDevices" class="detect-btn" :disabled="detectingDevices">
        {{ detectingDevices ? '检测中...' : '检测音频设备' }}
      </button>
      <div v-if="audioDevices.length > 0" class="device-list">
        <div v-for="device in audioDevices" :key="device.deviceId" class="device-item">
          <div class="device-info">
            <strong>{{ device.label || '未知设备' }}</strong>
            <span class="device-id">ID: {{ device.deviceId }}</span>
          </div>
        </div>
      </div>
      <div v-else-if="!detectingDevices" class="no-devices">
        未检测到音频设备
      </div>
    </div>

    <!-- 结果显示区域 -->
    <div class="results-section">
      <h2>测试结果</h2>
      
      <!-- 转写结果 -->
      <div v-if="transcriptionResult" class="result-card">
        <h3>📝 转写结果</h3>
        <div class="result-content">
          <p><strong>用户说的话:</strong> {{ transcriptionResult.transcribedText }}</p>
          <p><strong>置信度:</strong> {{ transcriptionResult.confidence?.toFixed(2) || 'N/A' }}</p>
          <p><strong>处理时间:</strong> {{ transcriptionResult.processingTime }}秒</p>
        </div>
      </div>

      <!-- AI回复结果 -->
      <div v-if="aiResponseResult" class="result-card">
        <h3>🤖 AI回复</h3>
        <div class="result-content">
          <p><strong>AI回复:</strong> {{ aiResponseResult.ai_response }}</p>
          <p><strong>总结:</strong> {{ aiResponseResult.summary || '无' }}</p>
          <p><strong>总处理时间:</strong> {{ aiResponseResult.processing_time }}秒</p>
        </div>
      </div>

      <!-- 健康检查结果 -->
      <div v-if="healthResult" class="result-card">
        <h3>🔍 健康检查</h3>
        <div class="result-content">
          <p><strong>状态:</strong> {{ healthResult.status }}</p>
          <p><strong>消息:</strong> {{ healthResult.message }}</p>
          <p><strong>时间:</strong> {{ formatTime(healthResult.timestamp) }}</p>
        </div>
      </div>

      <!-- 错误信息 -->
      <div v-if="errorResult" class="result-card error">
        <h3>❌ 错误信息</h3>
        <div class="result-content">
          <p><strong>错误:</strong> {{ errorResult.message }}</p>
          <p><strong>时间:</strong> {{ formatTime(errorResult.timestamp) }}</p>
        </div>
      </div>
    </div>

    <!-- 使用说明 -->
    <div class="instructions-section">
      <h2>📖 使用说明</h2>
      <div class="instructions">
        <ol>
          <li><strong>配置用户信息:</strong> 输入用户ID和选择性别</li>
          <li><strong>开始录音:</strong> 点击"语音输入"按钮开始录音</li>
          <li><strong>停止录音:</strong> 再次点击按钮停止录音</li>
          <li><strong>自动转写:</strong> 录音完成后自动开始语音转写</li>
          <li><strong>查看结果:</strong> 在下方查看转写结果和AI回复</li>
          <li><strong>健康检查:</strong> 测试语音服务是否正常运行</li>
        </ol>
      </div>
    </div>

    <!-- 返回按钮 -->
    <div class="navigation-section">
      <button @click="goBack" class="back-btn">
        ← 返回聊天页面
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { voiceAPI } from '@/services/api'
import VoiceInput from '@/components/VoiceInput.vue'

// 路由
const router = useRouter()

// 响应式数据
const userId = ref(123) // 默认用户ID
const gender = ref('neutral') // 默认性别

// 结果数据
const transcriptionResult = ref(null)
const aiResponseResult = ref(null)
const healthResult = ref(null)
const errorResult = ref(null)

// 浏览器兼容性检测
const userAgent = ref(navigator.userAgent)
const platform = ref(navigator.platform)
const isSecureContext = ref(document.referrer.startsWith('https://') || window.location.protocol === 'https:')
const mediaRecorderSupported = ref(typeof MediaRecorder !== 'undefined')
const getUserMediaSupported = ref(typeof navigator.mediaDevices !== 'undefined' && typeof navigator.mediaDevices.getUserMedia === 'function')

// 判断是否为 iPad Safari
const isIPadSafari = ref(false)

// 音频格式支持检测
const supportedFormats = ref([
  { mimeType: 'audio/wav', supported: false },
  { mimeType: 'audio/webm', supported: false },
  { mimeType: 'audio/mp4', supported: false },
  { mimeType: 'audio/ogg', supported: false },
  { mimeType: 'audio/webm;codecs=opus', supported: false },
  { mimeType: 'audio/webm;codecs=vorbis', supported: false },
  { mimeType: 'audio/ogg;codecs=opus', supported: false },
  { mimeType: 'audio/ogg;codecs=vorbis', supported: false },
])

// 设备检测
const audioDevices = ref([])
const detectingDevices = ref(false)

// 格式化时间
const formatTime = (timestamp) => {
  if (!timestamp) return 'N/A'
  const date = new Date(timestamp)
  return date.toLocaleString('zh-CN')
}

// 处理语音转写完成
const handleTranscriptionComplete = (data) => {
  console.log('🎤 语音转写完成:', data)
  transcriptionResult.value = data
  
  // 清除其他结果
  aiResponseResult.value = null
  healthResult.value = null
  errorResult.value = null
}

// 处理语音聊天完成
const handleVoiceChatComplete = (data) => {
  console.log('🎤 语音聊天完成:', data)
  aiResponseResult.value = data
  
  // 清除其他结果
  transcriptionResult.value = null
  healthResult.value = null
  errorResult.value = null
}

// 处理语音输入错误
const handleVoiceError = (error) => {
  console.error('🎤 语音输入错误:', error)
  errorResult.value = {
    message: error.message || '未知错误',
    timestamp: new Date().toISOString()
  }
  
  // 清除其他结果
  transcriptionResult.value = null
  aiResponseResult.value = null
  healthResult.value = null
}

// 测试健康检查
const testHealthCheck = async () => {
  if (!userId.value) {
    showError('请先输入用户ID')
    return
  }
  
  try {
    console.log('🔍 开始健康检查...')
    
    const response = await voiceAPI.checkHealth()
    
    if (response.status === 'success') {
      healthResult.value = {
        status: response.status,
        message: response.message || '服务正常',
        timestamp: new Date().toISOString()
      }
      
      // 清除其他结果
      transcriptionResult.value = null
      aiResponseResult.value = null
      errorResult.value = null
      
      console.log('✅ 健康检查成功:', response)
    } else {
      throw new Error(response.error || '健康检查失败')
    }
    
  } catch (error) {
    console.error('❌ 健康检查失败:', error)
    errorResult.value = {
      message: '健康检查失败: ' + error.message,
      timestamp: new Date().toISOString()
    }
    
    // 清除其他结果
    transcriptionResult.value = null
    aiResponseResult.value = null
    healthResult.value = null
  }
}

// 清除所有数据
const clearAllData = () => {
  transcriptionResult.value = null
  aiResponseResult.value = null
  healthResult.value = null
  errorResult.value = null
  console.log('🗑️ 已清除所有测试数据')
}

// 显示错误消息
const showError = (message) => {
  errorResult.value = {
    message,
    timestamp: new Date().toISOString()
  }
}

// 返回聊天页面
const goBack = () => {
  router.push('/chat')
}

// 检测浏览器兼容性
const checkCompatibility = () => {
  userAgent.value = navigator.userAgent
  platform.value = navigator.platform
  isSecureContext.value = document.referrer.startsWith('https://') || window.location.protocol === 'https:'
  mediaRecorderSupported.value = typeof MediaRecorder !== 'undefined'
  getUserMediaSupported.value = typeof navigator.mediaDevices !== 'undefined' && typeof navigator.mediaDevices.getUserMedia === 'function'

  // 判断是否为 iPad Safari
  isIPadSafari.value = navigator.userAgent.includes('iPad') && navigator.userAgent.includes('Safari')
}

// 检测音频格式支持
const checkAudioFormats = () => {
  if (typeof MediaRecorder === 'undefined') {
    console.warn('⚠️ MediaRecorder 不支持')
    return
  }
  
  console.log('🔍 检测音频格式支持...')
  
  for (const format of supportedFormats.value) {
    try {
      format.supported = MediaRecorder.isTypeSupported(format.mimeType)
      console.log(`${format.supported ? '✅' : '❌'} ${format.mimeType}`)
    } catch (error) {
      format.supported = false
      console.warn(`⚠️ 检测 ${format.mimeType} 时出错:`, error)
    }
  }
}

// 检测音频设备
const detectDevices = async () => {
  detectingDevices.value = true
  audioDevices.value = []
  
  try {
    // 先请求麦克风权限
    await navigator.mediaDevices.getUserMedia({ audio: true })
    
    const devices = await navigator.mediaDevices.enumerateDevices()
    for (const device of devices) {
      if (device.kind === 'audioinput') {
        audioDevices.value.push({
          deviceId: device.deviceId,
          label: device.label || '未知设备'
        })
      }
    }
    
    console.log('🎤 检测到音频设备:', audioDevices.value)
    
  } catch (error) {
    console.error('🎤 获取音频设备失败:', error)
    showError('无法获取音频设备列表: ' + error.message)
  } finally {
    detectingDevices.value = false
  }
}

// iPad Safari 音频录制测试
const testingIPadAudio = ref(false)
const ipadTestResult = ref(null)

const testIPadAudioRecording = async () => {
  testingIPadAudio.value = true
  ipadTestResult.value = null
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
    const recorder = new MediaRecorder(stream)

    recorder.ondataavailable = (event) => {
      if (event.data.size > 0) {
        const reader = new FileReader()
        reader.onload = (e) => {
          ipadTestResult.value = {
            status: 'success',
            message: '音频录制成功',
            data: e.target.result,
            type: event.data.type
          }
        }
        reader.readAsDataURL(event.data)
      }
    }

    recorder.onerror = (event) => {
      ipadTestResult.value = {
        status: 'error',
        message: `录制失败: ${event.error.message}`,
        error: event.error
      }
    }

    recorder.onstop = () => {
      stream.getTracks().forEach(track => track.stop())
    }

    recorder.start()
    console.log('🎤 iPad Safari 音频录制测试开始...')

    // 等待一段时间，然后停止录制
    setTimeout(() => {
      recorder.stop()
      console.log('🎤 iPad Safari 音频录制测试停止...')
    }, 5000) // 录制5秒

  } catch (error) {
    ipadTestResult.value = {
      status: 'error',
      message: `获取媒体流失败: ${error.message}`,
      error: error
    }
    console.error('🎤 iPad Safari 音频录制测试失败:', error)
  } finally {
    testingIPadAudio.value = false
  }
}

// 页面加载时自动检测
onMounted(() => {
  checkCompatibility()
  checkAudioFormats()
})
</script>

<style scoped>
.voice-test-container {
  max-width: 800px;
  margin: 0 auto;
  padding: 20px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  min-height: 100vh;
  color: white;
}

.header {
  text-align: center;
  margin-bottom: 30px;
}

.header h1 {
  font-size: 2.5rem;
  margin-bottom: 10px;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
}

.subtitle {
  font-size: 1.1rem;
  opacity: 0.9;
}

/* 用户配置区域 */
.user-config-section {
  background: rgba(255, 255, 255, 0.1);
  border-radius: 15px;
  padding: 25px;
  margin-bottom: 25px;
  backdrop-filter: blur(10px);
}

.user-config-section h2 {
  margin-bottom: 20px;
  font-size: 1.5rem;
  text-align: center;
}

.config-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
}

.config-item {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.config-item label {
  font-weight: 500;
  font-size: 14px;
}

.config-item input,
.config-item select {
  padding: 12px;
  border: none;
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.9);
  color: #333;
  font-size: 14px;
}

.config-item input:focus,
.config-item select:focus {
  outline: none;
  box-shadow: 0 0 0 2px rgba(255, 255, 255, 0.5);
}

/* 语音区域 */
.voice-section {
  background: rgba(255, 255, 255, 0.1);
  border-radius: 15px;
  padding: 25px;
  margin-bottom: 25px;
  backdrop-filter: blur(10px);
  text-align: center;
}

.voice-section h2 {
  margin-bottom: 20px;
  font-size: 1.5rem;
}

/* 测试区域 */
.test-section {
  background: rgba(255, 255, 255, 0.1);
  border-radius: 15px;
  padding: 25px;
  margin-bottom: 25px;
  backdrop-filter: blur(10px);
  text-align: center;
}

.test-section h2 {
  margin-bottom: 20px;
  font-size: 1.5rem;
}

.test-buttons {
  display: flex;
  gap: 15px;
  justify-content: center;
  flex-wrap: wrap;
}

.test-btn {
  padding: 12px 24px;
  border: none;
  border-radius: 25px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
  min-width: 120px;
}

.test-btn:hover:not(:disabled) {
  transform: translateY(-2px);
}

.test-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.health-btn {
  background: linear-gradient(135deg, #4CAF50 0%, #45a049 100%);
  color: white;
}

.clear-btn {
  background: linear-gradient(135deg, #f44336 0%, #da190b 100%);
  color: white;
}

/* 兼容性检测区域 */
.compatibility-section {
  background: rgba(255, 255, 255, 0.1);
  border-radius: 15px;
  padding: 25px;
  margin-bottom: 25px;
  backdrop-filter: blur(10px);
}

.compatibility-section h3 {
  margin-bottom: 20px;
  font-size: 1.5rem;
  text-align: center;
}

.ipad-warning {
  background-color: #fff3cd;
  border: 1px solid #ffeeba;
  border-radius: 8px;
  padding: 15px;
  margin-bottom: 20px;
  display: flex;
  align-items: center;
  gap: 15px;
  color: #856404;
  font-weight: 600;
}

.warning-icon {
  font-size: 2rem;
  color: #ffc107;
}

.warning-content h4 {
  margin-top: 0;
  margin-bottom: 10px;
  color: #856404;
}

.warning-content p {
  margin-bottom: 10px;
  line-height: 1.6;
}

.warning-content ul {
  padding-left: 20px;
  margin-bottom: 15px;
}

.warning-content li {
  margin-bottom: 5px;
}

.warning-content strong {
  color: #856404;
}

.compatibility-info {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.info-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 1.1rem;
  opacity: 0.9;
}

.info-item strong {
  color: #fff;
  font-weight: 600;
}

.status-success {
  color: #4CAF50;
  font-weight: 600;
}

.status-error {
  color: #f44336;
  font-weight: 600;
}

.status-warning {
  color: #ffc107;
  font-weight: 600;
}

/* 音频格式支持检测区域 */
.format-section {
  background: rgba(255, 255, 255, 0.1);
  border-radius: 15px;
  padding: 25px;
  margin-bottom: 25px;
  backdrop-filter: blur(10px);
}

.format-section h3 {
  margin-bottom: 20px;
  font-size: 1.5rem;
  text-align: center;
}

.ipad-audio-test {
  margin-bottom: 20px;
  padding: 15px;
  background-color: #f8d7da;
  border: 1px solid #f5c6cb;
  border-radius: 8px;
  color: #721c24;
  font-weight: 600;
}

.ipad-audio-test h4 {
  margin-top: 0;
  margin-bottom: 10px;
  color: #721c24;
}

.ipad-audio-test p {
  margin-bottom: 10px;
  line-height: 1.6;
}

.ipad-audio-test .ipad-test-btn {
  padding: 10px 20px;
  border: none;
  border-radius: 20px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
  background: linear-gradient(135deg, #dc3545 0%, #c82333 100%);
  color: white;
}

.ipad-audio-test .ipad-test-btn:hover:not(:disabled) {
  transform: translateY(-2px);
}

.ipad-audio-test .ipad-test-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.ipad-audio-test .ipad-test-result {
  margin-top: 15px;
  padding: 10px;
  background-color: #fff;
  border: 1px solid #eee;
  border-radius: 5px;
  font-size: 0.9rem;
  color: #333;
}

.ipad-audio-test .result-details {
  margin-bottom: 15px;
}

.ipad-audio-test .result-item {
  margin-bottom: 8px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.ipad-audio-test .result-item strong {
  color: #333;
  font-weight: 600;
}

.ipad-audio-test .error-details {
  background-color: #f8d7da;
  border: 1px solid #f5c6cb;
  border-radius: 5px;
  padding: 10px;
  font-size: 0.8rem;
  color: #721c24;
  white-space: pre-wrap;
  word-break: break-all;
  max-height: 200px;
  overflow-y: auto;
}

.ipad-audio-test .ipad-suggestions {
  margin-top: 20px;
  padding: 15px;
  background-color: #d1ecf1;
  border: 1px solid #bee5eb;
  border-radius: 8px;
  color: #0c5460;
}

.ipad-audio-test .ipad-suggestions h5 {
  margin-top: 0;
  margin-bottom: 10px;
  color: #0c5460;
}

.ipad-audio-test .ipad-suggestions ul {
  margin: 0;
  padding-left: 20px;
}

.ipad-audio-test .ipad-suggestions li {
  margin-bottom: 5px;
  line-height: 1.4;
}

.ipad-audio-test .ipad-status-info {
  margin-bottom: 20px;
  padding: 15px;
  background-color: #f8f9fa;
  border: 1px solid #dee2e6;
  border-radius: 8px;
}

.ipad-audio-test .status-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
  font-size: 0.9rem;
}

.ipad-audio-test .status-item strong {
  color: #495057;
  font-weight: 600;
}

.format-info {
  display: flex;
  flex-wrap: wrap;
  gap: 15px;
  justify-content: center;
}

.format-item {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 1.1rem;
  opacity: 0.9;
}

.format-item code {
  background-color: rgba(255, 255, 255, 0.2);
  padding: 5px 10px;
  border-radius: 5px;
  font-size: 0.9rem;
  color: #fff;
}

.format-item .status-success {
  color: #4CAF50;
}

.format-item .status-error {
  color: #f44336;
}

/* 设备检测区域 */
.device-section {
  background: rgba(255, 255, 255, 0.1);
  border-radius: 15px;
  padding: 25px;
  margin-bottom: 25px;
  backdrop-filter: blur(10px);
  text-align: center;
}

.device-section h3 {
  margin-bottom: 20px;
  font-size: 1.5rem;
  text-align: center;
}

.detect-btn {
  padding: 12px 24px;
  border: none;
  border-radius: 25px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
  background: linear-gradient(135deg, #2196F3 0%, #1976D2 100%);
  color: white;
}

.detect-btn:hover:not(:disabled) {
  transform: translateY(-2px);
}

.detect-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.device-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-top: 20px;
}

.device-item {
  background: rgba(255, 255, 255, 0.15);
  border-radius: 10px;
  padding: 15px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 1.1rem;
  opacity: 0.9;
}

.device-info {
  display: flex;
  flex-direction: column;
}

.device-info strong {
  color: #fff;
  font-weight: 600;
}

.device-id {
  font-size: 0.8rem;
  color: #ccc;
}

.no-devices {
  font-size: 1.1rem;
  opacity: 0.8;
  text-align: center;
  margin-top: 20px;
}

/* 结果显示区域 */
.results-section {
  background: rgba(255, 255, 255, 0.1);
  border-radius: 15px;
  padding: 25px;
  margin-bottom: 25px;
  backdrop-filter: blur(10px);
}

.results-section h2 {
  margin-bottom: 20px;
  font-size: 1.5rem;
  text-align: center;
}

.result-card {
  background: rgba(255, 255, 255, 0.15);
  border-radius: 10px;
  padding: 20px;
  margin-bottom: 15px;
  border-left: 4px solid #4CAF50;
}

.result-card.error {
  border-left-color: #f44336;
}

.result-card h3 {
  margin-bottom: 15px;
  font-size: 1.2rem;
  color: #fff;
}

.result-content p {
  margin-bottom: 8px;
  line-height: 1.5;
}

.result-content strong {
  color: #fff;
  font-weight: 600;
}

/* 使用说明区域 */
.instructions-section {
  background: rgba(255, 255, 255, 0.1);
  border-radius: 15px;
  padding: 25px;
  margin-bottom: 25px;
  backdrop-filter: blur(10px);
}

.instructions-section h2 {
  margin-bottom: 20px;
  font-size: 1.5rem;
  text-align: center;
}

.instructions ol {
  padding-left: 20px;
  line-height: 1.8;
}

.instructions li {
  margin-bottom: 10px;
}

.instructions strong {
  color: #fff;
}

/* 导航区域 */
.navigation-section {
  text-align: center;
  margin-top: 30px;
}

.back-btn {
  padding: 15px 30px;
  background: linear-gradient(135deg, #ff6b6b 0%, #ee5a24 100%);
  color: white;
  border: none;
  border-radius: 25px;
  font-size: 16px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 4px 15px rgba(255, 107, 107, 0.3);
}

.back-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(255, 107, 107, 0.4);
}

/* 响应式设计 */
@media (max-width: 768px) {
  .voice-test-container {
    padding: 15px;
  }
  
  .header h1 {
    font-size: 2rem;
  }
  
  .config-grid {
    grid-template-columns: 1fr;
    gap: 15px;
  }
  
  .test-buttons {
    flex-direction: column;
    align-items: center;
  }
  
  .test-btn {
    width: 100%;
    max-width: 200px;
  }
}
</style>
