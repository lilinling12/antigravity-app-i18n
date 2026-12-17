import assert from 'node:assert/strict';
import test from 'node:test';
import {
  classifyAriaLabelZone,
  compileRegexRules,
  escapeHtml,
  filterLocaleCodes,
  isMonospaceFontFamily,
  looksLikeNonUiText,
  translateText,
} from '../runtime/core.mjs';

test('looksLikeNonUiText 跳过 URL、文件路径、文件名、纯数字与超长文本', () => {
  assert.equal(looksLikeNonUiText(''), true);
  assert.equal(looksLikeNonUiText('12345'), true);
  assert.equal(looksLikeNonUiText('https://github.com/lilinling12'), true);
  assert.equal(looksLikeNonUiText('C:\\Users\\admin\\file.txt'), true);
  assert.equal(looksLikeNonUiText('/usr/local/bin/node'), true);
  assert.equal(looksLikeNonUiText('i18n-runtime.js'), true);
  assert.equal(looksLikeNonUiText('README.md'), true);
  assert.equal(looksLikeNonUiText('.gitignore'), true);
  assert.equal(looksLikeNonUiText('runtime/core.js'), true);
  assert.equal(looksLikeNonUiText('a'.repeat(121)), true);
  assert.equal(looksLikeNonUiText('New Conversation'), false);
  assert.equal(looksLikeNonUiText('2/5 steps'), false);
});

test('translateText 支持精确匹配并保留前后空白', () => {
  const exactMap = new Map([['New Conversation', '新建对话']]);
  assert.equal(
    translateText('  New Conversation \n', { exactMap }),
    '  新建对话 \n'
  );
});

test('translateText 支持正则模板替换', () => {
  const regexRules = compileRegexRules([
    { pattern: '^(\\d+) files? changed$', replace: '已变更 $1 个文件' },
  ]);
  assert.equal(translateText('3 files changed', { regexRules }), '已变更 3 个文件');
  assert.equal(translateText('1 file changed', { regexRules }), '已变更 1 个文件');
});

test('translateText 未命中时触发 onMissing 回调且不误报 URL', () => {
  const missing = [];
  const exactMap = new Map([['Save', '保存']]);

  assert.equal(
    translateText('Unknown Button', {
      exactMap,
      onMissing: (k) => missing.push(k),
    }),
    null
  );
  assert.equal(
    translateText('https://example.com', {
      exactMap,
      onMissing: (k) => missing.push(k),
    }),
    null
  );

  assert.deepEqual(missing, ['Unknown Button']);
});

test('filterLocaleCodes 支持按代码、母语名与英文名不区分大小写搜索', () => {
  const codes = ['en', 'zh-CN', 'zh-TW', 'ja-JP', 'ko-KR', 'de-DE'];
  const meta = {
    en: { native: 'English', english: 'Original' },
    'zh-CN': { native: '简体中文', english: 'Simplified Chinese' },
    'zh-TW': { native: '繁體中文', english: 'Traditional Chinese' },
    'ja-JP': { native: '日本語', english: 'Japanese' },
    'ko-KR': { native: '한국어', english: 'Korean' },
    'de-DE': { native: 'Deutsch', english: 'German' },
  };

  assert.deepEqual(filterLocaleCodes(codes, '', meta), codes);
  assert.deepEqual(filterLocaleCodes(codes, '中文', meta), ['zh-CN', 'zh-TW']);
  assert.deepEqual(filterLocaleCodes(codes, 'jap', meta), ['ja-JP']);
  assert.deepEqual(filterLocaleCodes(codes, 'DE', meta), ['de-DE']);
  assert.deepEqual(filterLocaleCodes(codes, '한국', meta), ['ko-KR']);
});

test('escapeHtml 正确转义 HTML 特殊字符防止 XSS', () => {
  assert.equal(
    escapeHtml('<script>"alert(\'xss\')" & test</script>'),
    '&lt;script&gt;&quot;alert(&#39;xss&#39;)&quot; &amp; test&lt;/script&gt;'
  );
});

test('isMonospaceFontFamily 准确识别代码查看器与终端的等宽字体', () => {
  assert.equal(isMonospaceFontFamily('ui-monospace, SFMono-Regular, Menlo, monospace'), true);
  assert.equal(isMonospaceFontFamily('"JetBrains Mono", Consolas, monospace'), true);
  assert.equal(isMonospaceFontFamily('"Roboto Mono", Courier'), true);
  assert.equal(isMonospaceFontFamily('"Google Sans", Inter, system-ui, sans-serif'), false);
  assert.equal(isMonospaceFontFamily(''), false);
});

test('classifyAriaLabelZone 准确识别对话名、项目名与文件内容保护区', () => {
  assert.equal(classifyAriaLabelZone('Conversation: Settings'), 'user-data-strict');
  assert.equal(classifyAriaLabelZone('Project: Proxy'), 'user-data-strict');
  assert.equal(classifyAriaLabelZone('Select project, current: Terminal'), 'user-data-strict');
  assert.equal(classifyAriaLabelZone('Edit title'), 'user-data-strict');
  assert.equal(classifyAriaLabelZone('Edits the conversation title'), 'user-data-strict');
  assert.equal(classifyAriaLabelZone('Edit project name'), 'user-data-strict');
  assert.equal(classifyAriaLabelZone('File path breadcrumbs'), 'user-data-strict');
  assert.equal(classifyAriaLabelZone('Work locally on antigravity-app-i18n'), 'user-data-strict');
  assert.equal(classifyAriaLabelZone('Worktree from main'), 'user-data-strict');

  assert.equal(classifyAriaLabelZone('File Viewer'), 'file-content-root');
  assert.equal(classifyAriaLabelZone('Review Changes'), 'file-content-root');
  assert.equal(classifyAriaLabelZone('Code Preview'), 'file-content-root');
  assert.equal(classifyAriaLabelZone('File Viewer header'), 'file-content-header');
  assert.equal(classifyAriaLabelZone('Review header'), 'file-content-header');
  assert.equal(classifyAriaLabelZone('File Explorer'), 'file-explorer-root');

  assert.equal(classifyAriaLabelZone('Settings'), null);
  assert.equal(classifyAriaLabelZone('Copy Content'), null);
  assert.equal(classifyAriaLabelZone(''), null);
  assert.equal(classifyAriaLabelZone(null), null);
});
