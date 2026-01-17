# ShowerMate v1

> 在你最没力气的时候，替你多走一步

## 🚀 10分钟部署指南

### 第一步：本地运行

```bash
# 安装依赖
npm install

# 启动开发服务器
npm run dev
```

打开 http://localhost:5173 查看效果

### 第二步：手机测试

1. 确保手机和电脑在同一 WiFi
2. 终端会显示类似 `Network: http://192.168.x.x:5173`
3. 手机浏览器打开这个地址
4. **关键**：点击浏览器菜单 → "添加到主屏幕"

### 第三步：部署上线（推荐 Vercel）

```bash
# 构建生产版本
npm run build

# 方式 A：Vercel CLI
npm i -g vercel
vercel

# 方式 B：GitHub + Vercel
# 1. 推送代码到 GitHub
# 2. vercel.com 导入项目
# 3. 自动部署
```

## 📁 项目结构

```
showermate-pwa/
├── public/
│   ├── manifest.json    # PWA 配置
│   ├── sw.js            # Service Worker
│   └── icons/           # App 图标（需要你自己加）
│       ├── icon-192.png
│       └── icon-512.png
├── src/
│   ├── App.jsx          # 主应用
│   ├── main.jsx         # 入口
│   ├── config.js        # 文案/音景配置（改文案改这里）
│   ├── audioEngine.js   # 音景引擎
│   └── analytics.js     # 数据采集
├── index.html
├── package.json
└── vite.config.js
```

## 🎵 添加真实音景

1. 准备 MP3 文件（推荐 15-30 秒循环音）
2. 放到 `public/audio/` 目录
3. 修改 `src/config.js` 中的 `soundscapes`

推荐免费音源：
- freesound.org
- pixabay.com/music

## 📊 查看数据

打开浏览器控制台，输入：

```javascript
// 查看所有会话
JSON.parse(localStorage.getItem('showermate_sessions'))

// 获取分析报告
// 1. 导入 analytics.js 中的 getAnalytics
// 2. 或直接在 App.jsx 中添加调试按钮
```

## 🎨 添加 App 图标

1. 准备 192x192 和 512x512 的 PNG 图标
2. 放到 `public/icons/` 目录
3. 图标建议：温暖的橙色调，简洁的水滴或月亮图案

## ✅ MVP 测试清单

- [ ] 手机能"添加到主屏幕"
- [ ] 全屏运行（没有浏览器地址栏）
- [ ] 音景能播放
- [ ] "再轻一点"能降低音量
- [ ] 完成后能收集反馈
- [ ] localStorage 有数据

## 🔮 下一步

1. **收集反馈**：给 3-5 个人用，问"哪一刻最不反感"
2. **分析数据**：看 `feedbackBreakdown` 哪个选项最多
3. **迭代文案**：根据反馈调整 `config.js` 中的话术

---

Made with 💛 for those who need a gentle push
