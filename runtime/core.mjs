/**
 * 纯函数翻译与过滤核心（用于单元测试与运行时一致性校验）
 */

export const MAX_TEXT_LENGTH = 120;

export function looksLikeNonUiText(text) {
  if (!text) return true;
  if (text.length > MAX_TEXT_LENGTH) return true;
  if (!/[A-Za-z]/.test(text)) return true;
  if (/^(https?:\/\/|file:\/\/|[A-Za-z]:\\|\/[\w.-]+\/)/.test(text)) return true;
  return false;
}

export function compileRegexRules(rules = []) {
  return rules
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

export function translateText(raw, { exactMap, regexRules = [], onMissing } = {}) {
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

export function filterLocaleCodes(codes, query, metaMap = {}) {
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
