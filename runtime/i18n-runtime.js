/**
 * Antigravity 2.0 桌面端运行时 DOM 翻译引擎
 *
 * 职责：
 * - DOM TreeWalker + MutationObserver 增量翻译与原文 WeakMap 缓存
 * - 代码块/终端/编辑器/长文本防误翻隔离
 * - localStorage 语言持久化与快捷键调度（Alt+Shift+K / Alt+Shift+L）
 * - 弹窗与 Toast 渲染委托给独立模块 runtime/picker-ui.js
 */
(function initAntigravityI18n() {
  const MAX_TEXT_LENGTH = 120;
  const STORAGE_KEY = '__antigravity_i18n_locale__';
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
    activeLocale: 'zh-CN',
    lastTranslatedLocale: 'zh-CN',
    locales: {},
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

  function readSavedLocale() {
    try {
      return window.localStorage.getItem(STORAGE_KEY) || '';
    } catch {
      return '';
    }
  }

  function saveLocale(locale) {
    try {
      window.localStorage.setItem(STORAGE_KEY, locale);
    } catch {
      // 忽略受限环境下的 localStorage 写入失败
    }
  }

  function compileBundle(bundle) {
    state.exactMap = new Map(Object.entries((bundle && bundle.exact) || {}));
    state.regexRules = ((bundle && bundle.regex) || [])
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
    if (!/[A-Za-z]/.test(text)) return true;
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
      } else if (translated === null && currentVal !== original) {
        el.setAttribute(attr, original);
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

  function setLocale(localeCode, { persist = true, notify = true } = {}) {
    const uiModule = window.__ANTIGRAVITY_I18N_UI__;

    if (localeCode === 'en') {
      state.enabled = false;
      state.activeLocale = 'en';
      if (persist) saveLocale('en');
      walkAndTranslate(document.body);
      if (notify && uiModule) {
        const ui = uiModule.getPickerStrings('en');
        uiModule.showToast(ui.switched(uiModule.getLocaleDisplayName('en')));
      }
      return 'en';
    }

    const bundle = state.locales[localeCode];
    if (!bundle) return state.activeLocale;

    state.enabled = true;
    state.activeLocale = localeCode;
    state.lastTranslatedLocale = localeCode;
    compileBundle(bundle);
    if (persist) saveLocale(localeCode);
    walkAndTranslate(document.body);
    if (notify && uiModule) {
      const ui = uiModule.getPickerStrings(localeCode);
      uiModule.showToast(ui.switched(uiModule.getLocaleDisplayName(localeCode)));
    }
    return localeCode;
  }

  function openLocalePicker() {
    const uiModule = window.__ANTIGRAVITY_I18N_UI__;
    if (!uiModule) return;
    uiModule.openPicker({
      currentLocale: state.enabled ? state.activeLocale : 'en',
      availableCodes: Object.keys(state.locales).sort(),
      onSelect: (code) => setLocale(code, { persist: true, notify: true }),
    });
  }

  function ensureHotkey() {
    if (state.hotkeyBound) return;
    state.hotkeyBound = true;
    window.addEventListener('keydown', (event) => {
      const uiModule = window.__ANTIGRAVITY_I18N_UI__;
      if (event.code === 'Escape' && uiModule?.isPickerOpen()) {
        event.preventDefault();
        uiModule.closePicker();
        return;
      }
      if (event.altKey && event.shiftKey && event.code === 'KeyK') {
        event.preventDefault();
        openLocalePicker();
        return;
      }
      if (event.altKey && event.shiftKey && event.code === 'KeyL') {
        event.preventDefault();
        if (state.enabled) {
          setLocale('en', { persist: true, notify: true });
        } else {
          const target = state.locales[state.lastTranslatedLocale]
            ? state.lastTranslatedLocale
            : Object.keys(state.locales)[0] || 'zh-CN';
          setLocale(target, { persist: true, notify: true });
        }
      }
    });
  }

  window.__ANTIGRAVITY_I18N__ = {
    applyConfig(config) {
      if (config.locales && typeof config.locales === 'object') {
        state.locales = config.locales;
      } else if (config.exact || config.regex) {
        const fallbackCode = config.defaultLocale || 'zh-CN';
        state.locales = {
          [fallbackCode]: {
            exact: config.exact || {},
            regex: config.regex || [],
          },
        };
      }

      state.collectMissing = Boolean(config.collectMissing);

      const saved = readSavedLocale();
      const preferred = config.forceLocale
        ? config.defaultLocale
        : saved || config.defaultLocale || Object.keys(state.locales)[0] || 'zh-CN';

      const start = () => {
        ensureObserver();
        ensureHotkey();
        if (preferred === 'en') {
          setLocale('en', { persist: false, notify: false });
        } else if (state.locales[preferred]) {
          setLocale(preferred, { persist: false, notify: false });
        } else {
          const fallback = config.defaultLocale || Object.keys(state.locales)[0];
          if (fallback && state.locales[fallback]) {
            setLocale(fallback, { persist: false, notify: false });
          }
        }
      };

      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', start, { once: true });
      } else {
        start();
      }

      return {
        activeLocale: state.activeLocale,
        availableLocales: Object.keys(state.locales),
        exactCount: state.exactMap.size,
        regexCount: state.regexRules.length,
      };
    },

    setLocale(code) {
      return setLocale(code, { persist: true, notify: true });
    },

    openPicker() {
      openLocalePicker();
    },

    dumpMissing() {
      return Array.from(state.missingKeys).sort();
    },

    toggle(force) {
      const nextEnabled = typeof force === 'boolean' ? force : !state.enabled;
      if (nextEnabled) {
        const target = state.locales[state.lastTranslatedLocale]
          ? state.lastTranslatedLocale
          : Object.keys(state.locales)[0];
        if (target) setLocale(target, { persist: true, notify: false });
      } else {
        setLocale('en', { persist: true, notify: false });
      }
      return state.enabled;
    },
  };
})();
