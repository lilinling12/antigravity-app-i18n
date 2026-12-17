/**
 * Node.js ESM 桥接层：直接执行并导出 runtime/core.js，确保单测与浏览器运行完全同一份代码
 */
import './core.js';

const core = globalThis.__ANTIGRAVITY_I18N_CORE__;

export const {
  MAX_TEXT_LENGTH,
  looksLikeNonUiText,
  compileRegexRules,
  translateText,
  filterLocaleCodes,
  escapeHtml,
  isMonospaceFontFamily,
  classifyAriaLabelZone,
} = core;
