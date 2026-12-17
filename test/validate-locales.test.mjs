import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { validateLocales } from '../scripts/validate-locales.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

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

test('所有语言包的 regex.json 正则规则与 zh-CN 基准保持 100% 对齐', () => {
  const result = validateLocales();
  const basePatterns = result.localeRegexPatterns.get('zh-CN');
  assert.ok(basePatterns && basePatterns.length > 0, 'zh-CN 正则词典应存在');

  for (const [locale, patterns] of result.localeRegexPatterns.entries()) {
    if (locale === 'zh-CN') continue;
    assert.deepEqual(
      patterns,
      basePatterns,
      `${locale} 的 regex.json pattern 与 zh-CN 不一致`
    );
  }
});

test('所有语言包均有对应的完整多语言 README，且二级章节与主 README 对齐', () => {
  const result = validateLocales();
  const mainReadme = fs.readFileSync(path.join(ROOT_DIR, 'README.md'), 'utf8');
  const mainH2Count = (mainReadme.match(/^## /gm) || []).length;
  assert.ok(mainH2Count >= 10, '主 README.md 应包含完整的 10 个二级章节');

  for (const { locale } of result.summary) {
    const docPath = path.join(ROOT_DIR, 'docs', 'i18n', `README.${locale}.md`);
    assert.equal(fs.existsSync(docPath), true, `缺少多语言文档: docs/i18n/README.${locale}.md`);

    const content = fs.readFileSync(docPath, 'utf8');
    const h2Count = (content.match(/^## /gm) || []).length;
    assert.equal(
      h2Count,
      mainH2Count,
      `docs/i18n/README.${locale}.md 二级章节数 (${h2Count}) 与主 README.md (${mainH2Count}) 不一致`
    );
    assert.ok(
      content.includes('core.js') &&
        content.includes('picker-ui.js') &&
        content.includes('i18n/') &&
        content.includes('config.local.json'),
      `docs/i18n/README.${locale}.md 缺少最新目录结构或 config.local.json 说明`
    );
  }
});
