<div align="center">

# Antigravity App i18n

**面向 Antigravity 2.0 桌面端的社群開源非侵入式語言包與執行期在地化工具**

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](../../LICENSE)
[![Node.js](https://img.shields.io/badge/Node.js-%3E%3D18.0.0-brightgreen.svg)](https://nodejs.org/)
[![CI](https://github.com/lilinling12/antigravity-app-i18n/actions/workflows/ci.yml/badge.svg)](https://github.com/lilinling12/antigravity-app-i18n/actions/workflows/ci.yml)

[English](../../README.md) | [简体中文](./README.zh-CN.md) | **繁體中文** | [日本語](./README.ja-JP.md) | [한국어](./README.ko-KR.md) | [Español](./README.es-ES.md) | [Français](./README.fr-FR.md) | [Deutsch](./README.de-DE.md)

</div>

---

> [!NOTE]
> 本專案為社群獨立維護的體驗最佳化工具，與 Google 官方無任何隸屬或背書關係。

## 為什麼做這個專案？

Antigravity 2.0 桌面端是 Electron 應用程式，每次自動更新都會覆蓋安裝目錄（包括 `resources/app.asar`）。直接修改安裝目錄內的靜態檔案不僅升級即失效，還會破壞數位簽章。

**Antigravity App i18n** 將所有詞典與翻譯邏輯完全放在安裝目錄之外，透過本機迴路（`127.0.0.1`）的 Chrome DevTools Protocol 注入輕量級執行期翻譯引擎，實現**零改動安裝包、升級不失效**。

## 核心特色

- **升級不失效、零檔案修改**：不修改 `app.asar` 與任何簽章檔案，應用程式升級後依然有效。
- **零第三方依賴**：基於原生 Node.js（`>= 18`），無需 `npm install` 即可直接執行。
- **嚴格防誤翻**：自動跳過 `<pre>`、`<code>`、`<textarea>`、`[contenteditable]`、終端機（`.xterm`）、程式碼編輯器、URL 與長段落，避免影響程式碼與 AI 對話內容。
- **應用程式內即時切換語言（指令面板）**：隨時按 `Alt + Shift + K`（macOS 為 `Option + Shift + K`）開啟支援搜尋與鍵盤導覽（`↑↓` / `Enter` / `Esc`）的語言切換面板，無需重啟即可於 8 種語言間即時切換並自動記住選擇。
- **一鍵切換原文**：執行期間隨時按 `Alt + Shift + L`（Windows/Linux）或 `Option + Shift + L`（macOS）在「譯文 / 英文原文」之間即時切換。
- **詞典熱重載**：修改 `locales/` 下任意 JSON 檔案，無需重新啟動軟體即可即時生效。
- **便於社群協作**：依功能模組拆分詞典，配套自動化驗證、未命中詞條採集與 CI 檢查。

## 已支援語言

| 語言代碼 | 語言名稱 | 詞條規模 | 狀態 |
| :--- | :--- | :--- | :--- |
| `zh-CN` | 简体中文 | 786 精確 + 70 正規表示式 | 維護中 |
| `zh-TW` | 繁體中文 | 786 精確 + 70 正規表示式 | 維護中 |
| `ja-JP` | 日本語（日語） | 786 精確 + 70 正規表示式 | 維護中 |
| `ko-KR` | 한국어（韓語） | 786 精確 + 70 正規表示式 | 維護中 |
| `es-ES` | Español（西班牙語） | 786 精確 + 70 正規表示式 | 維護中 |
| `fr-FR` | Français（法語） | 786 精確 + 70 正規表示式 | 維護中 |
| `de-DE` | Deutsch（德語） | 786 精確 + 70 正規表示式 | 維護中 |

歡迎提交 PR 新增更多語言（如 `pt-BR`、`ru-RU`、`it-IT` 等），詳見 [CONTRIBUTING.md](../../CONTRIBUTING.md)。

## 快速開始

### 方式一：交給任意 AI Agent / CLI 一鍵自動安裝（推薦）

直接將以下提示詞複製給 **Antigravity、Codex、Claude Code、Gemini CLI 或 Cursor**，AI 會自動完成下載、驗證與無黑框桌面啟動圖示建立：

```text
請參考 https://github.com/lilinling12/antigravity-app-i18n 中的 llms.txt 幫我安裝 Antigravity 2.0 桌面端繁體中文語言包：
1. 檢查本機 Node.js (>= 18) 是否可用（無需強制安裝 git）；
2. 將專案下載到穩定的本機目錄（有 git 則 git clone / git pull，沒有 git 則直接下載並解壓縮 `https://github.com/lilinling12/antigravity-app-i18n/archive/refs/heads/main.zip`）；
3. 執行 `npm run lint`、`npm run validate` 與 `npm test` 確認正常；
4. 執行 `npm run install:shortcut -- --locale zh-TW` 自動建立目前系統的啟動圖示；
5. 不要修改 Antigravity 安裝目錄中的任何檔案，完成後告訴我捷徑位置與啟動方式。
```

> 供 AI Agent 讀取的標準化操作手冊：[`llms.txt`](../../llms.txt)

### 方式二：無需 Git，直接下載 ZIP 一鍵安裝

無需安裝 `git`，只要有 [Node.js](https://nodejs.org/) `>= 18.0.0` 即可。你可以直接下載 [main.zip](https://github.com/lilinling12/antigravity-app-i18n/archive/refs/heads/main.zip) 解壓縮後執行 `node scripts/install-shortcut.mjs --locale zh-TW`，或直接複製以下一行指令：

**Windows (PowerShell)：**
```powershell
irm https://github.com/lilinling12/antigravity-app-i18n/archive/refs/heads/main.zip -OutFile "$env:TEMP\agy-i18n.zip"; Expand-Archive "$env:TEMP\agy-i18n.zip" "$env:USERPROFILE\antigravity-app-i18n" -Force; node "$env:USERPROFILE\antigravity-app-i18n\antigravity-app-i18n-main\scripts\install-shortcut.mjs" --locale zh-TW
```

**macOS / Linux：**
```bash
curl -fsSL https://github.com/lilinling12/antigravity-app-i18n/archive/refs/heads/main.zip -o /tmp/agy-i18n.zip && unzip -qo /tmp/agy-i18n.zip -d "$HOME/antigravity-app-i18n" && node "$HOME/antigravity-app-i18n/antigravity-app-i18n-main/scripts/install-shortcut.mjs" --locale zh-TW
```

### 方式三：手動複製與開發除錯

#### 環境需求

- [Node.js](https://nodejs.org/) `>= 18.0.0`
- 已安裝 Antigravity 2.0 桌面端

#### 1. 1 分鐘連通性測試（PoC）

請先完整結束執行中的 Antigravity 2.0，然後執行：

```bash
npm run poc
```

若程式未能自動定位執行檔，請手動指定路徑（macOS 支援直接傳入 `.app` 目錄）：

```bash
# Windows
node launcher/index.mjs --poc --app "C:\Path\To\Antigravity.exe"

# macOS（自動解析 .app 內的執行檔）
node launcher/index.mjs --poc --app "/Applications/Antigravity.app"

# Linux
node launcher/index.mjs --poc --app "/usr/bin/antigravity"
```

#### 2. 啟動並套用在地化介面

```bash
# 啟用繁體中文（zh-TW）
node launcher/index.mjs --locale zh-TW

# 或使用預設簡體中文（zh-CN）
npm start
```

#### 3. 建立桌面捷徑（日常點擊圖示啟動，無需終端機）

```bash
npm run install:shortcut -- --locale zh-TW
```

- **Windows**：在桌面建立 `Antigravity (繁體中文).lnk`（沿用原版圖示，背景靜默啟動無黑框）。
- **macOS**：在 `~/Applications/` 建立 `Antigravity (繁體中文).app`（可直接拖入 Dock 或透過 Spotlight 啟動）。
- **Linux**：在 `~/.local/share/applications/` 建立標準 `.desktop` 啟動器。

#### 命令列參數

| 參數 | 環境變數 / 預設值 | 說明 |
| :--- | :--- | :--- |
| `--app <path>` | `ANTIGRAVITY_APP_PATH` | 手動指定 Antigravity 2.0 執行檔路徑（預設自動偵測） |
| `--locale <code>` | `zh-CN` | 指定 `locales/` 下的目標語言目錄 |
| `--port <number>` | 隨機空閒連接埠 | 本機 `127.0.0.1` CDP 連接埠 |
| `--poc` | `false` | 僅驗證 CDP 連通性，不注入翻譯 |
| `--dev-collect` | `false` | 開啟開發者模式，自動將未翻譯 UI 短文字寫入 `missing-keys.json` |

也可以在專案根目錄建立 `config.local.json`（已被 `.gitignore` 忽略）儲存自訂路徑：

```json
{
  "appPath": "C:\\Path\\To\\Antigravity.exe"
}
```

## 應用程式升級後增量更新詞典

1. 使用採集模式啟動：
   ```bash
   npm run dev:collect
   ```
2. 在介面中瀏覽側邊欄、設定頁、彈窗等區域，未命中的 UI 文案會自動記錄至 `missing-keys.json`。
3. 匯出待翻譯詞條：
   ```bash
   npm run merge-missing -- zh-TW
   ```
4. 將翻譯好的詞條整理至 `locales/<語言代碼>/*.json`，並執行驗證與測試：
   ```bash
   npm run lint
   npm run validate
   npm test
   ```

## 目錄結構

```text
antigravity-app-i18n/
├── docs/
│   └── i18n/                     # 多語言 README（zh-CN/zh-TW/ja-JP/ko-KR/es-ES/fr-FR/de-DE）
├── locales/                      # 依模組拆分的語言包詞典（7 套語言 100% 鍵對齊）
│   ├── zh-CN/
│   ├── zh-TW/
│   ├── ja-JP/
│   ├── ko-KR/
│   ├── es-ES/
│   ├── fr-FR/
│   └── de-DE/
├── runtime/
│   ├── core.js                   # 瀏覽器與 Node 共享純函式核心（單一資料來源）
│   ├── core.mjs                  # Node ESM 單元測試橋接模組
│   ├── picker-ui.js              # Command-Palette Shadow DOM 語言切換器與 Toast
│   └── i18n-runtime.js           # 渲染程序 DOM 監聽與快速鍵執行期
├── launcher/
│   ├── index.mjs                 # 跨平台啟動器與本機 CDP 注入器
│   ├── resolve-app.mjs           # 跨平台執行檔與 macOS .app 解析器
│   └── silent-win.vbs            # Windows 無黑框靜默啟動包裝器
├── scripts/
│   ├── install-shortcut.mjs      # 跨平台桌面捷徑一鍵安裝器
│   ├── validate-locales.mjs      # JSON、重複 key、正規表示式與捕獲組驗證
│   ├── lint.mjs                  # 零依賴語法與格式檢查
│   ├── test.mjs                  # 跨平台單元測試執行器
│   └── merge-missing.mjs         # 未命中詞條篩選匯出工具
├── test/                         # 零依賴單元測試（node:test）
├── llms.txt                      # 供 AI Agent / CLI 讀取的標準操作手冊
└── .github/                      # 三端 CI 矩陣、自動發布流、Dependabot 與範本
```

## 安全與隱私

- **僅限本機迴路**：CDP 除錯連接埠嚴格繫結於 `127.0.0.1`，絕不對區域網路或公網開放。
- **純離線詞典**：所有翻譯皆來自本機 `locales/` JSON 檔案，不會向任何外部 API 傳送介面或對話資料。
- **隨時可還原**：以原本方式啟動 Antigravity 2.0 即可完全恢復原始英文介面，不殘留任何檔案修改。

詳情請參閱 [SECURITY.md](../../SECURITY.md)。

## 常見問題（FAQ）

### Antigravity 2.0 桌面端要如何切換為繁體中文、日語或韓語？
執行 `npm run install:shortcut -- --locale zh-TW`（或使用免 Git 一行指令 / AI 一鍵安裝提示詞）建立桌面捷徑，先完整結束原版 Antigravity 2.0，再點擊新圖示啟動即可。執行期間隨時按 `Alt + Shift + K`（macOS 為 `Option + Shift + K`）可免重啟即時切換語言。

### Antigravity 2.0 自動更新後，翻譯會失效嗎？
不會。本專案不修改 `resources/app.asar` 與安裝目錄中的任何檔案，官方更新後依然有效。

### 會不會誤翻程式碼或上傳對話資料？
不會。引擎自動跳過程式碼區塊、終端機、編輯器、輸入框與 URL，僅翻譯 UI 殼層；所有詞典 100% 本機離線載入，連接埠僅繫結 `127.0.0.1`，不外傳任何資料。

### 如何解除安裝或恢復原始英文介面？
直接點擊原版 Antigravity 2.0 圖示啟動即可立即還原英文，刪除本資料夾與建立的捷徑即完成移除，無任何殘留。

## 參與貢獻

歡迎透過 Issue 或 Pull Request 補充詞條、功能或新增語言包！提交前請參閱 [CONTRIBUTING.md](../../CONTRIBUTING.md) 與 [行為準則](../../CODE_OF_CONDUCT.md)。

## 授權條款

本專案採用 [MIT License](../../LICENSE) 授權。
