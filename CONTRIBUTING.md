# Contributing Guide / 贡献指南

Thank you for considering contributing to **Antigravity App i18n**!
感谢你愿意为 **Antigravity App i18n** 贡献翻译或代码！

## 1. Contributing Translations / 贡献翻译

Translations live under `locales/<locale-code>/` and are split by UI area to reduce merge conflicts:

- `common.json`: Common buttons, actions, and statuses
- `sidebar.json`: Left navigation sidebar, workspaces, and auxiliary pane titles
- `settings.json`: Global & project-level settings, voice, browser, and remote environments
- `chat.json`: Chat canvas controls, prompts, queues, and context menus
- `shortcuts.json`: Keyboard shortcuts & command palette action names
- `marketplace.json`: Plugin marketplace categories, skills, and MCP server UI
- `regex.json`: Dynamic strings with variables (e.g., counts, timers, or quotas)

### Rules for Locale Files / 词典规范

1. Use UTF-8 encoding with 2-space indentation and LF line endings.
2. Keep keys exact to the original English UI text (case-sensitive).
3. Do not duplicate the same key across multiple JSON files within the same locale.
4. For `regex.json`, ensure every capture group referenced in `replace` (`$1`, `$2`, ...) exists in `pattern`.
5. Keep terminology consistent (e.g., `Agent` -> `智能体`, `Sandbox` -> `沙盒`, `Workspace` -> `工作区` in `zh-CN`).

### Adding a New Language / 新增语言

1. Copy `locales/zh-CN/` to `locales/<your-locale>/` (using BCP 47 tags such as `ja-JP`, `ko-KR`, `fr-FR`).
2. Translate the values in each JSON file.
3. Update the "Supported Locales" table in `README.md` and `README.zh-CN.md`.
4. Run validation locally:
   ```bash
   npm run validate
   npm test
   ```

## 2. Contributing Code / 贡献代码

- Keep the project **zero external runtime dependencies** (standard Node.js `>= 18` built-ins only).
- Never modify Antigravity installation files or send user data to external networks.
- Add or update unit tests under `test/` when changing translation or filtering logic.
- Run all checks before opening a PR:
  ```bash
  npm run lint
  npm run validate
  npm test
  ```

## 3. Commit Convention / 提交规范

Please follow [Conventional Commits](https://www.conventionalcommits.org/):

- `feat(locales): ...` — Add new translations or a new language
- `fix(runtime): ...` — Fix mistranslations or DOM isolation bugs
- `docs: ...` — Documentation updates
- `test: ...` — Test additions or fixes
- `chore: ...` — Tooling or CI maintenance
