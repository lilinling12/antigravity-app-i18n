/**
 * Antigravity 2.0 桌面端运行时 DOM 翻译引擎
 *
 * 特点：
 * - 幂等注入：支持热更新词典，不重复绑定监听器
 * - 保留原文：支持 Alt+Shift+L 一键切换译文 / 英文原文
 * - 应用内切语言：支持 Alt+Shift+K 呼出 Shadow DOM 语言切换面板，并记住上次选择
 * - 防误翻隔离：自动跳过代码块、终端、编辑器、输入框与长文本
 */
(function initAntigravityI18n() {
  const MAX_TEXT_LENGTH = 120;
  const STORAGE_KEY = '__antigravity_i18n_locale__';
  const TRANSLATABLE_ATTRS = ['placeholder', 'title', 'aria-label'];
  const LOCALE_LABELS = {
    en: 'English (Original)',
    'zh-CN': '简体中文 (zh-CN)',
    'zh-TW': '繁體中文 (zh-TW)',
    'ja-JP': '日本語 (ja-JP)',
    'ko-KR': '한국어 (ko-KR)',
    'es-ES': 'Español (es-ES)',
    'fr-FR': 'Français (fr-FR)',
    'de-DE': 'Deutsch (de-DE)',
  };
  const PICKER_UI = {
    en: {
      title: 'Language Switcher',
      hint: '{mod}+Shift+K Switch · {mod}+Shift+L Original · Esc Close',
      switched: 'Language: {label}',
    },
    'zh-CN': {
      title: '语言切换',
      hint: '{mod}+Shift+K 切换语言 · {mod}+Shift+L 切换原文 · Esc 关闭',
      switched: '已切换语言：{label}',
    },
    'zh-TW': {
      title: '語言切換',
      hint: '{mod}+Shift+K 切換語言 · {mod}+Shift+L 切換原文 · Esc 關閉',
      switched: '已切換語言：{label}',
    },
    'ja-JP': {
      title: '言語の切り替え',
      hint: '{mod}+Shift+K 言語切替 · {mod}+Shift+L 原文切替 · Esc 閉じる',
      switched: '言語を変更しました：{label}',
    },
    'ko-KR': {
      title: '언어 전환',
      hint: '{mod}+Shift+K 언어 전환 · {mod}+Shift+L 원문 전환 · Esc 닫기',
      switched: '언어 변경됨: {label}',
    },
    'es-ES': {
      title: 'Cambiar idioma',
      hint: '{mod}+Shift+K Idioma · {mod}+Shift+L Original · Esc Cerrar',
      switched: 'Idioma: {label}',
    },
    'fr-FR': {
      title: 'Changer de langue',
      hint: '{mod}+Shift+K Langue · {mod}+Shift+L Original · Échap Fermer',
      switched: 'Langue : {label}',
    },
    'de-DE': {
      title: 'Sprache wechseln',
      hint: '{mod}+Shift+K Sprache · {mod}+Shift+L Original · Esc Schließen',
      switched: 'Sprache: {label}',
    },
  };

  function getPickerStrings(localeCode) {
    const mod = /Mac|iPhone|iPad/i.test(navigator.platform || '') ? 'Option' : 'Alt';
    const raw = PICKER_UI[localeCode] || PICKER_UI.en;
    return {
      title: raw.title,
      hint: raw.hint.replaceAll('{mod}', mod),
      switched: (label) => raw.switched.replace('{label}', label),
    };
  }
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
    pickerHost: null,
    toastTimer: null,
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

  function showToast(message) {
    if (!document.body) return;
    let host = document.getElementById('__antigravity_i18n_toast__');
    if (!host) {
      host = document.createElement('div');
      host.id = '__antigravity_i18n_toast__';
      host.setAttribute('data-i18n-ignore', 'true');
      host.style.cssText =
        'position:fixed;bottom:20px;right:20px;z-index:2147483647;pointer-events:none;';
      host.attachShadow({ mode: 'open' });
      document.body.appendChild(host);
    }

    host.shadowRoot.innerHTML = `
      <style>
        .toast {
          font-family: system-ui, -apple-system, sans-serif;
          font-size: 13px;
          padding: 8px 14px;
          border-radius: 8px;
          background: rgba(24, 24, 27, 0.92);
          color: #f4f4f5;
          border: 1px solid rgba(255, 255, 255, 0.14);
          box-shadow: 0 8px 24px rgba(0, 0, 0, 0.35);
        }
      </style>
      <div class="toast">${message}</div>
    `;
    clearTimeout(state.toastTimer);
    state.toastTimer = setTimeout(() => {
      if (host && host.parentNode) host.parentNode.removeChild(host);
    }, 1800);
  }

  function closeLocalePicker() {
    if (state.pickerHost && state.pickerHost.parentNode) {
      state.pickerHost.parentNode.removeChild(state.pickerHost);
    }
    state.pickerHost = null;
  }

  function setLocale(localeCode, { persist = true, notify = true } = {}) {
    if (localeCode === 'en') {
      state.enabled = false;
      state.activeLocale = 'en';
      if (persist) saveLocale('en');
      walkAndTranslate(document.body);
      if (notify) {
        const ui = getPickerStrings('en');
        showToast(ui.switched(LOCALE_LABELS.en));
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
    if (notify) {
      const ui = getPickerStrings(localeCode);
      showToast(ui.switched(LOCALE_LABELS[localeCode] || localeCode));
    }
    return localeCode;
  }

  function openLocalePicker() {
    if (!document.body) return;
    if (state.pickerHost) {
      closeLocalePicker();
      return;
    }

    const host = document.createElement('div');
    host.id = '__antigravity_i18n_picker__';
    host.setAttribute('data-i18n-ignore', 'true');
    host.style.cssText = 'position:fixed;inset:0;z-index:2147483646;';
    const shadow = host.attachShadow({ mode: 'open' });

    const currentUiLocale = state.enabled ? state.activeLocale : 'en';
    const ui = getPickerStrings(currentUiLocale);
    const available = ['en', ...Object.keys(state.locales).sort()];
    const itemsHtml = available
      .map((code) => {
        const active =
          (code === 'en' && !state.enabled) ||
          (state.enabled && state.activeLocale === code);
        const label = LOCALE_LABELS[code] || code;
        return `<button class="item${active ? ' active' : ''}" data-locale="${code}">
          <span>${label}</span>
          <span class="badge">${active ? '✓' : ''}</span>
        </button>`;
      })
      .join('');

    shadow.innerHTML = `
      <style>
        .backdrop {
          position: fixed;
          inset: 0;
          background: rgba(0, 0, 0, 0.45);
          display: flex;
          align-items: center;
          justify-content: center;
          font-family: system-ui, -apple-system, sans-serif;
        }
        .card {
          width: 320px;
          background: #18181b;
          color: #f4f4f5;
          border: 1px solid rgba(255, 255, 255, 0.14);
          border-radius: 12px;
          padding: 14px;
          box-shadow: 0 20px 50px rgba(0, 0, 0, 0.5);
        }
        .title {
          font-size: 14px;
          font-weight: 600;
          margin: 0 0 10px 2px;
          color: #fafafa;
        }
        .list {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }
        .item {
          display: flex;
          align-items: center;
          justify-content: space-between;
          width: 100%;
          padding: 9px 12px;
          border-radius: 8px;
          border: 1px solid transparent;
          background: rgba(255, 255, 255, 0.04);
          color: #e4e4e7;
          font-size: 13px;
          cursor: pointer;
          text-align: left;
        }
        .item:hover {
          background: rgba(255, 255, 255, 0.1);
        }
        .item.active {
          border-color: #60a5fa;
          background: rgba(96, 165, 250, 0.16);
          color: #ffffff;
        }
        .hint {
          margin-top: 10px;
          font-size: 11px;
          color: #a1a1aa;
          text-align: right;
        }
      </style>
      <div class="backdrop">
        <div class="card" role="dialog" aria-label="${ui.title}">
          <div class="title">Antigravity App i18n · ${ui.title}</div>
          <div class="list">${itemsHtml}</div>
          <div class="hint">${ui.hint}</div>
        </div>
      </div>
    `;

    shadow.querySelector('.backdrop').addEventListener('click', (e) => {
      if (e.target === e.currentTarget) closeLocalePicker();
    });
    shadow.querySelectorAll('.item').forEach((btn) => {
      btn.addEventListener('click', () => {
        const code = btn.getAttribute('data-locale');
        setLocale(code, { persist: true, notify: true });
        closeLocalePicker();
      });
    });

    document.body.appendChild(host);
    state.pickerHost = host;
  }

  function ensureHotkey() {
    if (state.hotkeyBound) return;
    state.hotkeyBound = true;
    window.addEventListener('keydown', (event) => {
      if (event.code === 'Escape' && state.pickerHost) {
        event.preventDefault();
        closeLocalePicker();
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
