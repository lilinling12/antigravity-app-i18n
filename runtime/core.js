/**
 * Antigravity App i18n · 共享纯函数核心（Single Source of Truth）
 *
 * 同时用于：
 * - Electron/浏览器渲染进程（通过 window.__ANTIGRAVITY_I18N_CORE__ 挂载）
 * - Node.js 单元测试（通过 runtime/core.mjs 直接加载同一份代码）
 */
(function initAntigravityI18nCore(globalScope) {
  const MAX_TEXT_LENGTH = 120;

  function looksLikeNonUiText(text) {
    if (!text) return true;
    if (text.length > MAX_TEXT_LENGTH) return true;
    if (!/[A-Za-z]/.test(text)) return true;
    if (/^(https?:\/\/|file:\/\/|[A-Za-z]:\\|\/[\w.-]+\/)/.test(text)) return true;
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

  globalScope.__ANTIGRAVITY_I18N_CORE__ = {
    MAX_TEXT_LENGTH,
    looksLikeNonUiText,
    compileRegexRules,
    translateText,
    filterLocaleCodes,
    escapeHtml,
    isMonospaceFontFamily,
  };
})(typeof globalThis !== 'undefined' ? globalThis : window);
