import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

const locale = process.argv[2] || 'zh-CN';
const missingFile = path.join(ROOT_DIR, 'missing-keys.json');
const localeDir = path.join(ROOT_DIR, 'locales', locale);
const outputFile = path.join(ROOT_DIR, `todo-${locale}.json`);

if (!fs.existsSync(missingFile)) {
  console.error('未找到 missing-keys.json，请先运行 npm run dev:collect 采集词条。');
  process.exit(1);
}

const existingKeys = new Set();
for (const file of fs.readdirSync(localeDir).filter((f) => f.endsWith('.json'))) {
  if (file === 'regex.json') continue;
  const data = JSON.parse(fs.readFileSync(path.join(localeDir, file), 'utf8'));
  for (const key of Object.keys(data)) existingKeys.add(key);
}

const missing = JSON.parse(fs.readFileSync(missingFile, 'utf8'));
const pending = {};
for (const key of missing) {
  if (!existingKeys.has(key)) {
    pending[key] = '';
  }
}

const count = Object.keys(pending).length;
fs.writeFileSync(outputFile, JSON.stringify(pending, null, 2) + '\n', 'utf8');
console.log(`已筛选出 ${count} 条待翻译词条，输出至: ${outputFile}`);
