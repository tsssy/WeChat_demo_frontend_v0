<template>
  <div class="voice-input-container">
    <!-- 设备状态显示 -->
    <div v-if="deviceStatus !== 'available'" class="device-status">
      <div v-if="deviceStatus === 'checking'" class="status-checking">
        🔍 正在检查麦克风设备...
      </div>
      <div v-else-if="deviceStatus === 'unavailable'" class="status-unavailable">
        ❌ 麦克风不可用
        <div class="device-help">
          <p>💡 <strong>Mac mini等台式机通常没有内置麦克风</strong></p>
          <p>🔌 <strong>解决方案:</strong></p>
          <ul>
            <li>连接USB麦克风</li>
            <li>连接蓝牙耳机/麦克风</li>
            <li>使用3.5mm音频接口设备</li>
          </ul>
        </div>
        <button @click="checkDeviceStatus" class="retry-btn">重新检测</button>
      </div>
    </div>
    
    <!-- iPad Safari 测试按钮 -->
    <div v-if="isIPadSafari" class="ipad-test-section">
      <div class="ipad-test-info">
        <p>🍎 检测到iPad Safari，建议先进行兼容性测试</p>
        <button @click="testIPadAudioRecording" class="ipad-test-btn">
          🧪 测试iPad音频录制
        </button>
      </div>
    </div>
    
    <!-- 语音输入按钮 -->
    <button
      @click="toggleRecording"
      :class="['voice-button', { 'recording': isRecording }]"
      :disabled="isProcessing || deviceStatus !== 'available'"
      :title="buttonTitle"
    >
      <div class="voice-icon">
        <svg v-if="!isRecording" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3z"/>
          <path d="M17 11c0 2.76-2.24 5-5 5s-5-2.24-5-5H5c0 3.53 2.61 6.43 6 6.92V21h2v-3.08c3.39-.49 6-3.39 6-6.92h-2z"/>
        </svg>
        <svg v-else viewBox="0 0 24 24" fill="currentColor">
          <path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/>
        </svg>
      </div>
      <span class="voice-text">{{ buttonText }}</span>
    </button>

    <!-- 录音状态指示器 -->
    <div v-if="isRecording" class="recording-indicator">
      <div class="pulse-ring"></div>
      <span class="recording-text">录音中...</span>
    </div>

    <!-- 音频播放器（录音完成后显示） -->
    <div v-if="audioBlob && !isRecording" class="audio-player">
      <audio :src="audioUrl" controls class="audio-element"></audio>
      <div class="audio-actions">
        <button @click="playAudio" class="play-btn" :disabled="isPlaying">
          {{ isPlaying ? '播放中...' : '播放' }}
        </button>
        <button @click="clearAudio" class="clear-btn">清除</button>
      </div>
    </div>

    <!-- 转写结果显示 -->
    <div v-if="transcriptionResult" class="transcription-result">
      <div class="result-header">
        <span class="result-label">转写结果:</span>
        <button @click="clearTranscription" class="clear-result-btn">×</button>
      </div>
      <div class="result-text">{{ transcriptionResult }}</div>
    </div>

    <!-- 错误提示 -->
    <div v-if="errorMessage" class="error-message">
      {{ errorMessage }}
      <button @click="clearError" class="clear-error-btn">×</button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onUnmounted, onMounted } from 'vue'
import { voiceAPI } from '@/services/api'

// 定义组件属性
const props = defineProps({
  userId: {
    type: [Number, String],
    required: true
  },
  gender: {
    type: [String, Number], // 允许字符串和数字类型
    default: 'neutral',
    validator: (value) => {
      // 验证性别值是否有效
      const validValues = ['neutral', 'male', 'female', '1', '2', 1, 2]
      return validValues.includes(value)
    }
  },
  disabled: {
    type: Boolean,
    default: false
  }
})

// 定义组件事件
const emit = defineEmits(['transcription-complete', 'voice-chat-complete', 'error'])

// 响应式数据
const isRecording = ref(false) // 是否正在录音
const isProcessing = ref(false) // 是否正在处理
const isPlaying = ref(false) // 是否正在播放
const audioBlob = ref(null) // 录音数据
const audioUrl = ref('') // 音频URL
const transcriptionResult = ref('') // 转写结果
const errorMessage = ref('') // 错误消息
const deviceStatus = ref('checking') // 设备状态: checking, available, unavailable

