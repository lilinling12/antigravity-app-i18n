<div align="center">

# Antigravity App i18n

**Antigravity 2.0 デスクトップ向け・非侵襲＆アップデート耐性のコミュニティ多言語化ツール**

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](../../LICENSE)
[![Node.js](https://img.shields.io/badge/Node.js-%3E%3D18.0.0-brightgreen.svg)](https://nodejs.org/)
[![CI](https://github.com/lilinling12/antigravity-app-i18n/actions/workflows/ci.yml/badge.svg)](https://github.com/lilinling12/antigravity-app-i18n/actions/workflows/ci.yml)

[English](../../README.md) | [简体中文](./README.zh-CN.md) | [繁體中文](./README.zh-TW.md) | **日本語** | [한국어](./README.ko-KR.md) | [Español](./README.es-ES.md) | [Français](./README.fr-FR.md) | [Deutsch](./README.de-DE.md)

</div>

---

> [!NOTE]
> 本プロジェクトはコミュニティが独立してメンテナンスする非公式ツールであり、Google とは提携していません。

## なぜこのプロジェクトなのか？

Antigravity 2.0 デスクトップは Electron アプリであり、自動アップデートごとにインストール先（`resources/app.asar`）が上書きされます。インストール済みファイルを直接書き換える方法はアップデートで消えてしまい、デジタル署名も破損します。

**Antigravity App i18n** は辞書と翻訳ロジックをインストールディレクトリの外に完全分離し、ローカルループバック（`127.0.0.1`）の Chrome DevTools Protocol 経由で軽量ランタイム翻訳エンジンを注入することで、**ファイル無改変・アップデート耐性**を実現します。

## 主な特徴

- **アップデートで消えない・ファイル無改変**：`app.asar` や署名済みバイナリを一切変更せず、アプリ更新後もそのまま動作します。
- **外部依存ゼロ**：標準 Node.js（`>= 18`）のみで動作し、`npm install` は不要です。
- **誤訳防止の安全な分離**：`<pre>`、`<code>`、`<textarea>`、`[contenteditable]`、ターミナル（`.xterm`）、エディター、URL、長文を自動的に除外し、コードや AI の応答を守ります。
- **アプリ内で即座に言語切替（コマンドパレット）**：`Alt + Shift + K`（macOS は `Option + Shift + K`）で検索＆キーボード操作（`↑↓` / `Enter` / `Esc`）対応の言語スイッチャーを開き、再起動なしで全 8 言語を即時切替・自動記憶できます。
- **ワンキー原文切替**：`Alt + Shift + L`（macOS は `Option + Shift + L`）でいつでも翻訳と英語原文を切り替えられます。
- **辞書のホットリロード**：`locales/` 配下の JSON を編集すると、アプリを再起動せずに即座に反映されます。
- **コミュニティ貢献しやすい設計**：機能別に分割された JSON 辞書、自動バリデーション、未翻訳キー収集ツール、CI チェックを完備しています。

## 対応言語

| ロケール | 言語 | 収録規模 | ステータス |
| :--- | :--- | :--- | :--- |
| `zh-CN` | 简体中文 (簡体字中国語) | 786 語句 + 70 正規表現 | アクティブ |
| `zh-TW` | 繁體中文 (繁体字中国語) | 786 語句 + 70 正規表現 | アクティブ |
| `ja-JP` | 日本語 | 786 語句 + 70 正規表現 | アクティブ |
| `ko-KR` | 한국어 (韓国語) | 786 語句 + 70 正規表現 | アクティブ |
| `es-ES` | Español (スペイン語) | 786 語句 + 70 正規表現 | アクティブ |
| `fr-FR` | Français (フランス語) | 786 語句 + 70 正規表現 | アクティブ |
| `de-DE` | Deutsch (ドイツ語) | 786 語句 + 70 正規表現 | アクティブ |

他の言語（`pt-BR`、`ru-RU`、`it-IT` など）の追加 PR も歓迎します。詳細は [CONTRIBUTING.md](../../CONTRIBUTING.md) をご覧ください。

## クイックスタート

### 方法 1：AI エージェント / CLI でワンプロンプト自動セットアップ（推奨）

以下を **Antigravity / Codex / Claude Code / Gemini CLI / Cursor** に貼り付けるだけで自動導入できます：

```text
https://github.com/lilinling12/antigravity-app-i18n の llms.txt に従って Antigravity 2.0 用の日本語パックを導入してください：
1. Node.js >= 18 が利用可能か確認する（git は任意）；
2. 安定したローカルフォルダーに取得する（git があれば git clone / git pull、なければ `https://github.com/lilinling12/antigravity-app-i18n/archive/refs/heads/main.zip` をダウンロードして展開）；
3. `npm run lint`、`npm run validate`、`npm test` を実行して検証する；
4. `npm run install:shortcut -- --locale ja-JP` を実行して日本語起動ショートカットを作成する；
5. Antigravity のインストールファイルは一切変更せず、作成場所と起動方法を案内する。
```

> AI エージェント向け仕様書：[`llms.txt`](../../llms.txt)

### 方法 2：Git 不要・ZIP から 1 行インストール

`git` は不要です。[Node.js](https://nodejs.org/) `>= 18.0.0` があれば [main.zip](https://github.com/lilinling12/antigravity-app-i18n/archive/refs/heads/main.zip) を手動展開して `node scripts/install-shortcut.mjs --locale ja-JP` を実行するか、以下の 1 行コマンドで導入できます：

**Windows (PowerShell):**
```powershell
irm https://github.com/lilinling12/antigravity-app-i18n/archive/refs/heads/main.zip -OutFile "$env:TEMP\agy-i18n.zip"; Expand-Archive "$env:TEMP\agy-i18n.zip" "$env:USERPROFILE\antigravity-app-i18n" -Force; node "$env:USERPROFILE\antigravity-app-i18n\antigravity-app-i18n-main\scripts\install-shortcut.mjs" --locale ja-JP
```

**macOS / Linux:**
```bash
curl -fsSL https://github.com/lilinling12/antigravity-app-i18n/archive/refs/heads/main.zip -o /tmp/agy-i18n.zip && unzip -qo /tmp/agy-i18n.zip -d "$HOME/antigravity-app-i18n" && node "$HOME/antigravity-app-i18n/antigravity-app-i18n-main/scripts/install-shortcut.mjs" --locale ja-JP
```

### 方法 3：手動セットアップと開発デバッグ

#### 前提条件

- [Node.js](https://nodejs.org/) `>= 18.0.0`
- Antigravity 2.0 デスクトップがインストール済みであること

#### 1. 接続チェック（PoC）

実行中の Antigravity 2.0 を完全に終了してから実行します：

```bash
npm run poc
```

実行ファイルが自動検出されない場合はパスを明示指定してください（macOS は `.app` バンドルを直接指定できます）：

```bash
# Windows
node launcher/index.mjs --poc --app "C:\Path\To\Antigravity.exe"

# macOS（.app 内の実行ファイルを自動解決）
node launcher/index.mjs --poc --app "/Applications/Antigravity.app"

# Linux
node launcher/index.mjs --poc --app "/usr/bin/antigravity"
```

#### 2. 多言語化を有効にして起動

```bash
# 日本語で起動
node launcher/index.mjs --locale ja-JP

# デフォルト（zh-CN）で起動
npm start
```

#### 3. デスクトップショートカットを作成（ターミナル不要で起動）

```bash
npm run install:shortcut -- --locale ja-JP
```

- **Windows**：デスクトップに `Antigravity (日本語).lnk` を作成（元アイコンを流用し、黒いコンソール画面なしでサイレント起動）。
- **macOS**：`~/Applications/Antigravity (日本語).app` を作成（Dock 追加や Spotlight 起動に対応）。
- **Linux**：`~/.local/share/applications/antigravity-i18n-ja-jp.desktop` を作成。

#### CLI オプション

| オプション | 環境変数 / デフォルト | 説明 |
| :--- | :--- | :--- |
| `--app <path>` | `ANTIGRAVITY_APP_PATH` | Antigravity 2.0 の実行ファイルパス（未指定時は自動検出） |
| `--locale <code>` | `zh-CN` | `locales/` 配下の対象言語コード |
| `--port <number>` | 空きポート自動割当 | ローカル `127.0.0.1` CDP ポート |
| `--poc` | `false` | 翻訳を注入せず CDP 接続のみ確認 |
| `--dev-collect` | `false` | 未翻訳の UI テキストを `missing-keys.json` へ自動収集 |

カスタムパスを永続化したい場合は、プロジェクトルートに `config.local.json`（git 管理外）を作成できます：

```json
{
  "appPath": "/Applications/Antigravity.app"
}
```

## アップデート後の辞書更新手順

1. 収集モードで起動：
   ```bash
   npm run dev:collect
   ```
2. サイドバー、設定画面、ダイアログなどを開くと、未翻訳の UI 語句が `missing-keys.json` に記録されます。
3. 未翻訳キーを抽出：
   ```bash
   npm run merge-missing -- ja-JP
   ```
4. 翻訳した語句を `locales/<locale>/*.json` に追記し、検証とテストを実行：
   ```bash
   npm run lint
   npm run validate
   npm test
   ```

## プロジェクト構成

```text
antigravity-app-i18n/
├── docs/
│   └── i18n/                     # 多言語 README（zh-CN/zh-TW/ja-JP/ko-KR/es-ES/fr-FR/de-DE）
├── locales/                      # モジュール分割された翻訳辞書（7 言語 100% 同期）
│   ├── zh-CN/
│   ├── zh-TW/
│   ├── ja-JP/
│   ├── ko-KR/
│   ├── es-ES/
│   ├── fr-FR/
│   └── de-DE/
├── runtime/
│   ├── core.js                   # ブラウザ・Node 共有の純粋関数コア（Single Source of Truth）
│   ├── core.mjs                  # ユニットテスト用 Node ESM ブリッジ
│   ├── picker-ui.js              # Command-Palette Shadow DOM 言語スイッチャー＆Toast
│   └── i18n-runtime.js           # DOM 監視＆ショートカットランタイム
├── launcher/
│   ├── index.mjs                 # クロスプラットフォームランチャー＆CDP 注入器
│   ├── resolve-app.mjs           # 実行ファイル＆macOS .app 自動解決
│   └── silent-win.vbs            # Windows サイレント起動ラッパー
├── scripts/
│   ├── install-shortcut.mjs      # OS 別ショートカット一括作成スクリプト
│   ├── validate-locales.mjs      # JSON・重複キー・正規表現・キャプチャ群検証
│   ├── lint.mjs                  # ゼロ依存構文＆フォーマットチェック
│   ├── test.mjs                  # クロスプラットフォームテストランナー
│   └── merge-missing.mjs         # 未翻訳キー抽出ヘルパー
├── test/                         # ゼロ依存ユニットテスト（node:test）
├── llms.txt                      # AI エージェント / CLI 向け標準仕様書
└── .github/                      # 3OS CI マトリクス・自動リリース・Dependabot・テンプレート
```

## セキュリティとプライバシー

- **ローカルループバック限定**：CDP ポートは `127.0.0.1` のみにバインドされ、外部ネットワークには一切公開されません。
- **完全オフライン**：すべての翻訳はローカルの `locales/` JSON のみを使用し、外部 API へのデータ送信は一切行いません。
- **いつでも復元可能**：通常どおり Antigravity 2.0 を起動するだけで、痕跡を残さず元の英語 UI に戻せます。

詳細は [SECURITY.md](../../SECURITY.md) を参照してください。

## よくある質問（FAQ）

### Antigravity 2.0 デスクトップを日本語化するにはどうすればよいですか？
`npm run install:shortcut -- --locale ja-JP`（または上記の Git 不要 1 行コマンド / AI プロンプト）でショートカットを作成し、起動中の Antigravity 2.0 を完全終了してから新しいアイコンで起動してください。実行中は `Alt + Shift + K`（macOS は `Option + Shift + K`）で再起動なしに言語を切り替えられます。

### Antigravity 2.0 のアップデート後に日本語化は消えますか？
消えません。`resources/app.asar` やインストール先ファイルを一切変更しないため、アップデート後もそのまま利用できます。

### コードやチャット内容が誤訳されたり、外部送信されたりしませんか？
されません。コードブロック、ターミナル、エディター、入力欄、URL は翻訳対象から自動除外されます。また 100% ローカルの JSON 辞書と `127.0.0.1` のみを使用するため、外部へのデータ送信はありません。

### アンインストールして元の英語に戻す方法は？
通常の Antigravity 2.0 アイコンから起動するだけで元の英語 UI に戻ります。このフォルダーと作成したショートカットを削除すれば痕跡なくアンインストールできます。

## コントリビューション

翻訳の改善や新言語の追加 PR を歓迎します！事前に [CONTRIBUTING.md](../../CONTRIBUTING.md) と [行動規範](../../CODE_OF_CONDUCT.md) をご確認ください。

## ライセンス

[MIT License](../../LICENSE)
