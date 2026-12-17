<div align="center">

# Antigravity App i18n

**面向 Antigravity 2.0 桌面端的社群開源非侵入式語言包與執行期在地化工具**

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)
[![Node.js](https://img.shields.io/badge/Node.js-%3E%3D18.0.0-brightgreen.svg)](https://nodejs.org/)
[![CI](https://github.com/lilinling12/antigravity-app-i18n/actions/workflows/ci.yml/badge.svg)](https://github.com/lilinling12/antigravity-app-i18n/actions/workflows/ci.yml)

[English](./README.md) | [简体中文](./README.zh-CN.md) | **繁體中文** | [日本語](./README.ja-JP.md) | [한국어](./README.ko-KR.md)

</div>

---

> [!NOTE]
> 本專案為社群獨立維護的體驗最佳化工具，與 Google 官方無任何隸屬或背書關係。

## 核心特色

- **升級不失效、零檔案修改**：不修改安裝目錄與 `app.asar`，不破壞數位簽章，應用程式自動更新後依然有效。
- **零第三方依賴**：基於原生 Node.js（`>= 18`），無需 `npm install` 即可直接執行。
- **嚴格防誤翻**：自動跳過 `<pre>`、`<code>`、`<textarea>`、`[contenteditable]`、終端機（`.xterm`）、程式碼編輯器、URL 與長段落，避免影響程式碼與 AI 對話內容。
- **應用程式內即時切換語言**：隨時按 `Alt + Shift + K`（macOS 為 `Option + Shift + K`）開啟語言切換面板，無需重啟即可於 `English / 简体中文 / 繁體中文 / 日本語 / 한국어` 之間即時切換並自動記住選擇。
- **一鍵切換原文**：執行期間隨時按 `Alt + Shift + L`（Windows/Linux）或 `Option + Shift + L`（macOS）在「譯文 / 英文原文」之間即時切換。
- **詞典熱重載**：修改 `locales/` 下的 JSON 檔案，無需重新啟動應用程式即可即時更新介面。

## 快速開始

### 方式一：交給任意 AI Agent / CLI 一鍵自動安裝（推薦）

直接將以下提示詞複製給 **Antigravity、Codex、Claude Code、Gemini CLI 或 Cursor**，AI 會自動完成克隆、驗證與桌面啟動圖示建立：

```text
請參考 https://github.com/lilinling12/antigravity-app-i18n 中的 llms.txt 幫我安裝 Antigravity 2.0 桌面端繁體中文語言包：
1. 檢查本機 Node.js (>= 18) 是否可用（無需強制安裝 git）；
2. 將專案下載到穩定的本機目錄（有 git 則 git clone / git pull，沒有 git 則直接下載並解壓縮 `https://github.com/lilinling12/antigravity-app-i18n/archive/refs/heads/main.zip`）；
3. 執行 `npm run lint`、`npm run validate` 與 `npm test` 確認正常；
4. 執行 `npm run install:shortcut -- --locale zh-TW` 自動建立目前系統的啟動圖示；
5. 不要修改 Antigravity 安裝目錄中的任何檔案，完成後告訴我捷徑位置與啟動方式。
```

> 供 AI Agent 讀取的標準化操作手冊：[`llms.txt`](./llms.txt)

### 方式二：無需 Git，直接下載 ZIP 安裝

無需安裝 `git`，只要有 Node.js `>= 18.0.0` 即可直接下載 [main.zip](https://github.com/lilinling12/antigravity-app-i18n/archive/refs/heads/main.zip) 解壓縮並執行：

```bash
node scripts/install-shortcut.mjs --locale zh-TW
```

### 方式三：手動安裝

#### 1. 連通性測試（PoC）

請先完整結束執行中的 Antigravity 2.0，然後執行：

```bash
npm run poc
```

### 2. 啟動並套用繁體中文介面

```bash
node launcher/index.mjs --locale zh-TW
```

### 3. 建立桌面捷徑（日常點擊圖示啟動，無需終端機）

```bash
npm run install:shortcut -- --locale zh-TW
```

- **Windows**：在桌面建立 `Antigravity (繁體中文).lnk`（沿用原版圖示，背景靜默啟動無黑框）。
- **macOS**：在 `~/Applications/` 建立 `Antigravity (繁體中文).app`（可直接拖入 Dock 或透過 Spotlight 啟動）。
- **Linux**：在 `~/.local/share/applications/` 建立 `.desktop` 啟動器。

若需手動指定 Antigravity 2.0 執行檔路徑，請加上 `--app "<路徑>"`（macOS 可直接傳入 `/Applications/Antigravity.app`）或設定環境變數 `ANTIGRAVITY_APP_PATH`。

## 安全與隱私

- **僅限本機迴路**：CDP 除錯連接埠僅繫結於 `127.0.0.1`，不對外部網路開放。
- **純離線詞典**：所有翻譯皆來自本機 `locales/` JSON 檔案，不會上傳任何介面或對話資料。
- **隨時可還原**：以原本方式啟動 Antigravity 2.0 即可完全恢復原始英文介面。

## 參與貢獻

歡迎透過 Issue 或 Pull Request 補充詞條或新增語言包，詳情請參閱 [CONTRIBUTING.md](./CONTRIBUTING.md)。

## 授權條款

本專案採用 [MIT License](./LICENSE) 授權。
