import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const LOCALES_DIR = path.resolve(__dirname, '..', 'locales');

/**
 * 估算正则表达式中的捕获组数量（忽略非捕获组 (?:...) 和转义括号）
 */
function countCaptureGroups(pattern) {
  const regex = new RegExp(`${pattern}|`);
  return regex.exec('').length - 1;
}

export function validateLocales(localesDir = LOCALES_DIR) {
  const errors = [];
  const summary = [];

  if (!fs.existsSync(localesDir)) {
    return {
      ok: false,
      errors: [`找不到 locales 目录: ${localesDir}`],
      summary,
    };
  }

  const localeNames = fs
    .readdirSync(localesDir, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .sort();

  if (localeNames.length === 0) {
    errors.push('locales 目录下没有任何语言子目录');
  }

  const localeKeySets = new Map();
  const localeRegexPatterns = new Map();

  for (const locale of localeNames) {
    const dir = path.join(localesDir, locale);
    const files = fs.readdirSync(dir).filter((f) => f.endsWith('.json')).sort();
    const seenKeys = new Map();
    const regexPatterns = [];
    let exactTotal = 0;
    let regexTotal = 0;

    for (const file of files) {
      const filePath = path.join(dir, file);
      let data;
      try {
        data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
      } catch (err) {
        errors.push(`${locale}/${file} JSON 解析失败: ${err.message}`);
        continue;
      }

      if (file === 'regex.json') {
        if (!Array.isArray(data)) {
          errors.push(`${locale}/${file} 必须是数组`);
          continue;
        }
        data.forEach((rule, idx) => {
          if (!rule || typeof rule.pattern !== 'string' || typeof rule.replace !== 'string') {
            errors.push(`${locale}/${file}[${idx}] 必须包含字符串类型的 pattern 和 replace`);
            return;
          }
          try {
            new RegExp(rule.pattern, rule.flags || '');
            const groupCount = countCaptureGroups(rule.pattern);
            const refs = Array.from(rule.replace.matchAll(/\$(\d+)/g)).map((m) => Number(m[1]));
            for (const ref of refs) {
              if (ref > groupCount) {
                errors.push(
                  `${locale}/${file}[${idx}] 引用了 $${ref}，但 pattern 仅有 ${groupCount} 个捕获组`
                );
              }
            }
          } catch (err) {
            errors.push(`${locale}/${file}[${idx}] 正则语法错误: ${err.message}`);
          }
          regexPatterns.push(rule.pattern);
          regexTotal += 1;
        });
      } else {
        if (!data || typeof data !== 'object' || Array.isArray(data)) {
          errors.push(`${locale}/${file} 必须是键值对象`);
          continue;
        }
        for (const [key, value] of Object.entries(data)) {
          if (!key.trim()) {
            errors.push(`${locale}/${file} 存在空白 key`);
          }
          if (typeof value !== 'string' || !value.trim()) {
            errors.push(`${locale}/${file} 中 "${key}" 的译文必须是非空字符串`);
          }
          if (seenKeys.has(key)) {
            errors.push(
              `${locale}/${file} 存在重复 key "${key}"（已在 ${seenKeys.get(key)} 中定义）`
            );
          } else {
            seenKeys.set(key, file);
          }
          exactTotal += 1;
        }
      }
    }

    localeKeySets.set(locale, new Set(seenKeys.keys()));
    localeRegexPatterns.set(locale, regexPatterns);
    summary.push({ locale, exactTotal, regexTotal });
  }

  return {
    ok: errors.length === 0,
    errors,
    summary,
    localeKeySets,
    localeRegexPatterns,
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  const result = validateLocales();
  for (const item of result.summary) {
    console.log(
      `[OK] ${item.locale}: 精确词条 ${item.exactTotal} 条，正则规则 ${item.regexTotal} 条`
    );
  }
  if (!result.ok) {
    for (const err of result.errors) {
      console.error(`[ERROR] ${err}`);
    }
    console.error(`\n校验失败，共发现 ${result.errors.length} 个问题。`);
    process.exit(1);
  }
  console.log('\n所有语言包校验通过！');
}
