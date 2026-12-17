<div align="center">

# Antigravity App i18n

**面向 Antigravity 2.0 桌面端的社区开源非侵入式语言包与运行时本地化工具**

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](../../LICENSE)
[![Node.js](https://img.shields.io/badge/Node.js-%3E%3D18.0.0-brightgreen.svg)](https://nodejs.org/)
[![CI](https://github.com/lilinling12/antigravity-app-i18n/actions/workflows/ci.yml/badge.svg)](https://github.com/lilinling12/antigravity-app-i18n/actions/workflows/ci.yml)

[English](../../README.md) | **简体中文** | [繁體中文](./README.zh-TW.md) | [日本語](./README.ja-JP.md) | [한국어](./README.ko-KR.md) | [Español](./README.es-ES.md) | [Français](./README.fr-FR.md) | [Deutsch](./README.de-DE.md)

</div>

---

> [!NOTE]
> 本项目为社区独立维护的体验优化工具，与 Google 官方无隶属或背书关系。

## 为什么做这个项目？

Antigravity 2.0 桌面端是 Electron 应用，每次自动更新都会覆盖安装目录（包括 `resources/app.asar`）。直接修改安装目录内的静态文件不仅升级即失效，还会破坏数字签名。

**Antigravity App i18n** 将所有词典与翻译逻辑完全放在安装目录之外，通过本地回环（`127.0.0.1`）的 Chrome DevTools Protocol 注入轻量级运行时翻译引擎，实现**零改动安装包、升级不掉**。

## 核心特点

- **升级不会掉、零文件改动**：不修改 `app.asar` 与任何签名文件，应用升级后依然生效。
- **零第三方依赖**：基于原生 Node.js（`>= 18`），无需 `npm install` 即可直接运行。
- **严防误翻**：自动跳过 `<pre>`、`<code>`、`<textarea>`、`[contenteditable]`、终端（`.xterm`）、代码编辑器、URL 与长段落，避免污染代码与 AI 对话内容。
- **应用内实时切换语言（命令面板）**：随时按 `Alt + Shift + K`（macOS 为 `Option + Shift + K`）呼出带搜索框和键盘导航（`↑↓` / `Enter` / `Esc`）的语言切换面板，无需重启即可在 8 种语言间瞬切并自动记住选择。
- **一键切换原文**：运行期间随时按 `Alt + Shift + L`（Windows/Linux）或 `Option + Shift + L`（macOS）在“译文 / 英文原文”之间实时切换。
- **词典热重载**：修改 `locales/` 下任意 JSON 文件，无需重启软件即可实时生效。
- **便于社区协作**：按功能模块拆分词典，配套自动化校验、未命中词条采集与 CI 检查。

## 已支持语言

| 语言代码 | 语言名称 | 词条规模 | 状态 |
| :--- | :--- | :--- | :--- |
| `zh-CN` | 简体中文 | 786 精确 + 70 正则 | 维护中 |
| `zh-TW` | 繁體中文 | 786 精确 + 70 正则 | 维护中 |
| `ja-JP` | 日本語（日语） | 786 精确 + 70 正则 | 维护中 |
| `ko-KR` | 한국어（韩语） | 786 精确 + 70 正则 | 维护中 |
| `es-ES` | Español（西班牙语） | 786 精确 + 70 正则 | 维护中 |
| `fr-FR` | Français（法语） | 786 精确 + 70 正则 | 维护中 |
| `de-DE` | Deutsch（德语） | 786 精确 + 70 正则 | 维护中 |

欢迎提交 PR 新增更多语言（如 `pt-BR`、`ru-RU`、`it-IT` 等），详见 [CONTRIBUTING.md](../../CONTRIBUTING.md)。

## 快速开始

### 方式一：发给任意 AI Agent / CLI 一键自动安装（推荐）

直接把下面这段提示词复制给 **Antigravity、Codex、Claude Code、Gemini CLI 或 Cursor**，AI 会自动帮你克隆仓库、校验环境并建好无黑框桌面快捷方式：

```text
请参考 https://github.com/lilinling12/antigravity-app-i18n 中的 llms.txt 帮我安装 Antigravity 2.0 桌面端中文语言包：
1. 检查本机 Node.js (>= 18) 是否可用（无需强制安装 git）；
2. 将项目下载到稳定的本地目录（有 git 则 git clone / git pull，没有 git 则直接下载并解压 `https://github.com/lilinling12/antigravity-app-i18n/archive/refs/heads/main.zip`）；
3. 运行 `npm run lint`、`npm run validate` 和 `npm test` 确认正常；
4. 运行 `npm run install:shortcut`（如需繁体中文请加 `-- --locale zh-TW`）自动创建当前系统的启动图标；
5. 不要修改 Antigravity 安装目录里的任何文件，完成后告诉我快捷方式位置和启动方法。
```

> 供 AI Agent 读取的标准化操作手册：[`llms.txt`](../../llms.txt)

### 方式二：无需 Git，直接下载 ZIP 一键安装

无需安装 `git`，只要有 [Node.js](https://nodejs.org/) `>= 18.0.0` 即可。你可以直接下载 [main.zip](https://github.com/lilinling12/antigravity-app-i18n/archive/refs/heads/main.zip) 解压后运行 `node scripts/install-shortcut.mjs`，或者直接复制下面一行命令：

**Windows (PowerShell)：**
```powershell
irm https://github.com/lilinling12/antigravity-app-i18n/archive/refs/heads/main.zip -OutFile "$env:TEMP\agy-i18n.zip"; Expand-Archive "$env:TEMP\agy-i18n.zip" "$env:USERPROFILE\antigravity-app-i18n" -Force; node "$env:USERPROFILE\antigravity-app-i18n\antigravity-app-i18n-main\scripts\install-shortcut.mjs"
```

**macOS / Linux：**
```bash
curl -fsSL https://github.com/lilinling12/antigravity-app-i18n/archive/refs/heads/main.zip -o /tmp/agy-i18n.zip && unzip -qo /tmp/agy-i18n.zip -d "$HOME/antigravity-app-i18n" && node "$HOME/antigravity-app-i18n/antigravity-app-i18n-main/scripts/install-shortcut.mjs"
```

### 方式三：手动克隆与开发调试

#### 环境要求

- [Node.js](https://nodejs.org/) `>= 18.0.0`
- 已安装 Antigravity 2.0 桌面端

### 1. 1 分钟连通性测试（PoC）

先完全退出正在运行的 Antigravity 2.0，然后执行：

```bash
npm run poc
```

如果程序未能自动定位到可执行文件，请手动指定路径（macOS 支持直接传入 `.app` 目录）：

```bash
# Windows
node launcher/index.mjs --poc --app "C:\Path\To\Antigravity.exe"

# macOS（自动解析 .app 内的可执行文件）
node launcher/index.mjs --poc --app "/Applications/Antigravity.app"

# Linux
node launcher/index.mjs --poc --app "/usr/bin/antigravity"
```

### 2. 启动并启用本地化界面

```bash
# 默认启用简体中文（zh-CN）
npm start

# 或指定其他语言包
node launcher/index.mjs --locale zh-TW
```

### 3. 创建桌面快捷方式（日常双击启动，无需终端）

一键创建原生启动图标，以后像原版软件一样直接双击打开：

```bash
# 默认创建简体中文图标
npm run install:shortcut

# 或创建繁体中文图标
npm run install:shortcut -- --locale zh-TW
```

- **Windows**：在桌面生成 `Antigravity (中文).lnk`（复用原版图标，静默启动无黑框）。
- **macOS**：在 `~/Applications/` 生成 `Antigravity (中文).app`（可拖入 Dock 或通过 Spotlight 启动）。
- **Linux**：在 `~/.local/share/applications/` 生成标准 `.desktop` 启动器条目。

### 命令行参数

| 参数 | 环境变量 / 默认值 | 说明 |
| :--- | :--- | :--- |
| `--app <path>` | `ANTIGRAVITY_APP_PATH` | 手动指定 Antigravity 2.0 可执行文件路径（默认自动探测） |
| `--locale <code>` | `zh-CN` | 指定 `locales/` 下的目标语言目录 |
| `--port <number>` | 随机空闲端口 | 本地 `127.0.0.1` CDP 端口 |
| `--poc` | `false` | 仅验证 CDP 连通性，不注入翻译 |
| `--dev-collect` | `false` | 开启开发者模式，自动将未翻译 UI 短文本写入 `missing-keys.json` |

也可以在项目根目录创建 `config.local.json`（已被 `.gitignore` 忽略）保存自定义路径：

```json
{
  "appPath": "C:\\Path\\To\\Antigravity.exe"
}
```

## 应用升级后增量更新词典

1. 使用采集模式启动：
   ```bash
   npm run dev:collect
   ```
2. 在界面中浏览侧边栏、设置页、弹窗等区域，未命中的 UI 文案会自动记录到 `missing-keys.json`。
3. 导出待翻译词条：
   ```bash
   npm run merge-missing -- zh-CN
   ```
4. 将翻译好的词条整理到 `locales/<语言代码>/*.json`，并运行校验与测试：
   ```bash
   npm run validate
   npm test
   ```

## 目录结构

```text
antigravity-app-i18n/
├── docs/
│   └── i18n/                     # 多语言 README（zh-CN/zh-TW/ja-JP/ko-KR/es-ES/fr-FR/de-DE）
├── locales/                      # 按模块拆分的语言包词典（7 套语言 100% 键对齐）
│   ├── zh-CN/
│   ├── zh-TW/
│   ├── ja-JP/
│   ├── ko-KR/
│   ├── es-ES/
│   ├── fr-FR/
│   └── de-DE/
├── runtime/
│   ├── core.js                   # 浏览器与 Node 共享纯函数核心（单一数据源）
│   ├── core.mjs                  # Node ESM 单元测试桥接模块
│   ├── picker-ui.js              # Command-Palette Shadow DOM 语言切换器与 Toast
│   └── i18n-runtime.js           # 渲染进程 DOM 监听与快捷键运行时
├── launcher/
│   ├── index.mjs                 # 跨平台启动器与本地 CDP 注入器
│   ├── resolve-app.mjs           # 跨平台可执行文件与 macOS .app 解析器
│   └── silent-win.vbs            # Windows 无黑框静默启动包装器
├── scripts/
│   ├── install-shortcut.mjs      # 跨平台桌面快捷方式一键安装器
│   ├── validate-locales.mjs      # JSON、重复 key、正则与捕获组校验
│   ├── lint.mjs                  # 零依赖语法与格式检查
│   ├── test.mjs                  # 跨平台单元测试运行器
│   └── merge-missing.mjs         # 未命中词条筛选导出工具
├── test/                         # 零依赖单元测试（node:test）
├── llms.txt                      # 供 AI Agent / CLI 读取的标准操作手册
└── .github/                      # 三端 CI 矩阵、自动发布流、Dependabot 与模板
```

## 安全与隐私说明

- **仅限本地回环**：CDP 调试端口严格绑定在 `127.0.0.1`，绝不暴露到局域网或公网。
- **纯离线词典**：所有翻译均来自本地 `locales/` JSON 文件，不会向任何外部服务发送界面或聊天数据。
- **随时可还原**：直接按原方式启动 Antigravity 2.0 即可完全恢复原始英文界面，不残留任何文件修改。

详情请阅读 [SECURITY.md](../../SECURITY.md)。

## 常见问题（FAQ）

### Antigravity 2.0 桌面端怎么设置中文、日语或韩语？
运行 `npm run install:shortcut`（或使用上面的免 Git 一行命令 / AI 一键安装提示词）生成桌面快捷方式，先完全退出原版 Antigravity 2.0，再双击新图标启动即可。运行中随时按 `Alt + Shift + K`（macOS 为 `Option + Shift + K`）可无需重启实时切换语言。

### Antigravity 2.0 官方自动更新后，中文汉化会掉吗？
不会。本项目绝不修改 `resources/app.asar` 或安装目录中的任何文件，官方升级后只需继续通过快捷方式启动即可保持汉化。

### 会不会把我的代码或聊天内容翻译乱？安全吗？
不会。翻译引擎自动跳过代码块、终端、编辑器、输入框、URL 与长段落，只翻译 UI 壳层；同时调试端口仅绑定本地 `127.0.0.1`，100% 使用本地离线 JSON 词典，绝不上传任何数据。

### 如何卸载或恢复原版英文界面？
直接从原版图标启动 Antigravity 2.0 即可立即恢复英文，删除本工具目录和生成的快捷方式即可彻底卸载，无任何残留。

## 参与贡献

欢迎通过 Issue 或 Pull Request 完善翻译与功能！提交前请阅读 [CONTRIBUTING.md](../../CONTRIBUTING.md) 和 [行为准则](../../CODE_OF_CONDUCT.md)。

## 开源协议

本项目基于 [MIT License](../../LICENSE) 开源。
