import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

const IGNORE_DIRS = new Set(['.git', 'node_modules']);
const JS_EXTS = new Set(['.js', '.mjs']);
const TEXT_EXTS = new Set(['.js', '.mjs', '.json', '.yml', '.yaml']);

function collectFiles(dir, result = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (IGNORE_DIRS.has(entry.name)) continue;
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      collectFiles(fullPath, result);
    } else {
      result.push(fullPath);
    }
  }
  return result;
}

const files = collectFiles(ROOT_DIR);
let errors = 0;

for (const file of files) {
  const rel = path.relative(ROOT_DIR, file);
  const ext = path.extname(file);

  if (JS_EXTS.has(ext)) {
    const check = spawnSync(process.execPath, ['--check', file], {
      encoding: 'utf8',
    });
    if (check.status !== 0) {
      console.error(`[SYNTAX] ${rel}\n${check.stderr}`);
      errors += 1;
    }
  }

  if (TEXT_EXTS.has(ext)) {
    const raw = fs.readFileSync(file);
    if (raw.length >= 3 && raw[0] === 0xef && raw[1] === 0xbb && raw[2] === 0xbf) {
      console.error(`[BOM] ${rel} 不应包含 UTF-8 BOM`);
      errors += 1;
    }
    const text = raw.toString('utf8');
    if (text.length > 0 && !text.endsWith('\n')) {
      console.error(`[EOF] ${rel} 末尾缺少换行符`);
      errors += 1;
    }
    const lines = text.split(/\r?\n/);
    lines.forEach((line, idx) => {
      if (/[ \t]+$/.test(line)) {
        console.error(`[TRAILING] ${rel}:${idx + 1} 存在尾随空白字符`);
        errors += 1;
      }
    });
  }
}

if (errors > 0) {
  console.error(`\nLint 检查失败，共发现 ${errors} 个问题。`);
  process.exit(1);
}

console.log(`Lint 检查通过（共检查 ${files.length} 个文件）。`);
