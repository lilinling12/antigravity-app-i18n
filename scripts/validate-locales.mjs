import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const LOCALES_DIR = path.resolve(__dirname, '..', 'locales');

let errorCount = 0;

function fail(message) {
  console.error(`[ERROR] ${message}`);
  errorCount += 1;
}

if (!fs.existsSync(LOCALES_DIR)) {
  fail(`找不到 locales 目录: ${LOCALES_DIR}`);
  process.exit(1);
}

const localeNames = fs
  .readdirSync(LOCALES_DIR, { withFileTypes: true })
  .filter((d) => d.isDirectory())
  .map((d) => d.name)
  .sort();

if (localeNames.length === 0) {
  fail('locales 目录下没有任何语言子目录');
}

for (const locale of localeNames) {
  const dir = path.join(LOCALES_DIR, locale);
  const files = fs.readdirSync(dir).filter((f) => f.endsWith('.json')).sort();
  const seenKeys = new Map();
  let exactTotal = 0;
  let regexTotal = 0;

  for (const file of files) {
    const filePath = path.join(dir, file);
    let data;
    try {
      data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    } catch (err) {
      fail(`${locale}/${file} JSON 解析失败: ${err.message}`);
      continue;
    }

    if (file === 'regex.json') {
      if (!Array.isArray(data)) {
        fail(`${locale}/${file} 必须是数组`);
        continue;
      }
      data.forEach((rule, idx) => {
        if (!rule || typeof rule.pattern !== 'string' || typeof rule.replace !== 'string') {
          fail(`${locale}/${file}[${idx}] 必须包含字符串类型的 pattern 和 replace`);
          return;
        }
        try {
          // 校验正则表达式语法
          new RegExp(rule.pattern, rule.flags || '');
        } catch (err) {
          fail(`${locale}/${file}[${idx}] 正则语法错误: ${err.message}`);
        }
        regexTotal += 1;
      });
    } else {
      if (!data || typeof data !== 'object' || Array.isArray(data)) {
        fail(`${locale}/${file} 必须是键值对象`);
        continue;
      }
      for (const [key, value] of Object.entries(data)) {
        if (!key.trim()) {
          fail(`${locale}/${file} 存在空白 key`);
        }
        if (typeof value !== 'string' || !value.trim()) {
          fail(`${locale}/${file} 中 "${key}" 的译文必须是非空字符串`);
        }
        if (seenKeys.has(key)) {
          fail(
            `${locale}/${file} 存在重复 key "${key}"（已在 ${seenKeys.get(key)} 中定义）`
          );
        } else {
          seenKeys.set(key, file);
        }
        exactTotal += 1;
      }
    }
  }

  console.log(
    `[OK] ${locale}: 精确词条 ${exactTotal} 条，正则规则 ${regexTotal} 条`
  );
}

if (errorCount > 0) {
  console.error(`\n校验失败，共发现 ${errorCount} 个问题。`);
  process.exit(1);
}

console.log('\n所有语言包校验通过！');