// 录音相关变量
let mediaRecorder = null
let audioChunks = []
let audioStream = null

// 检查设备状态
const checkDeviceStatus = async () => {
  try {
    deviceStatus.value = 'checking'
    
    // 检查浏览器支持
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      deviceStatus.value = 'unavailable'
      showError('您的浏览器不支持录音功能')
      return
    }
    
    // 检查可用设备
    const devices = await navigator.mediaDevices.enumerateDevices()
    const audioDevices = devices.filter(device => device.kind === 'audioinput')
    
    if (audioDevices.length === 0) {
      deviceStatus.value = 'unavailable'
      showError('未检测到麦克风设备。Mac mini等台式机通常没有内置麦克风，请连接外接麦克风设备。')
      return
    }
    
    console.log('✅ 检测到音频设备:', audioDevices.map(d => d.label || '未知设备'))
    
    // 尝试获取麦克风权限
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      stream.getTracks().forEach(track => track.stop()) // 立即停止，只是测试权限
      
      deviceStatus.value = 'available'
      console.log('✅ 麦克风设备可用')
    } catch (permissionError) {
      deviceStatus.value = 'unavailable'
      if (permissionError.name === 'NotAllowedError') {
        showError('麦克风权限被拒绝，请在浏览器设置中允许麦克风访问')
      } else {
        showError('麦克风设备不可用: ' + permissionError.message)
      }
    }
    
  } catch (error) {
    deviceStatus.value = 'unavailable'
    console.error('❌ 设备状态检查失败:', error)
    
    if (error.name === 'NotFoundError') {
      showError('未找到麦克风设备。Mac mini等台式机通常没有内置麦克风，请连接外接麦克风设备。')
    } else {
      showError('麦克风设备不可用: ' + error.message)
    }
  }
}

// 计算属性
const buttonText = computed(() => {
  if (isProcessing.value) return '处理中...'
  if (isRecording.value) return '停止录音'
  return '开始录音'
})

const buttonTitle = computed(() => {
  if (deviceStatus !== 'available') return '麦克风不可用'
  if (isProcessing.value) return '正在处理音频，请稍候'
  if (isRecording.value) return '点击停止录音'
  return '点击开始录音'
})

// 判断是否为iPad Safari
const isIPadSafari = computed(() => {
  return navigator.userAgent.includes('iPad') && navigator.userAgent.includes('Safari')
})

// 开始/停止录音
const toggleRecording = async () => {
  if (isRecording.value) {
    stopRecording()
  } else {
    await startRecording()
  }
}

// 获取支持的音频格式
const getSupportedAudioFormat = () => {
  // 检测是否为iPad Safari
  const isIPadSafari = navigator.userAgent.includes('iPad') && navigator.userAgent.includes('Safari')
  
  // iPad Safari优先使用的格式
  const ipadFormats = [
    'audio/wav',
    'audio/mp4',
    'audio/aac',
    'audio/m4a'
  ]
  
  // 标准浏览器格式
  const standardFormats = [
    'audio/webm;codecs=opus',
    'audio/webm',
    'audio/mp4',
    'audio/wav',
    'audio/ogg;codecs=opus',
    'audio/ogg'
  ]
  
  // 根据浏览器选择格式列表
  const formats = isIPadSafari ? ipadFormats : standardFormats
  
  console.log('🔍 检测浏览器支持的音频格式...')
  console.log('🌐 用户代理:', navigator.userAgent)
  console.log('📱 平台:', navigator.platform)
  console.log('🍎 是否为iPad Safari:', isIPadSafari)
  
  for (const format of formats) {
    if (MediaRecorder.isTypeSupported(format)) {
      console.log('✅ 支持的音频格式:', format)
      return format
    } else {
      console.log('❌ 不支持的音频格式:', format)
    }
  }
  
  // 如果没有找到支持的格式，返回默认值
  console.warn('⚠️ 未找到支持的音频格式，使用默认格式')
  return isIPadSafari ? 'audio/wav' : 'audio/webm'
}

