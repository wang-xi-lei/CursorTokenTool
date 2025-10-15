# 🚀 Cursor Token 获取器

一个功能强大的 Cursor Access Token 获取工具，提供 **Web 应用**和**浏览器扩展**两种使用方式。

## ✨ 功能特性

### 🌐 Web 应用版
- ✅ **现代化 UI** - 基于 Next.js 和 TailwindCSS 的精美界面
- ✅ **完整引导** - 详细的使用说明和操作步骤
- ✅ **自动保存** - Session Token 本地存储，无需重复输入
- ✅ **实时反馈** - 可视化状态显示和进度提示
- ✅ **一键复制** - 快速复制获取的 Access Token
- ✅ **书签工具** - 提供一键复制书签，快速获取 Session Token

### 🔌 浏览器扩展版
- ✅ **完全自动化** - 一键完成所有流程
- ✅ **自动读取 Cookie** - 无需手动复制 Session Token
- ✅ **自动授权** - 自动打开授权窗口并监听完成
- ✅ **智能轮询** - 自动获取 Access Token
- ✅ **实时进度** - 5步可视化进度显示
- ✅ **本地处理** - 所有数据仅在本地处理，完全安全

## 🛠️ 技术栈

- **前端框架**: Next.js 14 (App Router)
- **UI 框架**: React 18 + TypeScript
- **样式**: TailwindCSS + shadcn/ui
- **图标**: Lucide React
- **扩展**: Chrome Extension Manifest V3
- **构建工具**: Webpack 5

## 📦 项目结构

```
CursorTokenTool/
├── app/                    # Next.js 应用目录
│   ├── api/               # API 路由
│   │   └── cursor/        # Token 获取 API
│   ├── page.tsx           # 主页面
│   ├── layout.tsx         # 布局组件
│   └── globals.css        # 全局样式
├── components/            # React 组件
│   └── ui/               # UI 组件库 (shadcn/ui)
├── lib/                   # 工具函数
│   └── utils/            # 加密和工具函数
├── extension/             # 浏览器扩展源码
│   ├── manifest.json      # 扩展配置
│   ├── popup.ts           # 主逻辑
│   ├── background.ts      # 后台服务
│   ├── popup.html         # 弹窗界面
│   ├── icons/             # 扩展图标
│   └── webpack.config.js  # 构建配置
├── dist-extension/        # 扩展构建产物（git忽略）
├── public/                # 静态资源
│   └── bookmarklet.html   # 书签工具页面
└── package.json           # 项目配置
```

## 🚀 快速开始

### 1️⃣ 安装依赖

```bash
npm install
```

### 2️⃣ 使用 Web 应用

#### 开发模式

```bash
npm run dev
```

