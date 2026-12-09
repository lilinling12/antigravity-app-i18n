import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { resolveMacAppBundle } from '../launcher/resolve-app.mjs';

test('resolveMacAppBundle 从 Info.plist 解析 CFBundleExecutable', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'agy-mac-app-'));
  const appBundle = path.join(tmpDir, 'Antigravity.app');
  const contentsDir = path.join(appBundle, 'Contents');
  const macOsDir = path.join(contentsDir, 'MacOS');
  const expectedBin = path.join(macOsDir, 'Antigravity');

  fs.mkdirSync(macOsDir, { recursive: true });
  fs.writeFileSync(expectedBin, '');
  fs.writeFileSync(
    path.join(contentsDir, 'Info.plist'),
    `<?xml version="1.0" encoding="UTF-8"?>
<plist version="1.0"><dict>
  <key>CFBundleExecutable</key>
  <string>Antigravity</string>
</dict></plist>`
  );

  try {
    assert.equal(resolveMacAppBundle(appBundle), expectedBin);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('resolveMacAppBundle 在无 Info.plist 时回退扫描 Contents/MacOS', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'agy-mac-fallback-'));
  const appBundle = path.join(tmpDir, 'Antigravity.app');
  const macOsDir = path.join(appBundle, 'Contents', 'MacOS');
  const expectedBin = path.join(macOsDir, 'Antigravity');

  fs.mkdirSync(macOsDir, { recursive: true });
  fs.writeFileSync(expectedBin, '');

  try {
    assert.equal(resolveMacAppBundle(appBundle), expectedBin);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('resolveMacAppBundle 对普通二进制路径保持原样', () => {
  assert.equal(
    resolveMacAppBundle('C:\\Program Files\\Antigravity\\Antigravity.exe'),
    'C:\\Program Files\\Antigravity\\Antigravity.exe'
  );
});
