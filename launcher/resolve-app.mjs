import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

/**
 * 若传入 macOS 的 .app 目录，自动解析出 Contents/MacOS 下的实际可执行文件路径。
 * 优先读取 Contents/Info.plist 中的 CFBundleExecutable，找不到时回退到 Contents/MacOS 下首个文件。
 */
export function resolveMacAppBundle(appPath) {
  if (!appPath || !appPath.endsWith('.app')) {
    return appPath;
  }

  let stat;
  try {
    stat = fs.statSync(appPath);
  } catch {
    return appPath;
  }
  if (!stat.isDirectory()) {
    return appPath;
  }

  const infoPlistPath = path.join(appPath, 'Contents', 'Info.plist');
  if (fs.existsSync(infoPlistPath)) {
    try {
      const plist = fs.readFileSync(infoPlistPath, 'utf8');
      const match = plist.match(
        /<key>\s*CFBundleExecutable\s*<\/key>\s*<string>\s*([^<]+?)\s*<\/string>/
      );
      if (match && match[1]) {
        const candidate = path.join(appPath, 'Contents', 'MacOS', match[1].trim());
        if (fs.existsSync(candidate)) {
          return candidate;
        }
      }
    } catch {
      // 二进制 plist 或读取失败时回退到目录扫描
    }
  }

  const macOsDir = path.join(appPath, 'Contents', 'MacOS');
  if (fs.existsSync(macOsDir)) {
    const entries = fs
      .readdirSync(macOsDir, { withFileTypes: true })
      .filter((entry) => entry.isFile())
      .map((entry) => entry.name)
      .sort();
    if (entries.length > 0) {
      return path.join(macOsDir, entries[0]);
    }
  }

  return appPath;
}

export function findAntigravityExecutable(explicitPath, rootDir, platform = process.platform) {
  if (explicitPath) {
    const resolved = resolveMacAppBundle(explicitPath);
    if (fs.existsSync(resolved)) return resolved;
    throw new Error(`指定的 Antigravity 路径不存在: ${explicitPath}`);
  }

  if (rootDir) {
    const localConfigPath = path.join(rootDir, 'config.local.json');
    if (fs.existsSync(localConfigPath)) {
      try {
        const cfg = JSON.parse(fs.readFileSync(localConfigPath, 'utf8'));
        if (cfg.appPath) {
          const resolved = resolveMacAppBundle(cfg.appPath);
          if (fs.existsSync(resolved)) return resolved;
        }
      } catch {
        // 忽略无效的本地配置
      }
    }
  }

  const candidates = [];
  if (platform === 'win32') {
    const localAppData = process.env.LOCALAPPDATA || '';
    const programFiles = process.env.ProgramFiles || 'C:\\Program Files';
    candidates.push(
      path.join(localAppData, 'Programs', 'Antigravity', 'Antigravity.exe'),
      path.join(localAppData, 'Antigravity', 'Antigravity.exe'),
      path.join(programFiles, 'Antigravity', 'Antigravity.exe')
    );
  } else if (platform === 'darwin') {
    candidates.push(
      '/Applications/Antigravity.app',
      path.join(os.homedir(), 'Applications', 'Antigravity.app')
    );
  } else {
    candidates.push('/usr/bin/antigravity', '/usr/local/bin/antigravity');
  }

  for (const candidate of candidates) {
    if (!candidate) continue;
    const resolved = resolveMacAppBundle(candidate);
    if (fs.existsSync(resolved) && fs.statSync(resolved).isFile()) {
      return resolved;
    }
  }

  throw new Error(
    '未能自动定位 Antigravity 2.0 可执行文件。\n' +
      '请通过 --app "<路径>" 参数或环境变量 ANTIGRAVITY_APP_PATH 指定路径（macOS 可直接传 .app 路径），' +
      '或在项目根目录创建 config.local.json 写入 {"appPath": "..."}。'
  );
}
