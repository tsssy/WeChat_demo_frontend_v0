#!/bin/bash

# 生成HTTPS开发证书脚本
# 用于解决麦克风访问问题

echo "🔐 正在生成HTTPS开发证书..."

# 创建证书目录
mkdir -p .cert

# 生成自签名证书
openssl req -x509 -newkey rsa:2048 -keyout .cert/key.pem -out .cert/cert.pem -days 365 -nodes -subj "/C=CN/ST=Beijing/L=Beijing/O=WeChatDemo/OU=Dev/CN=localhost"

if [ $? -eq 0 ]; then
    echo "✅ HTTPS证书生成成功！"
    echo "📁 证书文件位置: .cert/"
    echo "🔑 私钥文件: .cert/key.pem"
    echo "📜 证书文件: .cert/cert.pem"
    echo ""
    echo "🚀 现在可以启动开发服务器了:"
    echo "npm run dev"
    echo ""
    echo "⚠️  注意: 首次访问时浏览器会显示安全警告，点击'高级' -> '继续访问'即可"
else
    echo "❌ 证书生成失败！"
    echo "请确保已安装OpenSSL:"
    echo "  - macOS: brew install openssl"
    echo "  - Ubuntu: sudo apt-get install openssl"
    echo "  - Windows: 下载OpenSSL安装包"
fi
