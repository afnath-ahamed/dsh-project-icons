# DSH Project Icons

为 DeepSeek Harness 工作区设置图标、颜色、表情符号或图片，同时保留原有侧栏。

**简体中文** · [English](https://github.com/afnath-ahamed/dsh-project-icons/blob/main/README.md)

[![GitHub 最新版本](https://img.shields.io/github/v/release/afnath-ahamed/dsh-project-icons?style=flat-square&label=release&color=e05d44)](https://github.com/afnath-ahamed/dsh-project-icons/releases/latest) [![npm 每月下载量](https://img.shields.io/npm/dm/dsh-project-icons?style=flat-square&logo=npm&label=downloads&color=4c1)](https://www.npmjs.com/package/dsh-project-icons) [![MIT 许可证](https://img.shields.io/badge/license-MIT-e05d44?style=flat-square)](https://github.com/afnath-ahamed/dsh-project-icons/blob/main/LICENSE) [![GitHub 讨论区](https://img.shields.io/badge/GitHub-discussions-0e8ac2?style=flat-square&logo=github)](https://github.com/afnath-ahamed/dsh-project-icons/discussions)

[网站](https://afnath-ahamed.github.io/dsh-project-icons/) · [安装](#快速开始) · [更新日志](https://github.com/afnath-ahamed/dsh-project-icons/blob/main/CHANGELOG.md) · [贡献指南](https://github.com/afnath-ahamed/dsh-project-icons/blob/main/CONTRIBUTING.md)

![DSH Project Icons 横幅，展示工作区图标自定义功能和安装路径](https://raw.githubusercontent.com/afnath-ahamed/dsh-project-icons/main/docs/readme-banner.webp)

**公开测试版** · 已在 Windows 桌面版 DeepSeek Harness `0.4.0-rc.1` 上验证。

---

## 概览

### 演示

![在自定义项目对话框中将工作区的文件夹图标换成青绿色火箭](https://raw.githubusercontent.com/afnath-ahamed/dsh-project-icons/main/docs/demo.gif)

演示在 DeepSeek Harness 网页版中录制。[观看项目图标自定义演示](https://raw.githubusercontent.com/afnath-ahamed/dsh-project-icons/main/docs/demo.gif)。

### 兼容性

| 环境 | 要求或测试情况 |
| --- | --- |
| Windows 桌面版 | 已在 DeepSeek Harness `0.4.0-rc.1` 上测试。 |
| 网页版 | 已在 Chromium 中测试 DeepSeek Harness `0.4.0-rc.1`。 |
| Linux | CI 使用 Playwright 在 Chromium 中测试 DeepSeek Harness `0.4.0-rc.1` 网页版，验证项目图标选择器能否正常工作，并确认重新加载页面后仍保留自定义图标。 |
| Windows 桌面版 | 已在 DeepSeek Harness `0.3.0-rc.2` 上测试，测试覆盖至插件版本 `0.2.9`。 |
| Windows 桌面版 | 已在 DeepSeek Harness `0.2.2-rc.5` 上测试，测试覆盖至插件版本 `0.2.7`。 |
| macOS | 尚未验证。 |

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

客户端构建产物约为 **273 KiB**。选择器每页显示 **72 个图标**或 **48 个表情符号**。以下为本地 Chromium 测试环境中强制重新计算样式与布局后得出的近似耗时。

| 操作 | 耗时 |
| --- | --- |
| 首次打开对话框 | 约 50 ms |
| 再次打开对话框 | 约 6 ms |
| 搜索输入 | 约 1–2 ms |
| 切换标签页 | 约 0.2–2 ms |

要复现测量结果，请在一个终端运行 `node tests/browser/server.mjs`，再在另一个终端运行 `node scripts/profile.mjs`。

### 测试

测试套件包含 22 项使用 Vitest 和 jsdom 的单元测试，以及 39 项通过 Playwright 在 Chromium 和 Firefox 中运行的浏览器测试。

[CI 工作流](https://github.com/afnath-ahamed/dsh-project-icons/blob/main/.github/workflows/ci.yml)会运行[网页版测试](https://github.com/afnath-ahamed/dsh-project-icons/blob/main/scripts/ci/real-app-check.mjs)，验证图标选择器能否打开、保存后是否只显示一个图标、重新加载页面后是否保留自定义图标，以及点击 **重置** 后是否恢复默认文件夹图标。

## 项目目录结构

```text
dsh-project-icons/
├── .github/                 # CI 工作流和议题模板
├── index.js                 # 宿主端入口（空实现）
├── client.js                # 构建生成的浏览器脚本
├── icon.svg                 # 插件图标
├── src/
│   ├── client.js            # 客户端入口和菜单图标注册
│   ├── integration.js       # 工作区菜单和侧栏集成
│   ├── picker.js            # 自定义项目对话框
│   ├── picker.css           # 对话框和侧栏样式
│   ├── icons.js             # 图标解码缓存和 SVG 渲染
│   ├── icon-catalog.js      # 自动生成的图标目录，包含 1,543 个 Lucide 图标
│   ├── render.js            # 图标、表情符号和图片渲染
│   └── storage.js           # 本地偏好设置及其导入和导出
├── scripts/
│   ├── analysis/            # 仓库分析和未使用文件检查
│   ├── ci/                  # Harness 集成检查
│   ├── build-icons.mjs      # 生成图标目录
│   ├── build-test-react.mjs # 生成 React 测试环境
│   ├── banner-to-png.mjs    # 转换横幅图片
│   ├── observer-cost.mjs    # 测量观察器的性能开销
│   └── profile.mjs          # 性能分析
├── locale/
│   ├── en.json              # 英语
│   └── zh.json              # 简体中文
├── docs/
│   ├── index.html           # 项目网站
│   ├── banner.svg
│   ├── banner.png
│   ├── logo.png
│   ├── readme-banner.webp
│   ├── demo.gif
│   └── picker.png
├── tests/
│   ├── browser/             # Playwright 测试
│   └── unit/                # Vitest 和 jsdom 测试
├── cordis.patch.yml         # Harness 插件注册
├── playwright.config.js
├── vitest.config.js
├── package-lock.json
└── package.json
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
