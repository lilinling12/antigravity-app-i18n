# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.3.0] - 2026-12-17

### Added
- **Full Spanish (`es-ES`), French (`fr-FR`), and German (`de-DE`) language packs** (786 exact entries + 70 regex rules each, 100% key-aligned across all 7 languages).
- **8-language localized in-app switcher & Toast UI** (`en / zh-CN / zh-TW / ja-JP / ko-KR / es-ES / fr-FR / de-DE`) with automatic macOS (`Option`) / Windows & Linux (`Alt`) modifier labels.
- **GEO-optimized FAQ sections** across all 5 README files and expanded contributor governance (`CODEOWNERS`, new-language Issue form).

## [0.2.0] - 2026-12-17

### Added
- **In-app live language switcher** (`Alt+Shift+K` / `Option+Shift+K`): Shadow DOM modal for instant switching across `English`, `zh-CN`, `zh-TW`, `ja-JP`, and `ko-KR` without restarting, persisted in `localStorage`.
- **Full Japanese (`ja-JP`) and Korean (`ko-KR`) language packs** (786 exact entries + 70 regex rules each, 100% key-aligned with `zh-CN` and `zh-TW`).
- **Full Japanese and Korean documentation** (`README.ja-JP.md`, `README.ko-KR.md`) with unified 5-language switcher across all READMEs.
- **No-Git ZIP one-line installation** for Windows PowerShell and macOS/Linux.

## [0.1.0] - 2026-12-17

### Added
- **Zero-dependency cross-platform launcher & local CDP injector** (`launcher/index.mjs`, `launcher/resolve-app.mjs`), including automatic macOS `.app` bundle resolution and reload auto-re-injection.
- **Non-invasive runtime DOM translator** (`runtime/i18n-runtime.js`, `runtime/core.mjs`) with content-area isolation, live dictionary hot reload, and `Alt+Shift+L` / `Option+Shift+L` instant English toggle.
- **One-command desktop shortcut installer** (`scripts/install-shortcut.mjs`, `launcher/silent-win.vbs`) for Windows (silent no-console `.lnk`), macOS (`.app`), and Linux (`.desktop`).
- **Complete Simplified & Traditional Chinese dictionaries** (`zh-CN` and `zh-TW`, 100% key-aligned): **786 exact entries + 70 dynamic regex rules** covering sidebar, settings, voice mode, browser/cookie manager, shortcuts, marketplace, remote environments, diff review, and chat controls.
- **AI-First setup support**: `llms.txt` and one-prompt setup instructions for Antigravity, Codex, Claude Code, Gemini CLI, and Cursor.
- **Multi-language documentation & open-source governance**: `README.md`, `README.zh-CN.md`, `README.zh-TW.md`, `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, `SECURITY.md`, Issue/PR templates, Dependabot, and automated Release workflow.
- **Zero-dependency test & verification suite**: `npm run lint`, `npm run validate`, `npm test` (`node:test`) running across Ubuntu, macOS, and Windows on Node.js 18, 20, and 22.