// 获取音频文件扩展名
const getAudioFileExtension = (mimeType) => {
  if (mimeType.includes('webm')) return 'webm'
  if (mimeType.includes('mp4')) return 'mp4'
  if (mimeType.includes('ogg')) return 'ogg'
  if (mimeType.includes('wav')) return 'wav'
  return 'webm' // 默认扩展名
}

// 验证音频数据
const validateAudioData = (blob) => {
  if (!blob || blob.size === 0) {
    throw new Error('音频数据为空')
  }
  
  if (blob.size < 1024) { // 小于1KB
    console.warn('⚠️ 音频文件过小，可能录音失败:', blob.size, 'bytes')
  }
  
  if (blob.size > 50 * 1024 * 1024) { // 大于50MB
    throw new Error('音频文件过大:', blob.size, 'bytes')
  }
  
  // 检查音频类型
  if (!blob.type || blob.type === '') {
    console.warn('⚠️ 音频类型未定义，这可能导致传输问题')
  }
  
  console.log('✅ 音频数据验证通过:', {
    size: blob.size,
    type: blob.type,
    lastModified: blob.lastModified
  })
  
  return true
}

// iPad Safari音频录制测试
const testIPadAudioRecording = async () => {
  const isIPadSafari = navigator.userAgent.includes('iPad') && navigator.userAgent.includes('Safari')
  
  if (!isIPadSafari) {
    console.log('🔍 当前不是iPad Safari，跳过测试')
    return
  }
  
  console.log('🧪 开始iPad Safari音频录制测试...')
  
  try {
    // 测试音频格式支持
    const testFormats = ['audio/wav', 'audio/mp4', 'audio/aac', 'audio/m4a']
    const supportedFormats = []
    
    for (const format of testFormats) {
      if (MediaRecorder.isTypeSupported(format)) {
        supportedFormats.push(format)
        console.log(`✅ 支持格式: ${format}`)
      } else {
        console.log(`❌ 不支持格式: ${format}`)
      }
    }
    
    if (supportedFormats.length === 0) {
      throw new Error('iPad Safari不支持任何测试的音频格式')
    }
    
    // 测试音频录制
    const stream = await navigator.mediaDevices.getUserMedia({ 
      audio: {
        sampleRate: 44100,
        channelCount: 1,
        echoCancellation: false,
        noiseSuppression: false
      } 
    })
    
    const testRecorder = new MediaRecorder(stream, {
      mimeType: supportedFormats[0]
    })
    
    const testChunks = []
    
    testRecorder.ondataavailable = (event) => {
      if (event.data.size > 0) {
        testChunks.push(event.data)
        console.log(`📊 测试录音数据块: ${event.data.size} bytes, 类型: ${event.data.type}`)
      }
    }
    
    testRecorder.onstop = () => {
      const testBlob = new Blob(testChunks, { type: supportedFormats[0] })
      console.log('🧪 iPad Safari测试录音完成:', {
        format: supportedFormats[0],
        blobSize: testBlob.size,
        blobType: testBlob.type,
        chunksCount: testChunks.length
      })
      
      // 测试FormData构建
      const testFormData = new FormData()
      testFormData.append('audio_file', testBlob, 'test_recording.wav')
      testFormData.append('user_id', '123')
      testFormData.append('gender', 'neutral')
      
      console.log('🧪 FormData测试:', {
        hasAudioFile: testFormData.has('audio_file'),
        hasUserId: testFormData.has('user_id'),
        hasGender: testFormData.has('gender'),
        audioFileSize: testBlob.size
      })
      
      // 清理
      stream.getTracks().forEach(track => track.stop())
    }
    
    testRecorder.start()
    console.log('🧪 开始测试录音...')
    
    // 录制3秒后停止
    setTimeout(() => {
      testRecorder.stop()
      console.log('🧪 测试录音停止')
    }, 3000)
    
  } catch (error) {
    console.error('🧪 iPad Safari音频录制测试失败:', error)
  }
}

