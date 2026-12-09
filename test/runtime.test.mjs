import assert from 'node:assert/strict';
import test from 'node:test';
import {
  compileRegexRules,
  looksLikeNonUiText,
  translateText,
} from '../runtime/core.mjs';

test('looksLikeNonUiText 跳过 URL、文件路径、纯数字与超长文本', () => {
  assert.equal(looksLikeNonUiText(''), true);
  assert.equal(looksLikeNonUiText('12345'), true);
  assert.equal(looksLikeNonUiText('https://github.com/lilinling12'), true);
  assert.equal(looksLikeNonUiText('C:\\Users\\admin\\file.txt'), true);
  assert.equal(looksLikeNonUiText('/usr/local/bin/node'), true);
  assert.equal(looksLikeNonUiText('a'.repeat(121)), true);
  assert.equal(looksLikeNonUiText('New Conversation'), false);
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
