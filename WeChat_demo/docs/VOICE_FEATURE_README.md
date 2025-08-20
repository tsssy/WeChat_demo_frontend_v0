# 🎤 WeChat Demo 语音交互功能说明

## 概述

WeChat Demo 应用现已集成语音交互功能，用户可以通过语音与AI进行交互。该功能基于Whisper开源模型，支持多种音频格式，提供完整的语音转文字和AI回复体验。

## 🚀 主要特性

- **🎤 语音输入**: 支持实时录音和语音转文字
- **🤖 AI交互**: 语音转文字后自动与AI进行对话
- **📱 移动端优化**: 响应式设计，支持触摸操作
- **🔒 隐私保护**: 本地录音处理，数据安全
- **🌍 多语言支持**: 支持中文、英文等多种语言
- **⚡ 实时处理**: 录音完成后自动开始转写

## 📱 功能界面

### 1. 聊天页面集成
- 在聊天页面底部添加了语音输入组件
- 支持语音输入和文字输入两种方式
- 语音转写结果自动添加到聊天历史

### 2. 语音测试页面
- 专门的语音功能测试页面 (`/voice-test`)
- 可以测试语音服务的健康状态
- 提供完整的语音交互演示

## 🛠️ 技术实现

### 前端技术栈
- **Vue 3**: 使用Composition API
- **MediaRecorder API**: 浏览器原生录音功能
- **Web Audio API**: 音频处理和播放
- **Fetch API**: 与后端语音服务通信

### 核心组件
- `VoiceInput.vue`: 语音输入组件
- `VoiceTest.vue`: 语音测试页面
- 集成到 `Chat.vue`: 聊天页面的语音功能

### API接口
- `POST /api/v1/voice/chat`: 语音聊天（推荐）
- `POST /api/v1/voice/transcribe`: 语音转文字
- `GET /api/v1/voice/health`: 健康检查

## 📖 使用方法

### 1. 基本语音输入

#### 在聊天页面使用
1. 打开聊天页面 (`/chat`)
2. 点击底部的"语音输入"按钮开始录音
3. 说话完成后再次点击按钮停止录音
4. 系统自动开始语音转写
5. 转写完成后自动与AI进行对话
6. AI回复和总结会显示在聊天历史中

#### 在语音测试页面使用
1. 访问语音测试页面 (`/voice-test`)
2. 配置用户ID和性别
3. 使用语音输入组件进行测试
4. 查看详细的转写结果和AI回复

### 2. 语音输入操作流程

```
开始录音 → 说话 → 停止录音 → 自动转写 → AI回复 → 显示结果
```

### 3. 支持的音频格式
- **推荐格式**: WebM (Opus编码)
- **其他格式**: MP3, WAV, M4A, FLAC, OGG, AAC
- **采样率**: 16kHz (自动优化)
- **声道**: 单声道 (自动处理)

## ⚙️ 配置说明

### 用户配置
- **用户ID**: 必填，用于标识用户身份
- **性别**: 可选，影响AI回复的个性化程度
  - `neutral`: 中性 (默认)
  - `male`: 男性
  - `female`: 女性

### 环境配置
```javascript
// 在 .env 文件中配置
VITE_API_BASE_URL=https://your-backend-api.com
```

## 🔧 开发指南

### 1. 添加语音功能到其他页面

```vue
<template>
  <div>
    <VoiceInput
      :userId="userId"
      :gender="gender"
      @transcription-complete="handleTranscription"
      @voice-chat-complete="handleVoiceChat"
      @error="handleError"
    />
  </div>
</template>

<script setup>
import VoiceInput from '@/components/VoiceInput.vue'

const userId = ref(123)
const gender = ref('neutral')

const handleTranscription = (data) => {
  console.log('转写完成:', data.transcribedText)
}

const handleVoiceChat = (data) => {
  console.log('AI回复:', data.ai_response)
}

const handleError = (error) => {
  console.error('语音错误:', error)
}
</script>
```

### 2. 自定义语音输入组件

