<div align="center">

# Antigravity App i18n

**Non-invasive, upgrade-safe community localization & language pack for Antigravity 2.0 Desktop**

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)
[![Node.js](https://img.shields.io/badge/Node.js-%3E%3D18.0.0-brightgreen.svg)](https://nodejs.org/)
[![CI](https://github.com/lilinling12/antigravity-app-i18n/actions/workflows/ci.yml/badge.svg)](https://github.com/lilinling12/antigravity-app-i18n/actions/workflows/ci.yml)

**English** | [简体中文](./docs/i18n/README.zh-CN.md) | [繁體中文](./docs/i18n/README.zh-TW.md) | [日本語](./docs/i18n/README.ja-JP.md) | [한국어](./docs/i18n/README.ko-KR.md) | [Español](./docs/i18n/README.es-ES.md) | [Français](./docs/i18n/README.fr-FR.md) | [Deutsch](./docs/i18n/README.de-DE.md)

</div>

---

> [!NOTE]
> This is an independent community-maintained project and is not affiliated with or endorsed by Google.

## Why This Project?

Antigravity 2.0 Desktop is an Electron application whose auto-updater replaces the installation directory (`resources/app.asar`) on every release. Directly patching installed files breaks on updates and invalidates code signatures.

**Antigravity App i18n** solves this by keeping all locale dictionaries and translation logic completely outside the installation directory, injecting a lightweight runtime translator over the local Chrome DevTools Protocol (`127.0.0.1`).

## Features

- **Upgrade-Safe & Zero File Modification**: Never touches `app.asar` or signed binaries. Survives every Antigravity update.
- **Zero External Dependencies**: Pure Node.js (`>= 18`), runs immediately without `npm install`.
- **Safe Content Isolation**: Automatically skips `<pre>`, `<code>`, `<textarea>`, `[contenteditable]`, terminals (`.xterm`), editors, URLs, and long paragraphs to avoid corrupting code or AI responses.
- **In-App Language Switcher (Command Palette)**: Press `Alt + Shift + K` (Windows/Linux) or `Option + Shift + K` (macOS) for a searchable, keyboard-navigable (`↑↓` / `Enter` / `Esc`) switcher across all 8 languages without restarting (persisted automatically).
- **Instant Toggle**: Press `Alt + Shift + L` (Windows/Linux) or `Option + Shift + L` (macOS) anytime to switch between translated UI and original English.
- **Hot Reload**: Edit files under `locales/` and see updates reflected live without restarting the app.
- **Contributor-Friendly**: Modular JSON dictionaries, automated validation, missing-key collector, and CI checks.

## Supported Locales

| Locale | Language | Coverage | Status |
| :--- | :--- | :--- | :--- |
| `zh-CN` | 简体中文 (Simplified Chinese) | 786 exact + 70 regex | Active |
| `zh-TW` | 繁體中文 (Traditional Chinese) | 786 exact + 70 regex | Active |
| `ja-JP` | 日本語 (Japanese) | 786 exact + 70 regex | Active |
| `ko-KR` | 한국어 (Korean) | 786 exact + 70 regex | Active |
| `es-ES` | Español (Spanish) | 786 exact + 70 regex | Active |
| `fr-FR` | Français (French) | 786 exact + 70 regex | Active |
| `de-DE` | Deutsch (German) | 786 exact + 70 regex | Active |

Want to add another language (e.g., `pt-BR`, `ru-RU`, `it-IT`)? See [CONTRIBUTING.md](./CONTRIBUTING.md).

## Quick Start

### Option A: One-Prompt Setup with Any AI Agent / CLI (Recommended)

Copy and paste the prompt below into **Antigravity**, **Codex**, **Claude Code**, **Gemini CLI**, or **Cursor** — the agent will automatically clone the repo, run verification checks, and create a silent desktop shortcut for your OS:

```text
Please install https://github.com/lilinling12/antigravity-app-i18n for me following its llms.txt guide:
1. Check that Node.js >= 18 is available (git is optional).
2. Download the repo to a stable local folder (use `git clone` / `git pull` if git is installed, otherwise download and extract `https://github.com/lilinling12/antigravity-app-i18n/archive/refs/heads/main.zip`).
3. Run `npm run lint`, `npm run validate`, and `npm test` to verify.
4. Run `npm run install:shortcut` (change to `-- --locale zh-TW` for Traditional Chinese) to create the native shortcut on my OS.
5. Do not modify any Antigravity installation files. Tell me where the shortcut was created and how to launch it.
```

> AI Agent spec file: [`llms.txt`](./llms.txt)

### Option B: One-Line Install Without Git (ZIP Download)

No `git` required — just [Node.js](https://nodejs.org/) `>= 18.0.0`. You can either manually download & unzip [main.zip](https://github.com/lilinling12/antigravity-app-i18n/archive/refs/heads/main.zip) and run `node scripts/install-shortcut.mjs`, or run one command:

**Windows (PowerShell):**
```powershell
irm https://github.com/lilinling12/antigravity-app-i18n/archive/refs/heads/main.zip -OutFile "$env:TEMP\agy-i18n.zip"; Expand-Archive "$env:TEMP\agy-i18n.zip" "$env:USERPROFILE\antigravity-app-i18n" -Force; node "$env:USERPROFILE\antigravity-app-i18n\antigravity-app-i18n-main\scripts\install-shortcut.mjs"
```

**macOS / Linux:**
```bash
curl -fsSL https://github.com/lilinling12/antigravity-app-i18n/archive/refs/heads/main.zip -o /tmp/agy-i18n.zip && unzip -qo /tmp/agy-i18n.zip -d "$HOME/antigravity-app-i18n" && node "$HOME/antigravity-app-i18n/antigravity-app-i18n-main/scripts/install-shortcut.mjs"
```

### Option C: Manual Setup (With Git)

#### Prerequisites

- [Node.js](https://nodejs.org/) `>= 18.0.0`
- Antigravity 2.0 Desktop installed

### 1. Run the Connectivity Check (PoC)

Fully quit any running Antigravity 2.0 instance first, then run:

```bash
npm run poc
```

If the executable cannot be auto-detected, pass its path explicitly (macOS accepts `.app` bundles directly):

```bash
# Windows
node launcher/index.mjs --poc --app "C:\Path\To\Antigravity.exe"

# macOS (.app bundle is automatically resolved)
node launcher/index.mjs --poc --app "/Applications/Antigravity.app"

# Linux
node launcher/index.mjs --poc --app "/usr/bin/antigravity"
```

### 2. Launch with Localization Enabled

```bash
# Default locale: zh-CN
npm start

# Or specify another locale
node launcher/index.mjs --locale zh-TW
```

### 3. Create a Desktop Shortcut (No Terminal Needed)

Create a native launcher shortcut so you can double-click an icon just like the original app:

```bash
# Default: zh-CN
npm run install:shortcut

# Or for Traditional Chinese
npm run install:shortcut -- --locale zh-TW
```

- **Windows**: Creates `Antigravity (中文).lnk` on your Desktop (runs silently with no console window, reusing the original app icon).
- **macOS**: Creates `~/Applications/Antigravity (中文).app` (can be pinned to the Dock or launched via Spotlight).
- **Linux**: Creates `~/.local/share/applications/antigravity-i18n-zh-cn.desktop`.

### CLI Options

| Flag | Environment / Default | Description |
| :--- | :--- | :--- |
| `--app <path>` | `ANTIGRAVITY_APP_PATH` | Path to the Antigravity 2.0 executable (auto-detected by default) |
| `--locale <code>` | `zh-CN` | Target locale directory under `locales/` |
| `--port <number>` | Random free port | Local `127.0.0.1` CDP port |
| `--poc` | `false` | Verify CDP connectivity without injecting translations |
| `--dev-collect` | `false` | Record untranslated UI strings into `missing-keys.json` |

You can also store a persistent custom app path in `config.local.json` (git-ignored):

```json
{
  "appPath": "C:\\Path\\To\\Antigravity.exe"
}
```

## Updating Dictionaries After App Upgrades

1. Launch in collector mode:
   ```bash
   npm run dev:collect
   ```
2. Navigate through menus, sidebars, settings, and dialogs. Untranslated UI labels are saved to `missing-keys.json`.
3. Extract untranslated keys for a locale:
   ```bash
   npm run merge-missing -- zh-CN
   ```
4. Move translated entries into the appropriate `locales/<locale>/*.json` file and validate:
   ```bash
   npm run validate
   npm test
   ```

## Project Structure

```text
antigravity-app-i18n/
├── docs/
│   └── i18n/                     # Localized README files (zh-CN/zh-TW/ja-JP/ko-KR/es-ES/fr-FR/de-DE)
├── locales/                      # Modular translation dictionaries (7 languages, 100% key-aligned)
│   ├── zh-CN/
│   ├── zh-TW/
│   ├── ja-JP/
│   ├── ko-KR/
│   ├── es-ES/
│   ├── fr-FR/
│   └── de-DE/
├── runtime/
│   ├── core.js                   # Shared pure core (browser + Node, single source of truth)
│   ├── core.mjs                  # Node ESM bridge for unit tests
│   ├── picker-ui.js              # Command-Palette Shadow DOM language switcher & toast UI
│   └── i18n-runtime.js           # DOM MutationObserver translator & hotkey runtime
├── launcher/
│   ├── index.mjs                 # Cross-platform launcher & local CDP injector
│   ├── resolve-app.mjs           # Executable & macOS .app bundle resolver
│   └── silent-win.vbs            # Windows silent launcher wrapper (no console window)
├── scripts/
│   ├── install-shortcut.mjs      # Cross-platform native shortcut installer
│   ├── validate-locales.mjs      # Schema, duplicate key, regex & capture-group validator
│   ├── lint.mjs                  # Zero-dependency syntax & formatting checker
│   ├── test.mjs                  # Cross-platform test runner
│   └── merge-missing.mjs         # Helper to extract new untranslated keys
├── test/                         # Zero-dependency Node.js test suite (node:test)
├── llms.txt                      # Standard setup & contribution guide for AI Agents / CLIs
└── .github/                      # 3-OS CI matrix, auto-release, Dependabot, Issue & PR templates
```

## Security & Privacy

- **Loopback Only**: The CDP port is strictly bound to `127.0.0.1` and never exposed to external interfaces.
- **100% Offline**: Translations come solely from local JSON files under `locales/`. No UI text, code, or chat data is ever sent over the network.
- **Fully Reversible**: Launch Antigravity normally at any time to restore the stock English UI with zero residue.

See [SECURITY.md](./SECURITY.md) for details.

## FAQ

### How do I change Antigravity 2.0 Desktop to Chinese, Japanese, or Korean?
Run `npm run install:shortcut` (or use the one-line ZIP install / AI agent prompt above), fully quit any running Antigravity 2.0 instance, and launch via the generated shortcut. Press `Alt + Shift + K` (`Option + Shift + K` on macOS) anytime to switch between `English`, `简体中文`, `繁體中文`, `日本語`, and `한국어` live without restarting.

### Will translations break after Antigravity 2.0 auto-updates?
No. Because this project never modifies `resources/app.asar` or any file in the installation directory, official updates cannot overwrite your language pack.

### Is it safe? Does it upload my code or chat messages?
Yes, it is 100% offline and loopback-only (`127.0.0.1`). All translations come from local JSON files under `locales/`, and code blocks, terminals, editors, and chat message content are isolated from translation.

### How do I uninstall or revert to stock English?
Simply launch Antigravity 2.0 from its original shortcut and delete this folder (plus the generated desktop shortcut). Zero residue is left in Antigravity's installation directory.

## Contributing

Contributions are welcome! Please read [CONTRIBUTING.md](./CONTRIBUTING.md) and our [Code of Conduct](./CODE_OF_CONDUCT.md) before submitting a Pull Request.

## License

Licensed under the [MIT License](./LICENSE).
