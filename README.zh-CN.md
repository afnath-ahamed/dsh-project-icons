<p align="center">
  <img src="https://raw.githubusercontent.com/afnath-ahamed/dsh-project-icons/main/docs/logo.png" width="112" height="112" alt="DSH Project Icons 图标">
</p>

<h1 align="center">DSH Project Icons</h1>

<p align="center">为 DeepSeek Harness 工作区设置图标、颜色、表情符号或图片，同时保留原有侧栏。</p>

<p align="center">
  <a href="https://github.com/afnath-ahamed/dsh-project-icons/blob/main/README.md">English</a> · <strong>简体中文</strong>
</p>

<p align="center">
  <a href="https://github.com/afnath-ahamed/dsh-project-icons/releases/latest"><img src="https://img.shields.io/github/v/release/afnath-ahamed/dsh-project-icons?style=flat-square&amp;label=release&amp;color=e05d44" alt="GitHub 最新版本"></a>
  <a href="https://www.npmjs.com/package/dsh-project-icons"><img src="https://img.shields.io/npm/dm/dsh-project-icons?style=flat-square&amp;logo=npm&amp;label=downloads&amp;color=4c1" alt="npm 每月下载量"></a>
  <a href="https://github.com/afnath-ahamed/dsh-project-icons/blob/main/LICENSE"><img src="https://img.shields.io/badge/license-MIT-e05d44?style=flat-square" alt="MIT 许可证"></a>
  <a href="https://github.com/afnath-ahamed/dsh-project-icons/discussions"><img src="https://img.shields.io/badge/GitHub-discussions-0e8ac2?style=flat-square&amp;logo=github" alt="GitHub 讨论区"></a>
</p>

<p align="center">
  <a href="https://afnath-ahamed.github.io/dsh-project-icons/">网站</a> ·
  <a href="#快速开始">安装</a> ·
  <a href="https://github.com/afnath-ahamed/dsh-project-icons/blob/main/CHANGELOG.md">更新日志</a> ·
  <a href="https://github.com/afnath-ahamed/dsh-project-icons/blob/main/CONTRIBUTING.md">贡献指南</a>
</p>

<p align="center">
  <img src="https://raw.githubusercontent.com/afnath-ahamed/dsh-project-icons/main/docs/readme-banner.webp" width="880" alt="DSH Project Icons 横幅，展示工作区图标自定义功能和安装路径">
</p>

**公开测试版** · 已在 Windows 桌面版 DeepSeek Harness `0.4.0-rc.1` 上验证。

---

## 概览

### 演示

<p align="center">
  <img src="https://raw.githubusercontent.com/afnath-ahamed/dsh-project-icons/main/docs/demo.gif" width="600" alt="在自定义项目对话框中将工作区的文件夹图标换成青绿色火箭">
</p>

<p align="center">
  演示使用插件的浏览器测试环境录制。<a href="https://raw.githubusercontent.com/afnath-ahamed/dsh-project-icons/main/docs/picker.png">查看自定义对话框的静态截图</a>。
</p>

### 兼容性

| 环境 | 状态 |
| --- | --- |
| Windows 桌面版 DeepSeek Harness `0.4.0-rc.1` | 已验证 |
| 浏览器版 DeepSeek Harness `0.4.0-rc.1`（Chromium） | 已验证 |
| Linux 上的 DeepSeek Harness `0.4.0-rc.1`（网页版，CI 自动验证） | 已验证 |
| Windows 桌面版 DeepSeek Harness `0.3.0-rc.2` | 已验证（插件 0.2.9 及更早） |
| Windows 桌面版 DeepSeek Harness `0.2.2-rc.5` | 已验证（插件 0.2.7 及更早） |
| macOS | 尚未验证 |

网页版验证在 CI 中运行：任务在 Linux 运行器上安装 Harness、安装本插件、启动
`dsh web`，并用 Playwright 操作侧边栏，确认菜单项、图标选择器、只渲染一个图标、
重新加载后仍然保留，以及重置后恢复文件夹图标。参见 `.github/workflows/ci.yml`
与 `scripts/ci/real-app-check.mjs`。

## 主要功能

- **1,543 个 Lucide 图标**，支持搜索、分类和同义词，已去除重复别名。
- **40 个预设色块**，另支持系统取色器和十六进制颜色值。
- **表情符号与自定义图片。** PNG、JPEG 和 WebP 图片在本机裁剪为正方形，并缩放为 64×64 缩略图，可选圆形裁剪。
- **收藏和最近使用的图标**，并支持以 JSON 格式导入和导出设置。
- **简体中文与英文。** 可以跟随 Harness 的语言设置，也可以手动切换。

