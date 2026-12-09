# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added
- Multi-language documentation (`README.md`, `README.zh-CN.md`, `README.zh-TW.md`).
- Traditional Chinese (`zh-TW`) locale dictionary.
- Open-source governance docs (`CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, `SECURITY.md`, `CHANGELOG.md`).
- GitHub Issue forms, PR template, and multi-version Node.js CI matrix.
- Zero-dependency unit tests using `node:test` and modular `runtime/core.mjs`.
- `.editorconfig` and `.gitattributes` for consistent cross-platform formatting.

## [0.1.0] - 2026-12-09

### Added
- Initial cross-platform zero-dependency launcher with local CDP injection (`launcher/index.mjs`).
- Runtime DOM translator with content-area isolation, hot reload, and `Alt+Shift+L` toggle (`runtime/i18n-runtime.js`).
- Initial Simplified Chinese (`zh-CN`) dictionary (80 exact entries and 5 regex rules).
- Locale validator (`scripts/validate-locales.mjs`) and missing-key extractor (`scripts/merge-missing.mjs`).
