# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.1.0] - 2026-12-17

### Added
- **Zero-dependency cross-platform launcher & local CDP injector** (`launcher/index.mjs`, `launcher/resolve-app.mjs`), including automatic macOS `.app` bundle resolution and reload auto-re-injection.
- **Non-invasive runtime DOM translator** (`runtime/i18n-runtime.js`, `runtime/core.mjs`) with content-area isolation, live dictionary hot reload, and `Alt+Shift+L` / `Option+Shift+L` instant English toggle.
- **One-command desktop shortcut installer** (`scripts/install-shortcut.mjs`, `launcher/silent-win.vbs`) for Windows (silent no-console `.lnk`), macOS (`.app`), and Linux (`.desktop`).
- **Complete Simplified & Traditional Chinese dictionaries** (`zh-CN` and `zh-TW`, 100% key-aligned): **786 exact entries + 70 dynamic regex rules** covering sidebar, settings, voice mode, browser/cookie manager, shortcuts, marketplace, remote environments, diff review, and chat controls.
- **AI-First setup support**: `llms.txt` and one-prompt setup instructions for Antigravity, Codex, Claude Code, Gemini CLI, and Cursor.
- **Multi-language documentation & open-source governance**: `README.md`, `README.zh-CN.md`, `README.zh-TW.md`, `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, `SECURITY.md`, Issue/PR templates, Dependabot, and automated Release workflow.
- **Zero-dependency test & verification suite**: `npm run lint`, `npm run validate`, `npm test` (`node:test`) running across Ubuntu, macOS, and Windows on Node.js 18, 20, and 22.
