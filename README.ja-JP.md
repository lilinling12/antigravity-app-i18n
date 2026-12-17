<div align="center">

# Antigravity App i18n

**Antigravity 2.0 デスクトップ向け・非侵襲＆アップデート耐性のコミュニティ多言語化ツール**

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)
[![Node.js](https://img.shields.io/badge/Node.js-%3E%3D18.0.0-brightgreen.svg)](https://nodejs.org/)
[![CI](https://github.com/lilinling12/antigravity-app-i18n/actions/workflows/ci.yml/badge.svg)](https://github.com/lilinling12/antigravity-app-i18n/actions/workflows/ci.yml)

[English](./README.md) | [简体中文](./README.zh-CN.md) | [繁體中文](./README.zh-TW.md) | **日本語** | [한국어](./README.ko-KR.md)

</div>

---

> [!NOTE]
> 本プロジェクトはコミュニティが独立してメンテナンスする非公式ツールであり、Google とは提携していません。

## 主な特徴

- **アップデートで消えない・ファイル無改変**：インストール先や `app.asar` を一切変更せず、デジタル署名も維持します。
- **外部依存ゼロ**：標準 Node.js（`>= 18`）のみで動作し、`npm install` は不要です。
- **アプリ内で即座に言語切替**：`Alt + Shift + K`（macOS は `Option + Shift + K`）で言語スイッチャーを開き、再起動なしで `English / 简体中文 / 繁體中文 / 日本語 / 한국어` を即時切替・自動記憶できます。
- **ワンキー原文切替**：`Alt + Shift + L`（macOS は `Option + Shift + L`）でいつでも英語原文と翻訳を切り替えられます。
- **誤訳防止の安全な分離**：コードブロック（`<pre>` / `<code>`）、ターミナル、入力欄、URL、長文を自動的に除外します。

## クイックスタート

### 方法 1：AI エージェント / CLI でワンプロンプト自動セットアップ（推奨）

以下を **Antigravity / Codex / Claude Code / Gemini CLI / Cursor** に貼り付けるだけで自動導入できます：

```text
https://github.com/lilinling12/antigravity-app-i18n の llms.txt に従って Antigravity 2.0 用の日本語パックを導入してください：
1. Node.js >= 18 が利用可能か確認する（git は任意）；
2. 安定したローカルフォルダーに取得する（git があれば git clone / git pull、なければ main.zip をダウンロードして展開）；
3. `npm run lint`、`npm run validate`、`npm test` を実行して検証する；
4. `npm run install:shortcut -- --locale ja-JP` を実行して日本語起動ショートカットを作成する；
5. Antigravity のインストールファイルは一切変更せず、作成場所と起動方法を案内する。
```

> AI エージェント向け仕様書：[`llms.txt`](./llms.txt)

### 方法 2：Git 不要・ZIP から 1 行インストール

**Windows (PowerShell):**
```powershell
irm https://github.com/lilinling12/antigravity-app-i18n/archive/refs/heads/main.zip -OutFile "$env:TEMP\agy-i18n.zip"; Expand-Archive "$env:TEMP\agy-i18n.zip" "$env:USERPROFILE\antigravity-app-i18n" -Force; node "$env:USERPROFILE\antigravity-app-i18n\antigravity-app-i18n-main\scripts\install-shortcut.mjs" --locale ja-JP
```

**macOS / Linux:**
```bash
curl -fsSL https://github.com/lilinling12/antigravity-app-i18n/archive/refs/heads/main.zip -o /tmp/agy-i18n.zip && unzip -qo /tmp/agy-i18n.zip -d "$HOME/antigravity-app-i18n" && node "$HOME/antigravity-app-i18n/antigravity-app-i18n-main/scripts/install-shortcut.mjs" --locale ja-JP
```

## セキュリティとプライバシー

- **ローカルループバック限定**：CDP ポートは `127.0.0.1` のみにバインドされ、外部ネットワークには公開されません。
- **完全オフライン**：すべての翻訳はローカルの `locales/` JSON のみを使用し、外部 API へのデータ送信は一切行いません。

## ライセンス

[MIT License](./LICENSE)