然后访问 [http://localhost:3000](http://localhost:3000)

#### 生产构建

```bash
npm run build
npm start
```

#### 使用步骤

1. **获取 Session Token**：
   - 访问 [cursor.com](https://cursor.com) 并登录
   - 使用以下任一方法获取 `WorkosCursorSessionToken`：
     
     **方法一（推荐）**：使用书签工具
     - 访问应用中的书签工具页面
     - 将书签拖拽到浏览器书签栏
     - 在 cursor.com 页面点击书签，一键复制
     
     **方法二**：手动获取
     - 按 F12 打开开发者工具
     - 进入 Application → Cookies → https://cursor.com
     - 找到 `WorkosCursorSessionToken`
     - 复制其值

2. **开始认证**：
   - 在输入框中粘贴 Session Token
   - 点击 "开始认证" 按钮
   - 在弹窗中点击 "Yes, Log In"

3. **获取 Token**：
   - 返回页面点击 "获取 Token"
   - 等待自动获取完成
   - 点击 "复制 Access Token"

### 3️⃣ 使用浏览器扩展

#### 构建扩展

```bash
npm run build:extension
```

构建产物会生成到 `dist-extension` 目录。

#### 安装到浏览器

1. 打开 Chrome 浏览器
2. 访问 `chrome://extensions/`
3. 打开右上角的 "开发者模式"
4. 点击 "加载已解压的扩展程序"
5. 选择项目中的 `dist-extension` 文件夹
6. 扩展安装完成！

#### 使用步骤

1. **准备工作**：
   - 访问 [cursor.com](https://cursor.com) 并登录

2. **一键获取**：
   - 点击浏览器工具栏中的扩展图标
   - 点击 "⚡ 一键自动获取 Token" 按钮
   - 在授权窗口中点击 "Yes, Log In"
   - 等待自动完成

3. **复制使用**：
   - 点击 "📋 复制 Access Token"
   - Token 已复制到剪贴板

## 🔧 开发说明

### 可用命令

```bash
# Web 应用
npm run dev              # 开发模式
npm run build            # 生产构建
npm start                # 启动生产服务器
npm run lint             # 代码检查

# 浏览器扩展
npm run build:extension  # 构建扩展
npm run dev:extension    # 监听模式构建
```

### 开发扩展

```bash
# 开发模式（文件变化自动重新构建）
npm run dev:extension
```

每次修改代码后：
1. 等待重新构建完成
2. 在 `chrome://extensions/` 页面点击扩展的 "重新加载" 按钮
3. 重新打开扩展测试

### 调试技巧

**Web 应用**：
- 使用浏览器开发者工具
- 查看网络请求和控制台输出

**浏览器扩展**：
1. 在扩展页面点击 "检查视图" → "popup.html"
2. 查看 Console 输出
3. 使用 `chrome.storage.local.get()` 查看存储数据

## 🔒 安全说明

- ✅ 所有数据仅在本地浏览器中处理
- ✅ 不会上传到任何第三方服务器
- ✅ Session Token 仅保存在本地存储
- ✅ 开源代码，可审计和验证

## 🌐 部署

### Vercel 部署（推荐）

1. Fork 本项目到你的 GitHub
2. 在 [Vercel](https://vercel.com) 导入项目
3. 自动部署完成

### 其他平台

支持所有支持 Next.js 的托管平台：
- Netlify
- Railway
- Cloudflare Pages
- 自建服务器

## 🎯 工作原理

```
┌─────────────────────────────────────────────┐
│ 1. 获取 Session Token (Cookie)             │
│    ↓                                        │
│ 2. 生成 PKCE 认证参数 (SHA-256)            │
│    ↓                                        │
│ 3. 打开授权窗口                             │
│    ↓                                        │
│ 4. 用户授权 (点击 Yes, Log In)             │
│    ↓                                        │
│ 5. 轮询获取 Access Token                   │
│    ↓                                        │
│ 6. 显示并复制 Token                         │
└─────────────────────────────────────────────┘
```

## 🐛 常见问题

### Web 应用

**Q: Session Token 从哪里获取？**  
A: 使用书签工具（推荐）或手动从浏览器开发者工具中的 Cookie 获取。

**Q: 轮询超时怎么办？**  
A: 确保在授权窗口中点击了 "Yes, Log In"，并检查网络连接。

**Q: Token 会保存吗？**  
A: Session Token 会保存在浏览器本地存储，Access Token 不会保存（每次获取新的）。

### 浏览器扩展

**Q: 找不到 Session Token？**  
A: 确保已访问 cursor.com 并登录，刷新页面确认登录状态。

**Q: 授权窗口打不开？**  
A: 检查浏览器是否阻止弹窗，在设置中允许弹窗。

**Q: 扩展无法加载？**  
A: 确保使用的是 Chrome 或基于 Chromium 的浏览器（Edge、Brave 等）。

## 📄 许可证

MIT License

## 🙏 致谢

- 基于 Cursor 官方认证流程实现
- 使用 [shadcn/ui](https://ui.shadcn.com/) 组件库
- 图标来自 [Lucide](https://lucide.dev/)

## 📮 反馈

如有问题或建议，欢迎提交 Issue 或 Pull Request！

---

**⚠️ 免责声明**: 本工具仅供学习和研究使用，请遵守 Cursor 服务条款。

