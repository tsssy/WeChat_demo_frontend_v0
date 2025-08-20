#!/usr/bin/env node

// HTTPS配置检查脚本
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

// 获取当前文件的目录路径
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

console.log('🔍 检查HTTPS配置...\n');

// 检查证书文件
const certDir = '.cert';
const keyFile = path.join(certDir, 'key.pem');
const certFile = path.join(certDir, 'cert.pem');

console.log('📁 证书目录检查:');
if (fs.existsSync(certDir)) {
    console.log(`  ✅ 证书目录存在: ${certDir}`);
} else {
    console.log(`  ❌ 证书目录不存在: ${certDir}`);
    console.log('  请运行: chmod +x generate-https-cert.sh && ./generate-https-cert.sh');
    process.exit(1);
}

console.log('\n🔑 证书文件检查:');
if (fs.existsSync(keyFile)) {
    console.log(`  ✅ 私钥文件存在: ${keyFile}`);
} else {
    console.log(`  ❌ 私钥文件不存在: ${keyFile}`);
}

if (fs.existsSync(certFile)) {
    console.log(`  ✅ 证书文件存在: ${certFile}`);
} else {
    console.log(`  ❌ 证书文件不存在: ${certFile}`);
}

if (!fs.existsSync(keyFile) || !fs.existsSync(certFile)) {
    console.log('\n🚨 缺少证书文件！');
    console.log('请运行以下命令生成证书:');
    console.log('  chmod +x generate-https-cert.sh');
    console.log('  ./generate-https-cert.sh');
    process.exit(1);
}

// 检查Vite配置
console.log('\n⚙️  Vite配置检查:');
const viteConfigPath = 'vite.config.js';
if (fs.existsSync(viteConfigPath)) {
    const configContent = fs.readFileSync(viteConfigPath, 'utf8');
    if (configContent.includes('https:') && configContent.includes('fs.readFileSync')) {
        console.log('  ✅ Vite配置包含HTTPS设置');
    } else {
        console.log('  ❌ Vite配置缺少HTTPS设置');
        console.log('  请检查vite.config.js文件');
    }
} else {
    console.log(`  ❌ Vite配置文件不存在: ${viteConfigPath}`);
}

console.log('\n🎯 配置状态:');
if (fs.existsSync(keyFile) && fs.existsSync(certFile)) {
    console.log('  ✅ HTTPS配置完整，可以启动开发服务器');
    console.log('\n🚀 启动命令:');
    console.log('  npm run dev');
    console.log('\n⚠️  注意: 首次访问时浏览器会显示安全警告');
    console.log('  点击"高级" -> "继续访问"即可');
} else {
    console.log('  ❌ HTTPS配置不完整，请先生成证书');
}
