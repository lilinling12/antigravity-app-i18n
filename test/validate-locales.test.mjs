import assert from 'node:assert/strict';
import test from 'node:test';
import { validateLocales } from '../scripts/validate-locales.mjs';

test('所有语言包通过结构、重复 key 与捕获组校验', () => {
  const result = validateLocales();
  assert.equal(result.ok, true, result.errors.join('\n'));
  assert.ok(result.summary.length >= 2, '应至少包含 zh-CN 与 zh-TW 两个语言包');
});

test('zh-CN 与 zh-TW 的精确词条键保持完整对齐', () => {
  const result = validateLocales();
  const zhCN = result.localeKeySets.get('zh-CN');
  const zhTW = result.localeKeySets.get('zh-TW');

  assert.ok(zhCN && zhTW, 'zh-CN 与 zh-TW 词典均应存在');
  assert.deepEqual(Array.from(zhCN).sort(), Array.from(zhTW).sort());
});