// 开始录音
const startRecording = async () => {
  if (isRecording.value || isProcessing.value) return
  
  try {
    isRecording.value = true
    isProcessing.value = true
    
    // 检查浏览器是否支持录音功能
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      throw new Error('您的浏览器不支持录音功能，请使用现代浏览器如Chrome、Firefox、Safari等')
    }
    
    // 检查是否有可用的音频设备
    const devices = await navigator.mediaDevices.enumerateDevices()
    const audioDevices = devices.filter(device => device.kind === 'audioinput')
    
    if (audioDevices.length === 0) {
      throw new Error('未检测到麦克风设备，请检查设备连接或权限设置')
    }
    
    console.log('🎤 检测到音频设备:', audioDevices.map(d => d.label || '未知设备'))
    
    // 获取麦克风权限
    const isIPadSafari = navigator.userAgent.includes('iPad') && navigator.userAgent.includes('Safari')
    
    // 根据浏览器调整音频配置
    const audioConfig = isIPadSafari ? {
      // iPad Safari兼容配置
      sampleRate: 44100, // 标准采样率
      channelCount: 1,   // 单声道
      echoCancellation: false, // 关闭回声消除（iPad Safari可能不支持）
      noiseSuppression: false,  // 关闭噪声抑制（iPad Safari可能不支持）
      autoGainControl: false    // 关闭自动增益控制
    } : {
      // 标准浏览器配置
      sampleRate: 16000, // 16kHz采样率，适合语音识别
      channelCount: 1,   // 单声道
      echoCancellation: true, // 回声消除
      noiseSuppression: true   // 噪声抑制
    }
    
    console.log('🎵 音频配置:', audioConfig)
    
    audioStream = await navigator.mediaDevices.getUserMedia({ 
      audio: audioConfig
    })
    
    // 获取支持的音频格式
    const supportedFormat = getSupportedAudioFormat()
    console.log('🎵 使用音频格式:', supportedFormat)
    
    // 创建录音器
    mediaRecorder = new MediaRecorder(audioStream, {
      mimeType: supportedFormat
    })
    
    audioChunks = []
    
    // 录音数据可用时收集
    mediaRecorder.ondataavailable = (event) => {
      if (event.data.size > 0) {
        audioChunks.push(event.data)
        console.log('📊 录音数据块大小:', event.data.size, 'bytes')
      }
    }
    
    // 录音完成
    mediaRecorder.onstop = () => {
      const mimeType = mediaRecorder.mimeType || supportedFormat
      const fileExtension = getAudioFileExtension(mimeType)
      const fileName = `recording.${fileExtension}`
      
      const blob = new Blob(audioChunks, { type: mimeType })
      
      try {
        // 验证音频数据
        validateAudioData(blob)
        
        audioBlob.value = blob
        audioUrl.value = URL.createObjectURL(blob)
        
        console.log('🎵 录音完成:', {
          mimeType,
          fileExtension,
          fileName,
          blobSize: blob.size,
          chunksCount: audioChunks.length,
          totalChunksSize: audioChunks.reduce((sum, chunk) => sum + chunk.size, 0)
        })
        
        // 自动开始转写
        startTranscription()
        
      } catch (error) {
        console.error('❌ 音频数据验证失败:', error)
        showError('录音数据无效: ' + error.message)
        emit('error', error)
      }
    }
    
    // 开始录音
    mediaRecorder.start()
    isRecording.value = true
    isProcessing.value = false
    
    console.log('🎤 开始录音')
    
  } catch (error) {
    console.error('❌ 录音失败:', error)
    isRecording.value = false
    isProcessing.value = false
    
    // 根据错误类型提供具体的解决方案
    let errorMessage = '无法访问麦克风'
    
    if (error.name === 'NotAllowedError') {
      errorMessage = '麦克风权限被拒绝，请在浏览器设置中允许麦克风访问，然后刷新页面重试'
    } else if (error.name === 'NotFoundError') {
      errorMessage = '未找到麦克风设备，请检查设备连接或尝试重新插拔麦克风'
    } else if (error.name === 'NotReadableError') {
      errorMessage = '麦克风被其他应用占用，请关闭其他使用麦克风的应用后重试'
    } else if (error.name === 'OverconstrainedError') {
      errorMessage = '麦克风配置不兼容，请尝试使用其他麦克风设备'
    } else if (error.message.includes('不支持录音功能')) {
      errorMessage = error.message
    } else if (error.message.includes('未检测到麦克风设备')) {
      errorMessage = error.message
    }
    
    showError(errorMessage)
    
    // 发送错误事件
    emit('error', {
      name: error.name,
      message: errorMessage,
      originalError: error
    })
  }
}