```vue
<template>
  <VoiceInput
    :userId="userId"
    :gender="gender"
    :disabled="isDisabled"
    @transcription-complete="onTranscriptionComplete"
    @voice-chat-complete="onVoiceChatComplete"
    @error="onError"
  />
</template>
```

### 3. 事件处理

#### 转写完成事件
```javascript
const onTranscriptionComplete = (data) => {
  // data.transcribedText - 转写的文字
  // data.confidence - 置信度
  // data.processingTime - 处理时间
}
```

#### 语音聊天完成事件
```javascript
const onVoiceChatComplete = (data) => {
  // data.transcribed_text - 转写的文字
  // data.ai_response - AI回复
  // data.summary - 对话总结
  // data.confidence - 置信度
  // data.processing_time - 总处理时间
}
```

#### 错误处理
```javascript
const onError = (error) => {
  // error.message - 错误信息
  console.error('语音输入错误:', error)
}
```

## 🎯 最佳实践

### 1. 录音质量优化
- 在安静环境中录音
- 保持适当的说话距离 (15-30cm)
- 避免背景噪音和回声

### 2. 用户体验优化
- 提供清晰的录音状态指示
- 显示录音时长和音量
- 支持录音预览和重新录制

### 3. 错误处理
- 处理麦克风权限被拒绝的情况
- 网络错误时的重试机制
- 用户友好的错误提示

## 🐛 故障排除

### 常见问题

#### 1. 无法访问麦克风
**症状**: 点击录音按钮后提示"无法访问麦克风"
**解决方案**:
- 检查浏览器是否允许麦克风权限
- 在浏览器设置中启用麦克风访问
- 确保没有其他应用占用麦克风

#### 2. 录音没有声音
**症状**: 录音完成后播放没有声音
**解决方案**:
- 检查系统音量设置
- 确认麦克风工作正常
- 尝试重新录音

#### 3. 转写失败
**症状**: 录音完成后转写失败
**解决方案**:
- 检查网络连接
- 确认后端语音服务正常运行
- 查看浏览器控制台错误信息

#### 4. 移动端兼容性问题
**症状**: 在移动设备上无法正常使用
**解决方案**:
- 使用HTTPS协议 (移动端要求)
- 确保浏览器支持MediaRecorder API
- 测试不同移动浏览器

### 调试技巧

#### 1. 查看控制台日志
```javascript
// 在浏览器控制台中查看详细日志
console.log('🎤 语音功能日志')
```

#### 2. 检查网络请求
- 打开浏览器开发者工具
- 查看Network标签页
- 确认语音API请求正常

#### 3. 测试音频设备
```javascript
// 测试麦克风权限
navigator.mediaDevices.getUserMedia({ audio: true })
  .then(stream => console.log('麦克风权限正常'))
  .catch(err => console.error('麦克风权限错误:', err))
```

## 📱 移动端适配

### 触摸优化
- 支持触摸手势操作
- 优化按钮大小和间距
- 响应式布局设计

### 性能优化
- 音频文件大小控制
- 网络请求优化
- 内存使用优化

## 🔮 未来计划

### 功能增强
- [ ] 语音识别实时反馈
- [ ] 多语言自动检测
- [ ] 语音情感分析
- [ ] 离线语音识别

### 性能优化
- [ ] WebAssembly加速
- [ ] 音频压缩优化
- [ ] 缓存机制优化

### 用户体验
- [ ] 语音命令支持
- [ ] 自定义唤醒词
- [ ] 语音合成回复

## 📞 技术支持

如果在使用过程中遇到问题，请：

1. 查看本文档的故障排除部分
2. 检查浏览器控制台错误信息
3. 确认后端语音服务状态
4. 在项目Issues中提交问题报告

## 📄 许可证

本语音功能遵循现有项目的许可证条款。

---

**注意**: 首次使用语音功能时，浏览器会请求麦克风权限，请允许访问以确保功能正常使用。

**版本**: v1.0.0  
**更新日期**: 2024年12月  
**维护者**: WeChat Demo 开发团队
