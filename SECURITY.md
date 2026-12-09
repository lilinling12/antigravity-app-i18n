# Security Policy / 安全策略

## Security Design Principles

1. **Loopback-Only CDP Binding**: The launcher only binds and connects to `127.0.0.1` on an ephemeral local port. Never expose the debugging port to `0.0.0.0` or external networks.
2. **100% Offline Localization**: All translations are loaded from local JSON files under `locales/`. This project never calls external translation APIs and never collects or transmits user code, chat logs, or credentials.
3. **No Binary Modification**: Antigravity installation files and `app.asar` are never modified.

## Reporting a Vulnerability

If you discover a security vulnerability (for example, a way for malicious UI content to inject arbitrary code via regex/dictionary handling or unsafe port binding), please **do not** open a public issue with exploit details.

Instead, please report it privately via GitHub Security Advisories on this repository so we can investigate and release a fix promptly.
