import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { findAntigravityExecutable } from '../launcher/resolve-app.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

function parseArgs(argv) {
  const options = {
    locale: 'zh-CN',
    appPath: process.env.ANTIGRAVITY_APP_PATH || '',
    name: '',
  };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--locale' && argv[i + 1]) {
      options.locale = argv[++i];
    } else if (arg === '--app' && argv[i + 1]) {
      options.appPath = argv[++i];
    } else if (arg === '--name' && argv[i + 1]) {
      options.name = argv[++i];
    }
  }
  return options;
}

function getDefaultShortcutName(locale) {
  if (locale === 'zh-CN') return 'Antigravity (中文)';
  if (locale === 'zh-TW') return 'Antigravity (繁體中文)';
  if (locale === 'ja-JP') return 'Antigravity (日本語)';
  if (locale === 'ko-KR') return 'Antigravity (한국어)';
  if (locale === 'es-ES') return 'Antigravity (Español)';
  if (locale === 'fr-FR') return 'Antigravity (Français)';
  if (locale === 'de-DE') return 'Antigravity (Deutsch)';
  return `Antigravity (${locale})`;
}

function escapePsSingleQuoted(str) {
  return str.replace(/'/g, "''");
}

function installWindowsShortcut({ locale, name, exePath }) {
  const vbsPath = path.join(ROOT_DIR, 'launcher', 'silent-win.vbs');
  const vbsArgs = `//B //Nologo "${vbsPath}" --locale "${locale}"`;

  const psScript = `
$ErrorActionPreference = 'Stop'
$desktop = [Environment]::GetFolderPath('Desktop')
$lnkPath = Join-Path $desktop '${escapePsSingleQuoted(name)}.lnk'
$shell = New-Object -ComObject WScript.Shell
$shortcut = $shell.CreateShortcut($lnkPath)
$shortcut.TargetPath = 'wscript.exe'
$shortcut.Arguments = '${escapePsSingleQuoted(vbsArgs)}'
$shortcut.WorkingDirectory = '${escapePsSingleQuoted(ROOT_DIR)}'
$shortcut.Description = 'Launch Antigravity 2.0 with ${escapePsSingleQuoted(locale)} localization'
${exePath ? `$shortcut.IconLocation = '${escapePsSingleQuoted(exePath)},0'` : ''}
$shortcut.Save()
Write-Output $lnkPath
`;

  const result = spawnSync('powershell.exe', ['-NoProfile', '-Command', psScript], {
    encoding: 'utf8',
  });
  if (result.status !== 0) {
    throw new Error(result.stderr || '创建 Windows 桌面快捷方式失败');
  }
  const createdPath = result.stdout.trim();
  console.log(`[OK] 已创建 Windows 无黑框桌面快捷方式: ${createdPath}`);
}

function installMacAppShortcut({ locale, name, exePath }) {
  const appsDir = path.join(os.homedir(), 'Applications');
  const appDir = path.join(appsDir, `${name}.app`);
  const contentsDir = path.join(appDir, 'Contents');
  const macOsDir = path.join(contentsDir, 'MacOS');
  const resourcesDir = path.join(contentsDir, 'Resources');

  fs.mkdirSync(macOsDir, { recursive: true });
  fs.mkdirSync(resourcesDir, { recursive: true });

  // 尝试复用原版 .app 图标
  let iconName = '';
  if (exePath && exePath.includes('.app/Contents/MacOS/')) {
    const origResources = path.join(
      exePath.split('.app/Contents/MacOS/')[0] + '.app',
      'Contents',
      'Resources'
    );
    if (fs.existsSync(origResources)) {
      const icns = fs.readdirSync(origResources).find((f) => f.endsWith('.icns'));
      if (icns) {
        fs.copyFileSync(path.join(origResources, icns), path.join(resourcesDir, icns));
        iconName = icns;
      }
    }
  }

  const infoPlist = `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>CFBundleName</key>
  <string>${name}</string>
  <key>CFBundleDisplayName</key>
  <string>${name}</string>
  <key>CFBundleIdentifier</key>
  <string>com.community.antigravity-app-i18n.${locale.toLowerCase()}</string>
  <key>CFBundleVersion</key>
  <string>1.0.0</string>
  <key>CFBundleExecutable</key>
  <string>launch</string>
  ${iconName ? `<key>CFBundleIconFile</key>\n  <string>${iconName}</string>` : ''}
</dict>
</plist>
`;
  fs.writeFileSync(path.join(contentsDir, 'Info.plist'), infoPlist, 'utf8');

  const launcherScript = `#!/bin/bash
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
NODE_BIN="${process.execPath}"
if [ ! -x "$NODE_BIN" ]; then
  NODE_BIN="$(command -v node)"
fi
exec "$NODE_BIN" "${path.join(ROOT_DIR, 'launcher', 'index.mjs')}" --locale "${locale}"
`;
  const launchFile = path.join(macOsDir, 'launch');
  fs.writeFileSync(launchFile, launcherScript, { mode: 0o755 });
  console.log(`[OK] 已创建 macOS 应用启动器: ${appDir}`);
  console.log('你可以直接从 ~/Applications 启动，或将其拖入 Dock 栏。');
}

function installLinuxDesktopEntry({ locale, name }) {
  const appsDir = path.join(os.homedir(), '.local', 'share', 'applications');
  fs.mkdirSync(appsDir, { recursive: true });
  const desktopFile = path.join(
    appsDir,
    `antigravity-i18n-${locale.toLowerCase()}.desktop`
  );
  const content = `[Desktop Entry]
Type=Application
Name=${name}
Comment=Launch Antigravity 2.0 with ${locale} localization
Exec="${process.execPath}" "${path.join(ROOT_DIR, 'launcher', 'index.mjs')}" --locale "${locale}"
Path=${ROOT_DIR}
Terminal=false
Categories=Development;Utility;
`;
  fs.writeFileSync(desktopFile, content, 'utf8');
  console.log(`[OK] 已创建 Linux 桌面启动器: ${desktopFile}`);
}

function main() {
  const options = parseArgs(process.argv.slice(2));
  const localeDir = path.join(ROOT_DIR, 'locales', options.locale);
  if (!fs.existsSync(localeDir)) {
    throw new Error(`找不到语言包目录: ${localeDir}`);
  }

  let exePath = '';
  try {
    exePath = findAntigravityExecutable(options.appPath, ROOT_DIR);
  } catch {
    // 未找到时仍允许创建快捷方式，仅跳过原版图标复用
  }

  const name = options.name || getDefaultShortcutName(options.locale);
  if (process.platform === 'win32') {
    installWindowsShortcut({ locale: options.locale, name, exePath });
  } else if (process.platform === 'darwin') {
    installMacAppShortcut({ locale: options.locale, name, exePath });
  } else {
    installLinuxDesktopEntry({ locale: options.locale, name });
  }
}

try {
  main();
} catch (err) {
  console.error(`[error] ${err.message}`);
  process.exit(1);
}
