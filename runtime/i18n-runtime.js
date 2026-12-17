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
    'IFRAME',
  ]);
  const IGNORE_SELECTORS = [
    '[data-i18n-ignore]',
    '[contenteditable="true"]',
    '[role="textbox"]',
    '.xterm',
    '.monaco-editor',
    '.monaco-diff-editor',
    '.ProseMirror',
    '.cm-editor',
    '.cm-content',
    '.shiki',
    '.hljs',
    '.prism-code',
    '[data-line]',
    '[data-line-number]',
    '[data-code-line]',
    '[class*="code-block"]',
    '[class*="codeBlock"]',
    '[class*="file-viewer"]',
    '[class*="fileViewer"]',
    '[class*="file-content"]',
    '[class*="fileContent"]',
    '[class*="diff-line"]',
    '[class*="diffLine"]',
    '[class*="diff-viewer"]',
    '[class*="diffViewer"]',
    '[class*="diff-editor"]',
    '[class*="diffEditor"]',
    '[class*="markdown-body"]',
    '[class*="markdownBody"]',
    '[class*="artifact-content"]',
    '[class*="artifactContent"]',
  ];
  const USER_DATA_TEXT_SELECTOR = [
    '[class*="conversation-title"]',
    '[class*="conversationTitle"]',
    '[class*="conversation-name"]',
    '[class*="conversationName"]',
    '[class*="project-name"]',
    '[class*="projectName"]',
    '[class*="project-title"]',
    '[class*="projectTitle"]',
    '[class*="workspace-name"]',
    '[class*="workspaceName"]',
    '[class*="file-name"]',
    '[class*="fileName"]',
    '[class*="file-path"]',
    '[class*="filePath"]',
    '[class*="markdown"]',
    '[class*="prose"]',
    '[data-message-content]',
  ].join(',');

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
    monospaceCache: new WeakMap(),
    missingKeys: new Set(),
    observer: null,
    pendingNodes: new Set(),
    rafScheduled: false,
    hotkeyBound: false,
  };
  if (!state.monospaceCache) {
    state.monospaceCache = new WeakMap();
  }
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

  function getCore() {
    return window.__ANTIGRAVITY_I18N_CORE__;
  }

  function compileBundle(bundle) {
    state.exactMap = new Map(Object.entries((bundle && bundle.exact) || {}));
    state.regexRules = getCore().compileRegexRules((bundle && bundle.regex) || []);
  }

  function isMonospaceElement(el) {
    if (state.monospaceCache.has(el)) {
      return state.monospaceCache.get(el);
    }
    let result = false;
    try {
      const style = window.getComputedStyle(el);
      result = getCore().isMonospaceFontFamily(style && style.fontFamily);
    } catch {
      result = false;
    }
    state.monospaceCache.set(el, result);
    return result;
  }

  function getOriginalAttr(el, attr) {
    const store = state.originalAttrMap.get(el);
    if (store && store.has(attr)) {
      return store.get(attr);
    }
    return el.getAttribute ? el.getAttribute(attr) : null;
  }

  /**
   * 判定元素是否处于用户数据区域（对话名称、项目名称、文件内容、文件路径、消息正文）。
   * 此类区域的文本节点与 title 提示绝不翻译，仅允许独立工具栏按钮的 aria-label 翻译。
   */
  function isProtectedUserContent(el) {
    if (!el || el.nodeType !== Node.ELEMENT_NODE) return false;
    if (el.closest && el.closest(USER_DATA_TEXT_SELECTOR)) return true;

    const core = getCore();
    let insideFileHeader = false;
    let insideTreeItem = false;
    let cur = el;

    while (cur && cur.nodeType === Node.ELEMENT_NODE && cur !== document.body) {
      const zone = core.classifyAriaLabelZone(getOriginalAttr(cur, 'aria-label'));
      if (zone === 'user-data-strict') return true;
      if (zone === 'file-content-header') {
        insideFileHeader = true;
      } else if (zone === 'file-content-root') {
        return !insideFileHeader;
      } else if (zone === 'file-explorer-root') {
        if (insideTreeItem) return true;
      }

      const role = cur.getAttribute ? cur.getAttribute('role') : null;
      if (role === 'treeitem' || role === 'tree' || role === 'listitem') {
        insideTreeItem = true;
      }
      cur = cur.parentElement;
    }
    return false;
  }

  function isIgnoredElement(el) {
    if (!el || el.nodeType !== Node.ELEMENT_NODE) return false;
    if (SKIP_TAGS.has(el.tagName)) return true;
    for (const selector of IGNORE_SELECTORS) {
      if (el.closest && el.closest(selector)) return true;
    }
    if (isMonospaceElement(el)) return true;
    return false;
  }

  function translateString(raw) {
    return getCore().translateText(raw, {
      exactMap: state.exactMap,
      regexRules: state.regexRules,
      onMissing: state.collectMissing ? (k) => state.missingKeys.add(k) : undefined,
    });
  }

  function processTextNode(node) {
    const parent = node.parentElement;
    if (!parent || isIgnoredElement(parent)) return;

    if (isProtectedUserContent(parent)) {
      if (state.originalTextMap.has(node)) {
        const original = state.originalTextMap.get(node);
        if (node.nodeValue !== original) node.nodeValue = original;
      }
      return;
    }

    const currentValue = node.nodeValue ?? '';
    if (!state.originalTextMap.has(node)) {
      if (getCore().looksLikeNonUiText(currentValue.trim())) return;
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

    const protectedUserArea = isProtectedUserContent(el);
    let attrStore = state.originalAttrMap.get(el);
    for (const attr of TRANSLATABLE_ATTRS) {
      if (!el.hasAttribute(attr)) continue;
      if (attr === 'title' && protectedUserArea) continue;
      const currentVal = el.getAttribute(attr) ?? '';
      if (!attrStore) {
        attrStore = new Map();
        state.originalAttrMap.set(el, attrStore);
      }
      if (!attrStore.has(attr)) {
        if (getCore().looksLikeNonUiText(currentVal.trim())) continue;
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