// 停止录音
const stopRecording = () => {
  if (mediaRecorder && mediaRecorder.state !== 'inactive') {
    mediaRecorder.stop()
    isRecording.value = false
    console.log('🛑 停止录音')
  }
  
  // 停止音频流
  if (audioStream) {
    audioStream.getTracks().forEach(track => track.stop())
    audioStream = null
  }
}

// 开始转写
const startTranscription = async () => {
  if (!audioBlob.value || !props.userId) return
  
  try {
    isProcessing.value = true
    console.log('🔄 开始语音转写...')
    
    // 获取音频文件的MIME类型和扩展名
    const mimeType = audioBlob.value.type
    const fileExtension = getAudioFileExtension(mimeType)
    const fileName = `recording.${fileExtension}`
    
    console.log('📤 发送音频文件:', {
      mimeType,
      fileExtension,
      fileName,
      blobSize: audioBlob.value.size,
      userId: props.userId,
      gender: props.gender
    })
    
    // 调用语音聊天接口（推荐）
    const response = await voiceAPI.voiceChat(audioBlob.value, props.userId, props.gender, fileName)
    
    if (response.status === 'success') {
      // 转写成功
      transcriptionResult.value = response.transcribed_text || '转写完成'
      
      // 发送转写完成事件
      emit('transcription-complete', {
        transcribedText: response.transcribed_text,
        aiResponse: response.ai_response,
        summary: response.summary,
        confidence: response.confidence,
        processingTime: response.processing_time
      })
      
      // 如果有AI回复，发送语音聊天完成事件
      if (response.ai_response) {
        emit('voice-chat-complete', response)
      }
      
      console.log('✅ 语音转写成功:', response)
    } else {
      throw new Error(response.error || '转写失败')
    }
    
  } catch (error) {
    console.error('❌ 语音转写失败:', error)
    showError('语音转写失败: ' + error.message)
    emit('error', error)
  } finally {
    isProcessing.value = false
  }
}

// 播放音频
const playAudio = () => {
  if (!audioUrl.value) return
  
  const audio = new Audio(audioUrl.value)
  isPlaying.value = true
  
  audio.onended = () => {
    isPlaying.value = false
  }
  
  audio.onerror = () => {
    isPlaying.value = false
    showError('音频播放失败')
  }
  
  audio.play()
}

// 清除音频
const clearAudio = () => {
  audioBlob.value = null
  if (audioUrl.value) {
    URL.revokeObjectURL(audioUrl.value)
    audioUrl.value = ''
  }
  isPlaying.value = false
}

// 清除转写结果
const clearTranscription = () => {
  transcriptionResult.value = ''
}

// 显示错误消息
const showError = (message) => {
  errorMessage.value = message
  console.error('❌ 语音输入错误:', message)
}

// 清除错误消息
const clearError = () => {
  errorMessage.value = ''
}

// 组件卸载时清理资源
onUnmounted(() => {
  if (mediaRecorder && mediaRecorder.state !== 'inactive') {
    mediaRecorder.stop()
  }
  if (audioStream) {
    audioStream.getTracks().forEach(track => track.stop())
  }
  if (audioUrl.value) {
    URL.revokeObjectURL(audioUrl.value)
  }
})

// 组件挂载时检查设备状态
onMounted(() => {
  checkDeviceStatus()
})
</script>

<style scoped>
.voice-input-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  margin: 10px 0;
}

.voice-button {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 20px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  border-radius: 25px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 4px 15px rgba(102, 126, 234, 0.3);
}

.voice-button:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(102, 126, 234, 0.4);
}

.voice-button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
  transform: none;
}

.voice-button.recording {
  background: linear-gradient(135deg, #ff6b6b 0%, #ee5a24 100%);
  box-shadow: 0 4px 15px rgba(255, 107, 107, 0.3);
  animation: pulse 1.5s infinite;
}

.voice-icon {
  width: 20px;
  height: 20px;
}

.voice-text {
  font-size: 14px;
  font-weight: 500;
}

/* 录音状态指示器 */
.recording-indicator {
  display: flex;
  align-items: center;
  gap: 10px;
  color: #ff6b6b;
  font-size: 14px;
  font-weight: 500;
}

.pulse-ring {
  width: 12px;
  height: 12px;
  border: 2px solid #ff6b6b;
  border-radius: 50%;
  animation: pulse-ring 1.5s infinite;
}

@keyframes pulse {
  0%, 100% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.05);
  }
}

