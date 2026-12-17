import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const TEST_DIR = path.resolve(__dirname, '..', 'test');

const testFiles = fs
  .readdirSync(TEST_DIR)
  .filter((file) => file.endsWith('.test.mjs'))
  .sort()
  .map((file) => path.join(TEST_DIR, file));

if (testFiles.length === 0) {
  console.error(`未在 ${TEST_DIR} 中找到任何 *.test.mjs 测试文件。`);
  process.exit(1);
}

const result = spawnSync(process.execPath, ['--test', ...testFiles], {
  stdio: 'inherit',
});

process.exit(result.status ?? 1);
