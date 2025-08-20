#!/bin/bash

# 生成更兼容的HTTPS开发证书
echo "🔐 正在生成兼容的HTTPS开发证书..."

# 创建证书目录
mkdir -p .cert

# 生成更兼容的自签名证书
openssl req -x509 -newkey rsa:2048 -keyout .cert/key.pem -out .cert/cert.pem -days 365 -nodes \
  -subj "/C=CN/ST=Beijing/L=Beijing/O=WeChatDemo/OU=Dev/CN=localhost" \
  -addext "subjectAltName=DNS:localhost,IP:127.0.0.1,IP:::1" \
  -addext "extendedKeyUsage=serverAuth,clientAuth" \
  -addext "basicConstraints=CA:FALSE"

if [ $? -eq 0 ]; then
    echo "✅ HTTPS证书生成成功！"
    echo "📁 证书文件位置: .cert/"
    echo ""
    echo "🚀 现在请按以下步骤操作："
    echo "1. 重启开发服务器: npm run dev"
    echo "2. 使用 https://localhost:5173 访问应用"
    echo "3. 如果仍有问题，尝试浏览器设置方案"
    echo ""
    echo "🔧 浏览器设置方案："
    echo "Chrome: chrome://flags/ -> 搜索 'Insecure origins' -> 添加 https://localhost:5173"
    echo "Firefox: about:config -> 搜索 'media.devices.insecure.enabled' -> 设置为 true"
else
    echo "❌ 证书生成失败！"
    echo "请确保已安装OpenSSL"
fi