## 开始使用

### 快速开始

1. 在 DeepSeek Harness 中打开 **插件 → 添加插件**。
2. 输入 `dsh-project-icons`，安装后重启 Harness。
3. 打开工作区的 **⋯** 菜单，选择 **自定义项目**。
4. 选择图标、颜色、表情符号或图片，然后点击 **保存**。

要恢复默认文件夹图标，请打开 **自定义项目**，点击 **重置**，再点击 **保存**。

### 从终端或本地目录安装

如果使用 Harness 命令行，请将 `PROFILE_NAME` 替换为你使用的配置名称。

```sh
dsh plugin --profile PROFILE_NAME add dsh-project-icons
```

如果要从本地安装，请在 **插件 → 添加插件** 中选择本仓库目录。

## 架构与性能

- **客户端产物：** 使用 `esbuild` 打包的压缩浏览器 IIFE（`client.js`，零运行时依赖；`index.js` 为刻意保留的宿主端空实现）。
- **DSH 集成：** 注册 `workspace` 右键菜单项并通过宿主 React 实例注入 `contextMenu.icon` 插槽，保持原有侧栏行结构不变。
- **测试覆盖：** 22 项单元测试（**Vitest + jsdom**）与 39 项浏览器测试（**Playwright**，覆盖 Chromium 与 Firefox）。

客户端构建产物约为 **273 KiB**。选择器每页显示 **72 个图标**或 **48 个表情符号**。以下为本地 Chromium 测试环境中强制重新计算样式与布局后得出的近似耗时。

| 操作 | 耗时 |
| --- | --- |
| 首次打开对话框 | 约 50 ms |
| 再次打开对话框 | 约 6 ms |
| 搜索输入 | 约 1–2 ms |
| 切换标签页 | 约 0.2–2 ms |

要复现测量结果，请在一个终端运行 `node tests/browser/server.mjs`，再在另一个终端运行 `node scripts/profile.mjs`。

## 项目目录结构

```text
dsh-project-icons/
├── src/
│   ├── client.js          # 客户端入口与 contextMenu.icon 插槽注册
│   ├── integration.js     # 工作区菜单项、行装饰与 MutationObserver
│   ├── picker.js          # 自定义项目对话框（图标、表情、图片、收藏、多语言）
│   ├── picker.css         # 对话框样式与隐藏原生文件夹图标的 CSS 规则
│   ├── icons.js           # 紧凑图标目录解码器与记忆化渲染器
│   ├── icon-catalog.js    # 生成的 1,543 个 Lucide 图标目录
│   ├── render.js          # 将图标 / 表情 / 图片 / 默认样式渲染为 DOM 节点
│   └── storage.js         # localStorage 状态、默认值与 JSON 导入导出
├── tests/
│   ├── unit/              # Vitest + jsdom 单元测试
│   └── browser/           # Playwright 端到端、选择器与构建产物测试（Chromium + Firefox）
├── scripts/               # 图标构建、React 测试环境、性能分析与死文件检查
├── docs/                  # GitHub Pages 网站、图标、横幅、演示 GIF 与截图
├── index.js               # 宿主端插件入口（空实现）
├── client.js              # 生成的 esbuild 浏览器构建产物
├── cordis.patch.yml       # `dsh plugin add` 自动配置补丁
└── package.json           # 包元数据、engines.dsh 兼容范围与脚本
```

## 隐私与安全

插件离线运行，将外观设置保存在浏览器的 `localStorage` 中。图片在本机缩放，插件不发送遥测数据，也不访问对话内容。详见[隐私说明](https://github.com/afnath-ahamed/dsh-project-icons/blob/main/PRIVACY.md)。

### 帮助与贡献

- [报告问题或建议功能](https://github.com/afnath-ahamed/dsh-project-icons/issues/new/choose)。
- [到讨论区提问](https://github.com/afnath-ahamed/dsh-project-icons/discussions)。
- [查看贡献指南](https://github.com/afnath-ahamed/dsh-project-icons/blob/main/CONTRIBUTING.md)，了解环境配置、构建和测试。
- [私下报告安全问题](https://github.com/afnath-ahamed/dsh-project-icons/security/policy)。

## 许可证

[MIT](https://github.com/afnath-ahamed/dsh-project-icons/blob/main/LICENSE)。图标来自 [Lucide](https://lucide.dev)，其中部分源自 Feather。详见[第三方许可声明](https://github.com/afnath-ahamed/dsh-project-icons/blob/main/THIRD_PARTY_NOTICES.md)。

DSH Project Icons 是由社区独立维护的插件。
