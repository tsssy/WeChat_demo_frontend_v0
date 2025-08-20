# 🔐 HTTPS设置指南 - 解决麦克风访问问题

## 🎯 问题说明

现代浏览器出于安全考虑，在HTTP环境下会拒绝麦克风访问，导致以下错误：
```
NotFoundError: Requested device not found
```

**根本原因**: HTTP协议限制导致浏览器拒绝麦克风访问

## 🚀 解决方案

### 方案1: 配置前端HTTPS (推荐)

#### 步骤1: 生成HTTPS证书
```bash
# 给脚本添加执行权限
chmod +x generate-https-cert.sh

# 生成HTTPS证书
./generate-https-cert.sh
```

#### 步骤2: 检查配置
```bash
# 检查HTTPS配置是否正确
npm run check:https
```

#### 步骤3: 启动开发服务器
```bash
# 启动HTTPS开发服务器
npm run dev
```

#### 步骤4: 访问应用
- 使用 `https://localhost:5173` 访问应用
- 首次访问时浏览器会显示安全警告
- 点击"高级" -> "继续访问"即可

### 方案2: 使用ngrok创建HTTPS隧道 (临时方案)

```bash
# 安装ngrok
npm install -g ngrok

# 为前端创建HTTPS隧道
ngrok http 5173

# 使用生成的HTTPS URL访问前端
```

### 方案3: 浏览器开发模式 (仅开发测试)

#### Chrome配置:
1. 访问 `chrome://flags/`
2. 搜索 "Insecure origins treated as secure"
3. 添加 `http://localhost:5173`
4. 重启浏览器

#### Firefox配置:
1. 访问 `about:config`
2. 搜索 `media.devices.insecure.enabled`
3. 设置为 `true`

## 🔍 验证步骤

### 1. 检查当前协议
在浏览器控制台运行：
```javascript
console.log('当前协议:', window.location.protocol);
console.log('当前URL:', window.location.href);
```

### 2. 检查媒体设备权限
```javascript
navigator.permissions.query({name: 'microphone'})
  .then(result => {
    console.log('麦克风权限状态:', result.state);
  })
  .catch(err => {
    console.log('权限查询失败:', err);
  });
```

### 3. 检查可用设备
```javascript
navigator.mediaDevices.enumerateDevices()
  .then(devices => {
    const audioDevices = devices.filter(device => device.kind === 'audioinput');
    console.log('音频输入设备:', audioDevices);
  })
  .catch(err => {
    console.log('设备枚举失败:', err);
  });
```

## 📱 移动端额外考虑

如果是移动设备，还需要检查：
- 系统设置中的麦克风权限
- 浏览器应用的麦克风权限
- 是否有其他应用占用麦克风

## 🎯 总结

**主要问题**: HTTP协议限制导致浏览器拒绝麦克风访问

**错误表现**: `NotFoundError: Requested device not found`

**解决方向**:
1. ✅ **配置前端HTTPS(最可靠)**
2. ⚠️ **使用ngrok隧道(临时方案)**
3. ⚠️ **浏览器开发模式(仅开发)**

**建议**: 为了生产环境的稳定性，强烈建议配置HTTPS支持。这是现代Web应用的标准要求，也是解决麦克风访问问题的最可靠方法。

你可以先尝试方案1 (配置HTTPS)，这是最根本的解决方案。

## 🚨 注意事项

1. **证书有效期**: 自签名证书有效期为365天，过期后需要重新生成
2. **浏览器兼容性**: 某些旧版本浏览器可能不支持自签名证书
3. **生产环境**: 生产环境应使用受信任的SSL证书
4. **安全警告**: 开发环境的安全警告是正常的，不影响功能使用

## 🔧 故障排除

### 证书生成失败
```bash
# 检查OpenSSL是否安装
openssl version

# 如果没有安装，请安装OpenSSL:
# macOS: brew install openssl
# Ubuntu: sudo apt-get install openssl
# Windows: 下载OpenSSL安装包
```

### 端口被占用
```bash
# 检查端口占用
lsof -i :5173

# 杀死占用进程
kill -9 <PID>
```

### 权限问题
```bash
# 确保脚本有执行权限
chmod +x generate-https-cert.sh
chmod +x check-https-setup.js
```

---

**版本**: v1.0.0  
**更新日期**: 2024年12月  
**维护者**: WeChat Demo 开发团队
