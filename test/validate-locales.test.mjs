import assert from 'node:assert/strict';
import test from 'node:test';
import { validateLocales } from '../scripts/validate-locales.mjs';

test('所有语言包通过结构、重复 key 与捕获组校验', () => {
  const result = validateLocales();
  assert.equal(result.ok, true, result.errors.join('\n'));
  assert.ok(
    result.summary.length >= 7,
    '应至少包含 zh-CN、zh-TW、ja-JP、ko-KR、es-ES、fr-FR、de-DE 七个语言包'
  );
});

test('所有语言包的精确词条键与 zh-CN 基准保持 100% 对齐', () => {
  const result = validateLocales();
  const baseKeys = result.localeKeySets.get('zh-CN');
  assert.ok(baseKeys, 'zh-CN 基准词典应存在');
  const sortedBase = Array.from(baseKeys).sort();

  for (const [locale, keySet] of result.localeKeySets.entries()) {
    if (locale === 'zh-CN') continue;
    assert.deepEqual(
      Array.from(keySet).sort(),
      sortedBase,
      `${locale} 的精确词条键与 zh-CN 不一致`
    );
  }
});
