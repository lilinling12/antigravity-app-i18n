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
5. Keep all locales 100% aligned on exact-key sets with `locales/zh-CN/` (enforced by `npm test`).
6. Keep terminology consistent (e.g., `Agent` -> `智能体`, `Sandbox` -> `沙盒`, `Workspace` -> `工作区` in `zh-CN`).

### Adding a New Language / 新增语言

1. Copy `locales/zh-CN/` to `locales/<your-locale>/` (using BCP 47 tags such as `es-ES`, `fr-FR`, `de-DE`, `ru-RU`).
2. Translate the values in all 7 JSON files.
3. Register the locale metadata and switcher UI strings in `runtime/picker-ui.js` (`LOCALE_META` and `PICKER_UI`).
4. Add the default shortcut name in `scripts/install-shortcut.mjs` (`getDefaultShortcutName`).
5. Update the "Supported Locales" table in `README.md` (and optionally add `docs/i18n/README.<locale>.md`).
6. Run full validation locally:
   ```bash
   npm run lint
   npm run validate
   npm test
   ```

## 2. Contributing Code / 贡献代码

- Keep the project **zero external runtime dependencies** (standard Node.js `>= 18` built-ins only).
- Never modify Antigravity installation files or send user data to external networks.
- Never commit `missing-keys.json` or `config.local.json`.
- Add or update unit tests under `test/` when changing translation, launcher, or filtering logic.
- Run all checks before opening a PR:
  ```bash
  npm run lint
  npm run validate
  npm test
  ```

## 3. Commit Convention / 提交规范

Please follow [Conventional Commits](https://www.conventionalcommits.org/):

- `feat(locales): ...` — Add new translations or a new language
- `fix(runtime): ...` — Fix mistranslations, switcher UI, or DOM isolation bugs
- `feat(launcher): ...` — Launcher or shortcut improvements
- `docs: ...` — Documentation updates
- `test: ...` — Test additions or fixes
- `chore: ...` — Tooling or CI maintenance

## 4. Release Process (Maintainers) / 发版流程（维护者）

1. Update `"version"` in `package.json` and document changes in `CHANGELOG.md`.
2. Run `npm run lint && npm run validate && npm test`.
3. Commit, tag, and push (`.github/workflows/release.yml` automatically verifies and publishes the GitHub Release):
   ```bash
   git tag -a vX.Y.Z -m "vX.Y.Z: release summary"
   git push origin main vX.Y.Z
   ```
