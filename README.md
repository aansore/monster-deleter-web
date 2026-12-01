# 🦖 大将怪兽摧毁网页版 (MonsterDeleter Web)

参考 [531149627/MonsterDeleter](https://github.com/531149627/MonsterDeleter) 制作的纯静态网页版功能演示！  
完整使用原项目的透明序列帧动画与 BGM/语音/爆破音效，无需安装 Python 或打包 `.exe`，打开浏览器即可体验召唤“大将怪兽”一脚踢爆文件的快乐。

## ✨ 核心特性

- 🎯 **原版狙击瞄准界面**：复刻半透明 `选择界面` 暗幕、**「请选择你要摧毁的文件」** 提示与红色十字狙击准星，按 `Esc` 可随时取消。
- 🖱️ **模拟桌面 & 右键召唤**：支持右键任意文件选择 **「🦖 召唤大将怪兽摧毁」**、双击文件快速召唤、自由拖拽文件位置改变打击坐标。
- 🦖 **原版五段式序列帧演出（5×3 网格 / 8 FPS）**：
  1. `walk.webp`：嚣张大步走到目标文件前（OutQuad 缓动）
  2. `point.webp`：播放第 11–14 帧指着文件，弹出 **「喂，是这个吗？」** 气泡与 **「是的」** / **「嘤嘤嘤就是这个」** 选项
  3. `kick.webp` + `explosion.webp`：第 6 帧精确触发爆破、震屏与碎屑飞溅，将文件踢爆粉碎
  4. `leo.webp`：炫酷收招
  5. `fly.webp`：加速飞离退场（InQuad 缓动）
- 🔊 **原版视听音效**：内置优化后的原版 BGM、怪兽语音与爆破音效，支持一键静音切换。
- 🗑️ **安全回收站**：致敬原版 `send2trash` 机制，踢爆的文件会安全进入回收站，随时可单个或一键全部恢复。
- 📦 **零外部依赖**：纯原生 HTML / CSS / JavaScript，无需构建工具，开箱即可部署到 GitHub Pages。

## 📂 项目结构

```text
monster-deleter-web/
├── index.html                  # 主页面
├── css/
│   └── style.css               # 样式表（零外部 CDN 依赖，适配桌面与移动端）
├── js/
│   └── app.js                  # 模拟桌面、狙击模式、5×3 序列帧动画与音频控制
└── assets/
    ├── sprites/                # 原版透明序列帧与狙击背景（优化为 WebP）
    │   ├── walk.webp
    │   ├── point.webp
    │   ├── kick.webp
    │   ├── explosion.webp
    │   ├── leo.webp
    │   ├── fly.webp
    │   └── select_bg.webp
    └── audio/                  # 原版 BGM、语音与爆破音效（优化为 MP3）
        ├── bgm.mp3
        ├── voice.mp3
        └── explosion.mp3
```

## 🚀 本地运行

在项目根目录启动任意静态文件服务器即可：

```bash
# Python 3
python3 -m http.server 8080

# 或 Node.js
npx serve .
```

然后浏览器访问 `http://localhost:8080`。

## 🌐 部署到 GitHub Pages

1. 进入仓库 **Settings → Pages**。
2. 在 **Build and deployment** 中选择 **Deploy from a branch**，分支选 `main`，目录选 `/ (root)` 并保存。
3. 等待约 1 分钟即可通过 GitHub Pages 链接在线体验。

## 🙏 致谢

本项目灵感及全部序列帧图像、音频素材均来自开源项目 [531149627/MonsterDeleter](https://github.com/531149627/MonsterDeleter)，仅供娱乐与学习交流。