@keyframes pulse-ring {
  0% {
    transform: scale(0.8);
    opacity: 1;
  }
  100% {
    transform: scale(2);
    opacity: 0;
  }
}

/* 音频播放器 */
.audio-player {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  padding: 15px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 10px;
  width: 100%;
  max-width: 300px;
}

.audio-element {
  width: 100%;
  height: 40px;
}

.audio-actions {
  display: flex;
  gap: 10px;
}

.play-btn, .clear-btn {
  padding: 8px 16px;
  border: none;
  border-radius: 20px;
  font-size: 12px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.play-btn {
  background: #4CAF50;
  color: white;
}

.play-btn:hover:not(:disabled) {
  background: #45a049;
}

.play-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.clear-btn {
  background: #f44336;
  color: white;
}

.clear-btn:hover {
  background: #da190b;
}

/* 转写结果 */
.transcription-result {
  width: 100%;
  max-width: 300px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 10px;
  padding: 15px;
  color: white;
}

.result-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}

.result-label {
  font-weight: 500;
  font-size: 14px;
}

.clear-result-btn {
  background: none;
  border: none;
  color: rgba(255, 255, 255, 0.7);
  font-size: 18px;
  cursor: pointer;
  padding: 0;
  width: 20px;
  height: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.clear-result-btn:hover {
  color: white;
}

.result-text {
  font-size: 14px;
  line-height: 1.4;
  word-wrap: break-word;
}

/* 错误消息 */
.error-message {
  display: flex;
  align-items: center;
  gap: 10px;
  background: rgba(244, 67, 54, 0.9);
  color: white;
  padding: 10px 15px;
  border-radius: 8px;
  font-size: 14px;
  max-width: 300px;
}

.clear-error-btn {
  background: none;
  border: none;
  color: white;
  font-size: 16px;
  cursor: pointer;
  padding: 0;
  width: 18px;
  height: 18px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.clear-error-btn:hover {
  background: rgba(255, 255, 255, 0.2);
  border-radius: 50%;
}

/* 设备状态显示 */
.device-status {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 10px;
  padding: 10px 15px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 8px;
  font-size: 14px;
  color: #ff6b6b;
  border: 1px solid #ff6b6b;
}

.status-checking {
  color: #667eea;
  border-color: #667eea;
}

.status-unavailable .retry-btn {
  background: #667eea;
  color: white;
  padding: 5px 10px;
  border-radius: 5px;
  font-size: 12px;
  cursor: pointer;
  transition: background 0.3s ease;
}

.status-unavailable .retry-btn:hover {
  background: #5a67d8;
}

.device-help {
  margin: 10px 0;
  padding: 10px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 5px;
  font-size: 12px;
  line-height: 1.4;
}

.device-help p {
  margin: 5px 0;
}

.device-help ul {
  margin: 5px 0;
  padding-left: 20px;
}

.device-help li {
  margin: 3px 0;
}

/* iPad Safari 测试样式 */
.ipad-test-section {
  margin-top: 10px;
  padding: 10px 15px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 8px;
  border: 1px solid #ff6b6b;
  color: #ff6b6b;
  font-size: 14px;
  font-weight: 500;
  display: flex;
  align-items: center;
  gap: 10px;
}

.ipad-test-info {
  display: flex;
  align-items: center;
  gap: 10px;
}

.ipad-test-btn {
  background: #ff6b6b;
  color: white;
  padding: 5px 10px;
  border-radius: 5px;
  font-size: 12px;
  cursor: pointer;
  transition: background 0.3s ease;
}

.ipad-test-btn:hover {
  background: #ee5a24;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .voice-button {
    padding: 10px 16px;
    font-size: 13px;
  }
  
  .voice-icon {
    width: 18px;
    height: 18px;
  }
  
  .audio-player, .transcription-result {
    max-width: 100%;
  }
}
</style>
