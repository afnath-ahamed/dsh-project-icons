<p align="center">
  <img src="https://raw.githubusercontent.com/afnath-ahamed/dsh-project-icons/main/docs/logo.png" width="96" height="96" alt="DSH Project Icons 图标">
</p>

<h1 align="center">DSH Project Icons</h1>

<p align="center">为每个 DeepSeek Harness 工作区设置独立的图标、颜色或图片。</p>

<p align="center">
  <a href="README.md">English</a> ·
  <a href="https://www.npmjs.com/package/dsh-project-icons">npm</a> ·
  <a href="https://afnath-ahamed.github.io/dsh-project-icons/">网站</a> ·
  <a href="CHANGELOG.md">更新日志</a> ·
  <a href="https://github.com/afnath-ahamed/dsh-project-icons/discussions">讨论</a>
</p>

**在 DeepSeek Harness 中安装：** 打开 **插件 → 添加插件**，输入 `dsh-project-icons`，安装后重启 Harness。

![演示：打开「自定义项目」，选择青绿色火箭图标并保存到侧栏](https://raw.githubusercontent.com/afnath-ahamed/dsh-project-icons/main/docs/demo.gif)

*使用插件的浏览器测试环境录制。* [查看自定义对话框的静态截图](https://raw.githubusercontent.com/afnath-ahamed/dsh-project-icons/main/docs/picker.png)。

DSH Project Icons 是一个小巧、离线的 DeepSeek Harness 侧栏插件。它保留原生侧栏，
只替换你自定义过的项目的文件夹图标，其余内容完全由 DSH 渲染。

> **状态：公开测试版。** 目前仅在 Windows 桌面版、DSH `0.2.2-rc.5` 上测试过，
> 其他版本和平台尚未验证。

## 功能

- **1,543 个内置图标**，支持搜索、同义词与分类，包含完整的 Lucide 图标集（已按图形去重合并别名）。
- **图标颜色**：40 个预设色块、系统取色器或十六进制颜色。
- **表情符号**作为项目图标。
- **自定义图片**（PNG、JPEG、WebP），在本机裁剪为正方形并保存为 64×64 缩略图，可选圆形裁剪。
- **收藏与最近使用**的图标。
- **导出 / 导入** JSON 设置。
- **简体中文与英文**，跟随 Harness 语言，也可手动切换。
- **离线且注重隐私**：不发送网络请求，不收集遥测，不读取对话内容。

## 安装

在 DeepSeek Harness 界面中：

1. 打开 **插件 → 添加插件**。
2. 输入 `dsh-project-icons`。
3. 安装并重启 Harness。

或在终端中：

```bash
dsh plugin --profile <配置名> add dsh-project-icons
```

也可以从本地目录安装：在 **添加插件** 中选择本仓库目录。

## 使用

1. 将鼠标移到侧栏中的项目上。
2. 打开 **⋯** 菜单。
3. 选择 **自定义项目**。
4. 选择图标、表情或图片，可选颜色。
5. 保存后立即生效。

点击“重置”可恢复系统默认文件夹图标。

## 兼容性

| 环境 | 状态 |
| --- | --- |
| DSH `0.2.2-rc.5`，Windows 桌面版 | ✅ 已测试 |
| DSH 网页版 | 尚未验证 |
| macOS / Linux | 尚未验证 |

如果未来 DSH 修改侧栏结构，插件会停止装饰无法识别的行，而不会干扰侧栏。

## 性能

以下数据在 Chromium 中测量，并强制触发布局，因此包含实际绘制耗时，而不只是排队 JavaScript 的时间：

| 操作 | 耗时 |
| --- | --- |
| 打开对话框（已预热） | 约 6 ms |
| 打开对话框（每个会话首次） | 约 50 ms |
| 搜索输入 | 约 1–2 ms |
| 切换图标 / 表情 / 图片标签 | 约 0.2–2 ms |
| 打包体积 273 KB；图标每页 72 个，表情每页 48 个 | |

`scripts/profile.mjs` 可在本地复现这些数据：

```bash
node tests/browser/server.mjs &
node scripts/profile.mjs
```

## 隐私

所有设置仅保存在浏览器的 `localStorage` 中。图片在本地缩放，不会上传。
详见 [PRIVACY.md](PRIVACY.md)。

## 开发

需要 Node.js 22+。

```bash
npm install
npm test              # 单元测试（Vitest + jsdom）
npm run build         # 使用 esbuild 打包 client.js
npx playwright install chromium
npm run test:browser  # 浏览器测试（Playwright）
```

图标目录由 Lucide 生成：

```bash
node scripts/build-icons.mjs
```

`client.js` 是构建产物；请修改 `src/` 后重新构建。

## 许可证

[MIT](LICENSE)。图标来自 [Lucide](https://lucide.dev)，其中部分源自 Feather。
许可详情见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)。

DSH Project Icons 是独立的社区插件，并非 DeepSeek 官方产品。
