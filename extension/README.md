# Cursor Token 获取器 - Chrome 浏览器扩展

完全自动化的 Cursor Access Token 获取工具。

## ✨ 功能特性

- ✅ **完全自动化** - 一键完成所有流程
- ✅ **自动读取 Cookie** - 无需手动复制 Session Token
- ✅ **自动授权** - 自动打开授权窗口并监听完成
- ✅ **自动轮询** - 智能获取 Access Token
- ✅ **实时进度** - 5步可视化进度显示
- ✅ **一键复制** - 快速复制到剪贴板

## 🚀 安装步骤

### 1. 构建扩展

```bash
# 安装依赖
npm install

# 构建扩展
npm run build:extension
```

### 2. 加载到 Chrome

1. 打开 Chrome 浏览器
2. 访问 `chrome://extensions/`
3. 打开右上角的"开发者模式"
4. 点击"加载已解压的扩展程序"
5. 选择项目中的 `dist-extension` 文件夹
6. 扩展安装完成！

### 3. 生成图标（可选）

如果需要自定义图标，可以使用在线工具生成：

1. 访问 https://www.favicon-generator.org/
2. 上传一个图片或创建新图标
3. 下载 16x16、32x32、48x48、128x128 尺寸的 PNG
4. 重命名为 `icon16.png`、`icon32.png`、`icon48.png`、`icon128.png`
5. 放入 `extension/icons/` 目录
6. 重新构建扩展

或者使用提供的简单图标：

```bash
# 使用 SVG 转 PNG（需要安装 sharp）
npm install -D sharp
node extension/icons/create-simple-icons.js
```

## 📖 使用方法

### 完全自动化流程：

1. **准备工作**：
   - 访问 https://cursor.com 并登录账号
   - 确保已登录状态（有 Cookie）

2. **获取 Token**：
   - 点击浏览器工具栏中的扩展图标
   - 点击"⚡ 一键自动获取 Token"按钮
   - 等待自动完成以下步骤：
     - ✓ 自动读取 Session Token
     - ✓ 自动生成认证参数
     - ✓ 自动打开授权窗口
     - ✓ 等待您点击 "Yes, Log In"
     - ✓ 窗口关闭后自动获取 Token

3. **使用 Token**：
   - 点击"📋 复制 Access Token"
   - Token 已复制到剪贴板

### 整个过程只需要：
- ✅ 点击扩展图标
- ✅ 点击"一键自动获取"
- ✅ 在授权窗口点击"Yes, Log In"
- ✅ 完成！

## 🎯 工作原理

```
┌─────────────────────────────────────────────┐
│ 1. 自动读取 cursor.com 的 Cookie           │
│    ↓                                        │
│ 2. 生成 PKCE 认证参数 (SHA-256)            │
│    ↓                                        │
│ 3. 打开授权窗口                             │
│    ↓                                        │
│ 4. 监听窗口关闭（用户已授权）              │
│    ↓                                        │
│ 5. 自动轮询获取 Access Token               │
│    ↓                                        │
│ 6. 显示结果 + 一键复制                      │
└─────────────────────────────────────────────┘
```

## 📦 项目结构

```
extension/
├── manifest.json       # 扩展配置（Manifest V3）
├── popup.html          # 弹窗界面
├── popup.ts            # 主逻辑（自动化流程）
├── background.ts       # 后台服务
├── webpack.config.js   # 构建配置
├── icons/              # 扩展图标
│   ├── icon16.png
│   ├── icon32.png
│   ├── icon48.png
│   └── icon128.png
└── README.md          # 本文档
```

## 🔒 权限说明

扩展需要以下权限：

- `cookies` - 读取 cursor.com 的 Session Token
- `tabs` - 管理授权窗口
- `storage` - 保存上次获取的 Token（可选）
- `https://*.cursor.com/*` - 访问 Cursor 网站
- `https://api2.cursor.sh/*` - 调用认证 API

**隐私承诺**：所有数据仅在本地处理，不会上传到任何服务器。

## 🐛 故障排除

### 问题：找不到 Session Token
**解决**：
- 确保已访问 cursor.com 并登录
- 检查是否已登录（刷新页面确认）
- 清除浏览器缓存后重新登录

### 问题：授权窗口打不开
**解决**：
- 检查浏览器是否阻止弹窗
- 在 chrome://settings/content/popups 允许弹窗

### 问题：轮询超时
**解决**：
- 确保在授权窗口中点击了 "Yes, Log In"
- 检查网络连接
- 等待窗口自动关闭后再触发轮询

## 📝 开发说明

### 本地开发

```bash
# 安装依赖
npm install

# 开发模式（监听文件变化）
npm run dev:extension

# 生产构建
npm run build:extension
```

### 调试技巧

1. 在扩展页面点击"检查视图" → "popup.html"
2. 查看 Console 输出
3. 使用 `chrome.storage.local.get()` 查看存储的数据

## 📄 许可证

MIT License

## 🙏 致谢

基于原始 Tampermonkey 脚本改造，使用 Chrome Extension Manifest V3。
