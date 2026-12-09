/**
 * Antigravity 2.0 桌面端运行时 DOM 翻译引擎
 *
 * 特点：
 * - 幂等注入：支持热更新词典，不重复绑定监听器
 * - 保留原文：支持 Alt+Shift+L 一键切换译文 / 英文原文
 * - 防误翻隔离：自动跳过代码块、终端、编辑器、输入框与长文本
 */
(function initAntigravityI18n() {
  const MAX_TEXT_LENGTH = 120;
  const TRANSLATABLE_ATTRS = ['placeholder', 'title', 'aria-label'];
  const SKIP_TAGS = new Set([
    'SCRIPT',
    'STYLE',
    'NOSCRIPT',
    'PRE',
    'CODE',
    'TEXTAREA',
    'KBD',
    'SAMP',
    'SVG',
    'MATH',
    'CANVAS',
  ]);
  const IGNORE_SELECTORS = [
    '[data-i18n-ignore]',
    '[contenteditable="true"]',
    '[role="textbox"]',
    '.xterm',
    '.monaco-editor',
    '.ProseMirror',
  ];

  const state = window.__ANTIGRAVITY_I18N_STATE__ || {
    enabled: true,
    collectMissing: false,
    exactMap: new Map(),
    regexRules: [],
    originalTextMap: new WeakMap(),
    originalAttrMap: new WeakMap(),
    missingKeys: new Set(),
    observer: null,
    pendingNodes: new Set(),
    rafScheduled: false,
    hotkeyBound: false,
  };
  window.__ANTIGRAVITY_I18N_STATE__ = state;

  function isIgnoredElement(el) {
    if (!el || el.nodeType !== Node.ELEMENT_NODE) return false;
    if (SKIP_TAGS.has(el.tagName)) return true;
    for (const selector of IGNORE_SELECTORS) {
      if (el.closest && el.closest(selector)) return true;
    }
    return false;
  }

  function looksLikeNonUiText(text) {
    if (!text) return true;
    if (text.length > MAX_TEXT_LENGTH) return true;
    // 纯数字、标点、空白
    if (!/[A-Za-z]/.test(text)) return true;
    // URL 或本地文件路径
    if (/^(https?:\/\/|file:\/\/|[A-Za-z]:\\|\/[\w.-]+\/)/.test(text)) return true;
    return false;
  }

  function translateString(raw) {
    const leading = raw.match(/^\s*/)?.[0] ?? '';
    const trailing = raw.match(/\s*$/)?.[0] ?? '';
    const core = raw.trim();

    if (looksLikeNonUiText(core)) return null;

    if (state.exactMap.has(core)) {
      return leading + state.exactMap.get(core) + trailing;
    }

    for (const rule of state.regexRules) {
      if (rule.pattern.test(core)) {
        const replaced = core.replace(rule.pattern, rule.replace);
        if (replaced !== core) {
          return leading + replaced + trailing;
        }
      }
    }

    if (state.collectMissing) {
      state.missingKeys.add(core);
    }
    return null;
  }

  function processTextNode(node) {
    const parent = node.parentElement;
    if (!parent || isIgnoredElement(parent)) return;

    const currentValue = node.nodeValue ?? '';
    if (!state.originalTextMap.has(node)) {
      if (looksLikeNonUiText(currentValue.trim())) return;
      state.originalTextMap.set(node, currentValue);
    }

    const original = state.originalTextMap.get(node);
    if (!state.enabled) {
      if (currentValue !== original) node.nodeValue = original;
      return;
    }

    const translated = translateString(original);
    if (translated !== null && currentValue !== translated) {
      node.nodeValue = translated;
    } else if (translated === null && currentValue !== original) {
      node.nodeValue = original;
    }
  }

  function processElementAttrs(el) {
    if (isIgnoredElement(el)) return;

    let attrStore = state.originalAttrMap.get(el);
    for (const attr of TRANSLATABLE_ATTRS) {
      if (!el.hasAttribute(attr)) continue;
      const currentVal = el.getAttribute(attr) ?? '';
      if (!attrStore) {
        attrStore = new Map();
        state.originalAttrMap.set(el, attrStore);
      }
      if (!attrStore.has(attr)) {
        if (looksLikeNonUiText(currentVal.trim())) continue;
        attrStore.set(attr, currentVal);
      }

      const original = attrStore.get(attr);
      if (!state.enabled) {
        if (currentVal !== original) el.setAttribute(attr, original);
        continue;
      }

      const translated = translateString(original);
      if (translated !== null && currentVal !== translated) {
        el.setAttribute(attr, translated);
      }
    }
  }

  function walkAndTranslate(root) {
    if (!root) return;

    if (root.nodeType === Node.TEXT_NODE) {
      processTextNode(root);
      return;
    }

    if (root.nodeType !== Node.ELEMENT_NODE && root.nodeType !== Node.DOCUMENT_NODE) {
      return;
    }

    if (root.nodeType === Node.ELEMENT_NODE) {
      if (isIgnoredElement(root)) return;
      processElementAttrs(root);
    }

    const walker = document.createTreeWalker(
      root,
      NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT,
      {
        acceptNode(node) {
          if (node.nodeType === Node.ELEMENT_NODE) {
            return isIgnoredElement(node)
              ? NodeFilter.FILTER_REJECT
              : NodeFilter.FILTER_ACCEPT;
          }
          return NodeFilter.FILTER_ACCEPT;
        },
      }
    );

    let current = walker.nextNode();
    while (current) {
      if (current.nodeType === Node.TEXT_NODE) {
        processTextNode(current);
      } else if (current.nodeType === Node.ELEMENT_NODE) {
        processElementAttrs(current);
      }
      current = walker.nextNode();
    }
  }

  function scheduleFlush() {
    if (state.rafScheduled) return;
    state.rafScheduled = true;
    requestAnimationFrame(() => {
      state.rafScheduled = false;
      const nodes = Array.from(state.pendingNodes);
      state.pendingNodes.clear();
      for (const node of nodes) {
        if (node.isConnected) {
          walkAndTranslate(node);
        }
      }
    });
  }

  function ensureObserver() {
    if (state.observer || !document.body) return;
    state.observer = new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        if (mutation.type === 'childList') {
          for (const added of mutation.addedNodes) {
            state.pendingNodes.add(added);
          }
        } else if (mutation.type === 'characterData') {
          const target = mutation.target;
          // 如果宿主框架更新了文本节点且不是我们刚写入的译文，同步更新原文缓存
          if (target.nodeType === Node.TEXT_NODE) {
            const orig = state.originalTextMap.get(target);
            const currentVal = target.nodeValue ?? '';
            const expected = orig ? translateString(orig) : null;
            if (currentVal !== orig && currentVal !== expected) {
              state.originalTextMap.set(target, currentVal);
            }
            state.pendingNodes.add(target);
          }
        } else if (mutation.type === 'attributes') {
          state.pendingNodes.add(mutation.target);
        }
      }
      scheduleFlush();
    });

    state.observer.observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: TRANSLATABLE_ATTRS,
    });
  }

  function ensureHotkey() {
    if (state.hotkeyBound) return;
    state.hotkeyBound = true;
    window.addEventListener('keydown', (event) => {
      if (event.altKey && event.shiftKey && event.code === 'KeyL') {
        event.preventDefault();
        state.enabled = !state.enabled;
        walkAndTranslate(document.body);
        console.info(
          `[antigravity-app-i18n] 已切换为: ${state.enabled ? '中文译文' : '英文原文'}`
        );
      }
    });
  }

  window.__ANTIGRAVITY_I18N__ = {
    applyConfig(config) {
      state.exactMap = new Map(Object.entries(config.exact || {}));
      state.regexRules = (config.regex || [])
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
      state.collectMissing = Boolean(config.collectMissing);

      const start = () => {
        ensureObserver();
        ensureHotkey();
        walkAndTranslate(document.body);
      };

      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', start, { once: true });
      } else {
        start();
      }
      return {
        exactCount: state.exactMap.size,
        regexCount: state.regexRules.length,
      };
    },

    dumpMissing() {
      return Array.from(state.missingKeys).sort();
    },

    toggle(force) {
      state.enabled = typeof force === 'boolean' ? force : !state.enabled;
      walkAndTranslate(document.body);
      return state.enabled;
    },
  };
})();
