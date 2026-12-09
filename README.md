# Antigravity App i18n

面向 **Antigravity 2.0 桌面端** 的社区开源语言包与运行时本地化工具（零依赖、非侵入、升级不掉）。

> [!NOTE]
> 本项目为社区维护的体验优化工具，非 Google 官方产品。

## 核心特点

- **升级不会掉**：不修改 Antigravity 安装目录与 `app.asar`，不破坏文件数字签名；所有词典与脚本独立存放，应用自动更新后依然生效。
- **零第三方依赖**：基于原生 Node.js（`>= 18`）实现，无需 `npm install` 即可直接运行。
- **严防误翻**：内置区域黑名单，自动跳过代码块（`pre` / `code`）、输入框、终端与聊天消息正文，仅翻译 UI 壳层。
- **一键切换原文**：运行期间可按 `Alt + Shift + L` 在“译文 / 英文原文”之间实时切换。
- **易于社区协作**：词典按模块拆分在 `locales/` 目录，并配有自动化校验与未命中词条采集工具。

## 目录结构

```text
antigravity-app-i18n/
├── locales/                      # 语言包词典（欢迎提 PR 补充）
│   └── zh-CN/
│       ├── common.json           # 通用按钮与状态
│       ├── sidebar.json          # 左侧边栏与导航
│       ├── settings.json         # 设置与权限项
│       ├── chat.json             # 对话区壳层与弹窗
│       └── regex.json            # 带变量的动态模板词典
├── runtime/
│   └── i18n-runtime.js           # 注入渲染进程的轻量 DOM 翻译引擎
├── launcher/
│   └── index.mjs                 # 跨平台启动器与本地 CDP 注入器
├── scripts/
│   ├── validate-locales.mjs      # 词典格式、重复 key 与占位符校验
│   └── merge-missing.mjs         # 将采集到的未翻译新词条合并进词典
└── .github/workflows/
    └── validate-locales.yml      # PR 自动校验工作流
```

## 快速开始

### 1. 先做 1 分钟连通性测试（PoC）

先完全退出正在运行的 Antigravity 2.0，然后运行：

```bash
npm run poc
```

如果程序自动定位失败，可通过环境变量或参数指定 Antigravity 可执行文件路径：

```bash
node launcher/index.mjs --poc --app "C:\Path\To\Antigravity.exe"
```

### 2. 正常启动并启用中文界面

```bash
npm start
```

支持的参数：
- `--app <path>`：手动指定 Antigravity 2.0 可执行文件路径（也可设置环境变量 `ANTIGRAVITY_APP_PATH`）
- `--locale <code >`：指定语言代码，默认 `zh-CN`
- `--port <number>`：指定本地 CDP 端口，默认自动分配空闲端口（仅绑定 `127.0.0.1`）
- `--dev-collect`：开启开发者采集模式，自动记录界面中尚未翻译的短英文文本

### 3. 版本升级后采集新词条

当 Antigravity 2.0 发布新版本并新增界面文案时：

1. 使用采集模式启动：`npm run dev:collect`
2. 在界面中浏览侧边栏、设置页、弹窗等区域，未命中的 UI 词条会自动写入 `missing-keys.json`
3. 运行合并脚本查看并整理待翻译项：

```bash
npm run merge-missing
```

4. 翻译完成后校验词典：

```bash
npm run validate
```

## 安全与隐私说明

- **仅限本地回环**：CDP 调试端口严格绑定在 `127.0.0.1`，不对外网或局域网开放。
- **纯离线词典**：所有翻译均来自本地 `locales/` JSON 文件，不会向任何外部 API 发送界面或聊天内容。
- **随时可还原**：直接按原方式启动 Antigravity 2.0 即可完全恢复原始英文界面，不残留任何安装包修改。

## 参与贡献

欢迎提交 PR 完善中文翻译或新增其他语言包（如 `zh-TW`、`ja-JP`）：

1. Fork 本仓库并修改或新增 `locales/<语言代码>/*.json`
2. 本地执行 `npm run validate` 确保无格式错误、重复 key 或占位符不匹配
3. 提交 Pull Request

## License

[MIT](./LICENSE)
