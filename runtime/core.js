/**
 * Antigravity App i18n · 共享纯函数核心（Single Source of Truth）
 *
 * 同时用于：
 * - Electron/浏览器渲染进程（通过 window.__ANTIGRAVITY_I18N_CORE__ 挂载）
 * - Node.js 单元测试（通过 runtime/core.mjs 直接加载同一份代码）
 */
(function initAntigravityI18nCore(globalScope) {
  const MAX_TEXT_LENGTH = 120;
  const FILE_NAME_RE =
    /^(?:\.[\w.-]+|[\w.-]+\.(?:js|mjs|cjs|ts|tsx|jsx|json|md|mdx|txt|html|htm|css|scss|less|py|java|kt|go|rs|rb|php|sh|bash|zsh|ps1|bat|cmd|vbs|yml|yaml|toml|ini|cfg|conf|xml|svg|png|jpg|jpeg|gif|webp|ico|pdf|zip|tar|gz|lock|log|env|sql|c|cpp|cc|h|hpp|cs|swift|vue|svelte|astro|dockerfile))$/i;
  const RELATIVE_PATH_RE = /^[\w.@~-]+(?:[\\/][\w.@~-]+)+$/;

  function looksLikeNonUiText(text) {
    if (!text) return true;
    if (text.length > MAX_TEXT_LENGTH) return true;
    if (!/[A-Za-z]/.test(text)) return true;
    if (/^(https?:\/\/|file:\/\/|[A-Za-z]:\\|\/[\w.-]+\/)/.test(text)) return true;
    if (FILE_NAME_RE.test(text)) return true;
    if (RELATIVE_PATH_RE.test(text)) return true;
    return false;
  }

  function compileRegexRules(rules = []) {
    return (rules || [])
      .map((item) => {
        try {
          return {
            pattern: new RegExp(item.pattern, item.flags || ''),
            replace: item.replace,
          };
        } catch {
          return null;
        }
      })
      .filter(Boolean);
  }

  function translateText(raw, { exactMap, regexRules = [], onMissing } = {}) {
    if (typeof raw !== 'string') return null;

    const leading = raw.match(/^\s*/)?.[0] ?? '';
    const trailing = raw.match(/\s*$/)?.[0] ?? '';
    const core = raw.trim();

    if (looksLikeNonUiText(core)) return null;

    if (exactMap && exactMap.has(core)) {
      return leading + exactMap.get(core) + trailing;
    }

    for (const rule of regexRules) {
      if (rule.pattern.test(core)) {
        const replaced = core.replace(rule.pattern, rule.replace);
        if (replaced !== core) {
          return leading + replaced + trailing;
        }
      }
    }

    if (typeof onMissing === 'function') {
      onMissing(core);
    }
    return null;
  }

  function filterLocaleCodes(codes, query, metaMap = {}) {
    const q = (query || '').trim().toLowerCase();
    if (!q) return [...codes];
    return codes.filter((code) => {
      const meta = metaMap[code] || { native: code, english: '' };
      return (
        code.toLowerCase().includes(q) ||
        (meta.native || '').toLowerCase().includes(q) ||
        (meta.english || '').toLowerCase().includes(q)
      );
    });
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
      .replaceAll("'", '&#39;');
  }

  function isMonospaceFontFamily(fontFamily) {
    if (!fontFamily || typeof fontFamily !== 'string') return false;
    return /\b(monospace|ui-monospace|consolas|menlo|monaco|courier|fira\s*code|jetbrains\s*mono|source\s*code|roboto\s*mono|cascadia|sf\s*mono|inconsolata|hack|ubuntu\s*mono)\b/i.test(
      fontFamily
    );
  }

  const FILE_CONTENT_ROOT_LABELS = new Set(['File Viewer', 'Review Changes', 'Code Preview']);
  const FILE_CONTENT_HEADER_LABELS = new Set(['File Viewer header', 'Review header']);
  const STRICT_USER_DATA_LABELS = new Set([
    'File path breadcrumbs',
    'Edit title',
    'Edits the conversation title',
    'Conversation Name',
    'Edit project name',
    'Project Name',
  ]);
  const STRICT_USER_DATA_PREFIX_RE =
    /^(?:(?:Conversation|Project|Select project, current):\s*|(?:Work locally on|Worktree from)\s+)/;

  /**
   * 根据元素原始（未翻译）aria-label 判定其语义保护区域：
   * - 'user-data-strict': 对话名、项目名、文件路径面包屑等用户数据区域（内部文本绝不翻译）
   * - 'file-content-root': 文件查看器/差异审查/代码预览根容器（除标题栏外绝不翻译）
   * - 'file-content-header': 文件查看器/差异审查标题栏（允许翻译工具栏按钮）
   * - 'file-explorer-root': 文件资源管理器（树节点内的文件名/目录名绝不翻译）
   */
  function classifyAriaLabelZone(originalAriaLabel) {
    if (!originalAriaLabel || typeof originalAriaLabel !== 'string') return null;
    const label = originalAriaLabel.trim();
    if (!label) return null;
    if (STRICT_USER_DATA_LABELS.has(label) || STRICT_USER_DATA_PREFIX_RE.test(label)) {
      return 'user-data-strict';
    }
    if (FILE_CONTENT_HEADER_LABELS.has(label)) {
      return 'file-content-header';
    }
    if (FILE_CONTENT_ROOT_LABELS.has(label)) {
      return 'file-content-root';
    }
    if (label === 'File Explorer') {
      return 'file-explorer-root';
    }
    return null;
  }

  globalScope.__ANTIGRAVITY_I18N_CORE__ = {
    MAX_TEXT_LENGTH,
    looksLikeNonUiText,
    compileRegexRules,
    translateText,
    filterLocaleCodes,
    escapeHtml,
    isMonospaceFontFamily,
    classifyAriaLabelZone,
  };
})(typeof globalThis !== 'undefined' ? globalThis : window);
