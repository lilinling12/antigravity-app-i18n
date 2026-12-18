/**
 * Antigravity App i18n · Command-Palette 语言切换器与 Toast 组件
 *
 * 独立模块，通过 Shadow DOM 隔离样式，支持：
 * - 自动聚焦实时搜索（代码 / 母语名 / 英文名）
 * - 完整键盘导航（↑ / ↓ / Enter / Esc）
 * - 深浅主题自适应与 8 语言本地化
 * - HTML 转义防护，避免注入异常字符
 */
(function initAntigravityI18nUi() {
  const LOCALE_META = {
    en: { native: 'English', english: 'Original' },
    'zh-CN': { native: '简体中文', english: 'Simplified Chinese' },
    'zh-TW': { native: '繁體中文', english: 'Traditional Chinese' },
    'ja-JP': { native: '日本語', english: 'Japanese' },
    'ko-KR': { native: '한국어', english: 'Korean' },
    'es-ES': { native: 'Español', english: 'Spanish' },
    'fr-FR': { native: 'Français', english: 'French' },
    'de-DE': { native: 'Deutsch', english: 'German' },
  };

  const PICKER_UI = {
    en: {
      title: 'Language',
      searchPlaceholder: 'Search language (e.g. zh, Japanese, de)...',
      empty: 'No matching language',
      navHint: 'Navigate',
      applyHint: 'Select',
      originalHint: 'Original',
      closeHint: 'Close',
      switched: 'Language: {label}',
    },
    'zh-CN': {
      title: '切换语言',
      searchPlaceholder: '搜索语言（如 中文、ja、Deutsch）...',
      empty: '未找到匹配的语言',
      navHint: '选择',
      applyHint: '确认',
      originalHint: '原文',
      closeHint: '关闭',
      switched: '已切换语言：{label}',
    },
    'zh-TW': {
      title: '切換語言',
      searchPlaceholder: '搜尋語言（如 中文、ja、Deutsch）...',
      empty: '找不到符合的語言',
      navHint: '選擇',
      applyHint: '確認',
      originalHint: '原文',
      closeHint: '關閉',
      switched: '已切換語言：{label}',
    },
    'ja-JP': {
      title: '言語の切り替え',
      searchPlaceholder: '言語を検索（例: 日本語、zh、de）...',
      empty: '一致する言語が見つかりません',
      navHint: '移動',
      applyHint: '決定',
      originalHint: '原文',
      closeHint: '閉じる',
      switched: '言語を変更しました：{label}',
    },
    'ko-KR': {
      title: '언어 전환',
      searchPlaceholder: '언어 검색 (예: 한국어, zh, ja)...',
      empty: '일치하는 언어가 없습니다',
      navHint: '이동',
      applyHint: '선택',
      originalHint: '원문',
      closeHint: '닫기',
      switched: '언어 변경됨: {label}',
    },
    'es-ES': {
      title: 'Cambiar idioma',
      searchPlaceholder: 'Buscar idioma (ej. es, 中文, ja)...',
      empty: 'No se encontraron idiomas',
      navHint: 'Navegar',
      applyHint: 'Seleccionar',
      originalHint: 'Original',
      closeHint: 'Cerrar',
      switched: 'Idioma: {label}',
    },
    'fr-FR': {
      title: 'Changer de langue',
      searchPlaceholder: 'Rechercher une langue (ex. fr, zh, ja)...',
      empty: 'Aucune langue correspondante',
      navHint: 'Naviguer',
      applyHint: 'Choisir',
      originalHint: 'Original',
      closeHint: 'Fermer',
      switched: 'Langue : {label}',
    },
    'de-DE': {
      title: 'Sprache wechseln',
      searchPlaceholder: 'Sprache suchen (z. B. de, zh, ja)...',
      empty: 'Keine passende Sprache gefunden',
      navHint: 'Navigieren',
      applyHint: 'Auswählen',
      originalHint: 'Original',
      closeHint: 'Schließen',
      switched: 'Sprache: {label}',
    },
  };

  let pickerHost = null;
  let activeKeydownHandler = null;
  let toastTimer = null;

  function getCore() {
    return window.__ANTIGRAVITY_I18N_CORE__;
  }

  function escapeHtml(str) {
    return getCore().escapeHtml(str);
  }

  function getLocaleDisplayName(code) {
    const meta = LOCALE_META[code];
    if (!meta) return code;
    return code === 'en' ? `${meta.native} (${meta.english})` : `${meta.native} (${code})`;
  }

  function getPickerStrings(localeCode) {
    const raw = PICKER_UI[localeCode] || PICKER_UI.en;
    return {
      ...raw,
      switched: (label) => raw.switched.replace('{label}', label),
    };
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
          background: rgba(20, 21, 25, 0.94);
          color: #f4f4f5;
          border: 1px solid rgba(255, 255, 255, 0.14);
          box-shadow: 0 8px 24px rgba(0, 0, 0, 0.35);
        }
      </style>
      <div class="toast">${escapeHtml(message)}</div>
    `;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      if (host && host.parentNode) host.parentNode.removeChild(host);
    }, 1800);
  }

  function closePicker() {
    if (activeKeydownHandler) {
      window.removeEventListener('keydown', activeKeydownHandler, true);
      activeKeydownHandler = null;
    }
    if (pickerHost && pickerHost.parentNode) {
      pickerHost.parentNode.removeChild(pickerHost);
    }
    pickerHost = null;
  }

  function isPickerOpen() {
    return Boolean(pickerHost);
  }

  function openPicker({ currentLocale, availableCodes, onSelect }) {
    if (!document.body) return;
    if (pickerHost) {
      closePicker();
      return;
    }

    const host = document.createElement('div');
    host.id = '__antigravity_i18n_picker__';
    host.setAttribute('data-i18n-ignore', 'true');
    host.style.cssText = 'position:fixed;inset:0;z-index:2147483646;';
    const shadow = host.attachShadow({ mode: 'open' });

    const ui = getPickerStrings(currentLocale);
    const modKey = /Mac|iPhone|iPad/i.test(navigator.platform || '') ? 'Option' : 'Alt';
    const allCodes = ['en', ...availableCodes];
    let filteredCodes = [...allCodes];
    let focusedIndex = Math.max(0, filteredCodes.indexOf(currentLocale));

    shadow.innerHTML = `
      <style>
        * { box-sizing: border-box; }
        .backdrop {
          position: fixed;
          inset: 0;
          background: rgba(0, 0, 0, 0.45);
          display: flex;
          align-items: flex-start;
          justify-content: center;
          padding-top: 14vh;
          font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
          animation: fadeIn 120ms ease-out;
        }
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        .card {
          width: 480px;
          max-width: calc(100vw - 32px);
          background: #141519;
          color: #f4f4f5;
          border: 1px solid rgba(255, 255, 255, 0.12);
          border-radius: 14px;
          overflow: hidden;
          box-shadow: 0 24px 64px rgba(0, 0, 0, 0.55);
        }
        .header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          padding: 10px 14px;
          border-bottom: 1px solid rgba(255, 255, 255, 0.08);
          background: rgba(255, 255, 255, 0.025);
        }
        .brand {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          font-size: 12.5px;
          font-weight: 600;
          color: #f4f4f5;
          white-space: nowrap;
        }
        .brand-icon {
          width: 14px;
          height: 14px;
          color: #a1a1aa;
          flex-shrink: 0;
        }
        .brand-dot {
          color: #71717a;
          font-weight: 400;
        }
        .brand-sub {
          font-size: 12px;
          font-weight: 400;
          color: #a1a1aa;
        }
        .search-bar {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 11px 14px;
          border-bottom: 1px solid rgba(255, 255, 255, 0.08);
        }
        .search-icon {
          width: 16px;
          height: 16px;
          color: #71717a;
          flex-shrink: 0;
        }
        .search-input {
          flex: 1;
          background: transparent;
          border: none;
          outline: none;
          color: #fafafa;
          font-size: 14px;
          font-family: inherit;
        }
        .search-input::placeholder { color: #71717a; }
        .count-pill {
          font-size: 11px;
          color: #a1a1aa;
          background: rgba(255, 255, 255, 0.06);
          padding: 2px 7px;
          border-radius: 999px;
        }
        .list {
          max-height: 312px;
          overflow-y: auto;
          padding: 8px;
          display: flex;
          flex-direction: column;
          gap: 3px;
        }
        .list::-webkit-scrollbar { width: 6px; }
        .list::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.16);
          border-radius: 999px;
        }
        .item {
          display: flex;
          align-items: center;
          justify-content: space-between;
          width: 100%;
          padding: 9px 12px;
          border-radius: 9px;
          border: 1px solid transparent;
          background: transparent;
          color: #e4e4e7;
          cursor: pointer;
          text-align: left;
          transition: background 90ms ease, border-color 90ms ease;
        }
        .item.focused { background: rgba(255, 255, 255, 0.08); }
        .item.active {
          background: rgba(59, 130, 246, 0.16);
          border-color: rgba(96, 165, 250, 0.45);
          color: #ffffff;
        }
        .item.active.focused { background: rgba(59, 130, 246, 0.24); }
        .item-left {
          display: flex;
          flex-direction: column;
          gap: 1px;
          min-width: 0;
        }
        .native {
          font-size: 13.5px;
          font-weight: 500;
          line-height: 1.3;
        }
        .sub {
          font-size: 11.5px;
          color: #a1a1aa;
          line-height: 1.2;
        }
        .item-right {
          display: flex;
          align-items: center;
          gap: 8px;
          flex-shrink: 0;
        }
        .code-tag {
          font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
          font-size: 11px;
          color: #a1a1aa;
          background: rgba(255, 255, 255, 0.06);
          padding: 2px 6px;
          border-radius: 5px;
        }
        .check {
          width: 14px;
          font-size: 13px;
          color: #60a5fa;
          text-align: center;
          font-weight: 700;
        }
        .empty {
          padding: 28px 12px;
          text-align: center;
          font-size: 13px;
          color: #71717a;
        }
        .footer {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          padding: 9px 14px;
          border-top: 1px solid rgba(255, 255, 255, 0.08);
          background: rgba(255, 255, 255, 0.025);
          font-size: 11px;
          color: #a1a1aa;
          white-space: nowrap;
        }
        .footer-keys {
          display: inline-flex;
          align-items: center;
          gap: 10px;
        }
        .key-item {
          display: inline-flex;
          align-items: center;
          gap: 4px;
        }
        kbd {
          font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
          font-size: 10.5px;
          line-height: 1.2;
          padding: 1px 5px;
          border-radius: 4px;
          background: rgba(255, 255, 255, 0.08);
          border: 1px solid rgba(255, 255, 255, 0.14);
          color: #e4e4e7;
          white-space: nowrap;
        }
        @media (prefers-color-scheme: light) {
          .card {
            background: #ffffff;
            color: #18181b;
            border-color: rgba(0, 0, 0, 0.1);
            box-shadow: 0 24px 60px rgba(0, 0, 0, 0.18);
          }
          .header {
            border-bottom-color: rgba(0, 0, 0, 0.08);
            background: rgba(0, 0, 0, 0.02);
          }
          .brand { color: #18181b; }
          .brand-icon, .brand-sub { color: #52525b; }
          .search-bar { border-bottom-color: rgba(0, 0, 0, 0.08); }
          .search-input { color: #18181b; }
          .count-pill, .code-tag {
            background: rgba(0, 0, 0, 0.05);
            color: #52525b;
          }
          .item { color: #27272a; }
          .item.focused { background: rgba(0, 0, 0, 0.05); }
          .item.active {
            background: rgba(37, 99, 235, 0.1);
            border-color: rgba(37, 99, 235, 0.35);
            color: #1d4ed8;
          }
          .sub { color: #71717a; }
          .footer {
            border-top-color: rgba(0, 0, 0, 0.08);
            background: rgba(0, 0, 0, 0.02);
            color: #71717a;
          }
          kbd {
            background: #f4f4f5;
            border-color: rgba(0, 0, 0, 0.14);
            color: #27272a;
          }
        }
      </style>
      <div class="backdrop">
        <div class="card" role="dialog" aria-modal="true" aria-label="${escapeHtml(ui.title)}">
          <div class="header">
            <span class="brand">
              <svg class="brand-icon" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">
                <circle cx="10" cy="10" r="7.5"></circle>
                <path d="M2.8 10h14.4M10 2.5c2.2 2.1 3.3 4.7 3.3 7.5S12.2 15.4 10 17.5C7.8 15.4 6.7 12.8 6.7 10S7.8 4.6 10 2.5z"></path>
              </svg>
              <span>Antigravity i18n</span>
              <span class="brand-dot">·</span>
              <span class="brand-sub">${escapeHtml(ui.title)}</span>
            </span>
            <kbd title="${escapeHtml(ui.title)}">${modKey}+Shift+K</kbd>
          </div>
          <div class="search-bar">
            <svg class="search-icon" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8">
              <circle cx="9" cy="9" r="6"></circle>
              <path d="M13.5 13.5L17.5 17.5" stroke-linecap="round"></path>
            </svg>
            <input class="search-input" type="text" placeholder="${escapeHtml(ui.searchPlaceholder)}" autocomplete="off" spellcheck="false" />
            <span class="count-pill">${allCodes.length}</span>
          </div>
          <div class="list" role="listbox"></div>
          <div class="footer">
            <span class="key-item"><kbd>${modKey}+Shift+L</kbd> ${escapeHtml(ui.originalHint)}</span>
            <div class="footer-keys">
              <span class="key-item"><kbd>↑↓</kbd> ${escapeHtml(ui.navHint)}</span>
              <span class="key-item"><kbd>Enter</kbd> ${escapeHtml(ui.applyHint)}</span>
              <span class="key-item"><kbd>Esc</kbd> ${escapeHtml(ui.closeHint)}</span>
            </div>
          </div>
        </div>
      </div>
    `;

    const listEl = shadow.querySelector('.list');
    const inputEl = shadow.querySelector('.search-input');
    const countEl = shadow.querySelector('.count-pill');

    function choose(code) {
      closePicker();
      onSelect(code);
    }

    function updateFocus({ scroll = true } = {}) {
      const items = listEl.querySelectorAll('.item');
      items.forEach((el, i) => {
        el.classList.toggle('focused', i === focusedIndex);
      });
      if (scroll && items[focusedIndex] && items[focusedIndex].scrollIntoView) {
        items[focusedIndex].scrollIntoView({ block: 'nearest' });
      }
    }

    let ignoreHoverUntil = 0;

    function renderList() {
      countEl.textContent = String(filteredCodes.length);
      if (filteredCodes.length === 0) {
        listEl.innerHTML = `<div class="empty">${escapeHtml(ui.empty)}</div>`;
        return;
      }

      if (focusedIndex >= filteredCodes.length) focusedIndex = filteredCodes.length - 1;
      if (focusedIndex < 0) focusedIndex = 0;

      listEl.innerHTML = filteredCodes
        .map((code, idx) => {
          const meta = LOCALE_META[code] || { native: code, english: '' };
          const active = code === currentLocale;
          const focused = idx === focusedIndex;
          return `<button class="item${active ? ' active' : ''}${focused ? ' focused' : ''}" data-locale="${escapeHtml(code)}" data-idx="${idx}" role="option" aria-selected="${active}">
            <span class="item-left">
              <span class="native">${escapeHtml(meta.native)}</span>
              ${meta.english ? `<span class="sub">${escapeHtml(meta.english)}</span>` : ''}
            </span>
            <span class="item-right">
              <span class="code-tag">${escapeHtml(code)}</span>
              <span class="check">${active ? '✓' : ''}</span>
            </span>
          </button>`;
        })
        .join('');

      listEl.querySelectorAll('.item').forEach((btn) => {
        btn.addEventListener('mousemove', () => {
          if (Date.now() < ignoreHoverUntil) return;
          const idx = Number(btn.getAttribute('data-idx'));
          if (idx !== focusedIndex) {
            focusedIndex = idx;
            updateFocus({ scroll: false });
          }
        });
        btn.addEventListener('click', () => choose(btn.getAttribute('data-locale')));
      });

      updateFocus({ scroll: true });
    }

    inputEl.addEventListener('input', () => {
      filteredCodes = getCore().filterLocaleCodes(allCodes, inputEl.value, LOCALE_META);
      focusedIndex = 0;
      renderList();
    });

    activeKeydownHandler = (e) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
        if (filteredCodes.length > 0) {
          ignoreHoverUntil = Date.now() + 250;
          focusedIndex = (focusedIndex + 1) % filteredCodes.length;
          updateFocus({ scroll: true });
        }
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
        if (filteredCodes.length > 0) {
          ignoreHoverUntil = Date.now() + 250;
          focusedIndex = (focusedIndex - 1 + filteredCodes.length) % filteredCodes.length;
          updateFocus({ scroll: true });
        }
      } else if (e.key === 'Enter') {
        if (e.isComposing) return;
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
        if (filteredCodes[focusedIndex]) choose(filteredCodes[focusedIndex]);
      } else if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
        closePicker();
      }
    };
    window.addEventListener('keydown', activeKeydownHandler, true);

    shadow.querySelector('.backdrop').addEventListener('click', (e) => {
      if (e.target === e.currentTarget) closePicker();
    });

    renderList();
    document.body.appendChild(host);
    pickerHost = host;
    requestAnimationFrame(() => inputEl.focus({ preventScroll: true }));
    setTimeout(() => {
      if (pickerHost === host && shadow.activeElement !== inputEl) {
        inputEl.focus({ preventScroll: true });
      }
    }, 30);
  }

  window.__ANTIGRAVITY_I18N_UI__ = {
    openPicker,
    closePicker,
    isPickerOpen,
    showToast,
    getLocaleDisplayName,
    getPickerStrings,
  };
})();
