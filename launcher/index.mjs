#!/usr/bin/env node
import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

function parseArgs(argv) {
  const options = {
    appPath: process.env.ANTIGRAVITY_APP_PATH || '',
    locale: 'zh-CN',
    port: 0,
    poc: false,
    devCollect: false,
  };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--poc') {
      options.poc = true;
    } else if (arg === '--dev-collect') {
      options.devCollect = true;
    } else if (arg === '--app' && argv[i + 1]) {
      options.appPath = argv[++i];
    } else if (arg === '--locale' && argv[i + 1]) {
      options.locale = argv[++i];
    } else if (arg === '--port' && argv[i + 1]) {
      options.port = Number(argv[++i]) || 0;
    }
  }
  return options;
}

function findAntigravityExecutable(explicitPath) {
  if (explicitPath) {
    if (fs.existsSync(explicitPath)) return explicitPath;
    throw new Error(`指定的 Antigravity 路径不存在: ${explicitPath}`);
  }

  const localConfigPath = path.join(ROOT_DIR, 'config.local.json');
  if (fs.existsSync(localConfigPath)) {
    try {
      const cfg = JSON.parse(fs.readFileSync(localConfigPath, 'utf8'));
      if (cfg.appPath && fs.existsSync(cfg.appPath)) return cfg.appPath;
    } catch {
      // 忽略无效的本地配置
    }
  }

  const candidates = [];
  if (process.platform === 'win32') {
    const localAppData = process.env.LOCALAPPDATA || '';
    const programFiles = process.env.ProgramFiles || 'C:\\Program Files';
    candidates.push(
      path.join(localAppData, 'Programs', 'Antigravity', 'Antigravity.exe'),
      path.join(localAppData, 'Antigravity', 'Antigravity.exe'),
      path.join(programFiles, 'Antigravity', 'Antigravity.exe')
    );
  } else if (process.platform === 'darwin') {
    candidates.push(
      '/Applications/Antigravity.app/Contents/MacOS/Antigravity',
      path.join(os.homedir(), 'Applications/Antigravity.app/Contents/MacOS/Antigravity')
    );
  } else {
    candidates.push('/usr/bin/antigravity', '/usr/local/bin/antigravity');
  }

  for (const candidate of candidates) {
    if (candidate && fs.existsSync(candidate)) return candidate;
  }

  throw new Error(
    '未能自动定位 Antigravity 2.0 可执行文件。\n' +
      '请通过 --app "<路径>" 参数或环境变量 ANTIGRAVITY_APP_PATH 指定路径，' +
      '或在项目根目录创建 config.local.json 写入 {"appPath": "..."}。'
  );
}

function getFreeLocalPort() {
  return new Promise((resolve, reject) => {
    const server = net.createServer();
    server.unref();
    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const address = server.address();
      const port = typeof address === 'object' && address ? address.port : 9222;
      server.close(() => resolve(port));
    });
  });
}

function loadLocaleBundle(locale) {
  const localeDir = path.join(ROOT_DIR, 'locales', locale);
  if (!fs.existsSync(localeDir)) {
    throw new Error(`找不到语言包目录: ${localeDir}`);
  }

  const exact = {};
  const regex = [];
  const files = fs.readdirSync(localeDir).filter((f) => f.endsWith('.json')).sort();

  for (const file of files) {
    const fullPath = path.join(localeDir, file);
    const data = JSON.parse(fs.readFileSync(fullPath, 'utf8'));
    if (file === 'regex.json') {
      if (Array.isArray(data)) {
        regex.push(...data);
      }
    } else {
      Object.assign(exact, data);
    }
  }

  return { exact, regex };
}

function fetchJson(url) {
  return new Promise((resolve, reject) => {
    const req = http.get(url, { timeout: 2000 }, (res) => {
      let body = '';
      res.setEncoding('utf8');
      res.on('data', (chunk) => {
        body += chunk;
      });
      res.on('end', () => {
        try {
          resolve(JSON.parse(body));
        } catch (err) {
          reject(err);
        }
      });
    });
    req.on('timeout', () => {
      req.destroy(new Error('HTTP timeout'));
    });
    req.on('error', reject);
  });
}

/**
 * 极简零依赖本地 WebSocket 客户端（RFC 6455，仅用于 127.0.0.1 CDP 通信）
 */
class MinimalCdpClient {
  constructor(wsUrl) {
    this.wsUrl = new URL(wsUrl);
    this.socket = null;
    this.buffer = Buffer.alloc(0);
    this.nextId = 1;
    this.pending = new Map();
    this.closed = false;
  }

  connect() {
    return new Promise((resolve, reject) => {
      const key = crypto.randomBytes(16).toString('base64');
      const req = http.request({
        host: this.wsUrl.hostname,
        port: Number(this.wsUrl.port),
        path: `${this.wsUrl.pathname}${this.wsUrl.search}`,
        headers: {
          Connection: 'Upgrade',
          Upgrade: 'websocket',
          'Sec-WebSocket-Key': key,
          'Sec-WebSocket-Version': '13',
        },
      });

      req.on('upgrade', (_res, socket, head) => {
        this.socket = socket;
        if (head && head.length > 0) {
          this.onData(head);
        }
        socket.on('data', (chunk) => this.onData(chunk));
        socket.on('close', () => this.onClose());
        socket.on('error', () => this.onClose());
        resolve();
      });

      req.on('error', reject);
      req.end();
    });
  }

  send(method, params = {}) {
    if (this.closed || !this.socket) {
      return Promise.reject(new Error('CDP 连接已关闭'));
    }
    const id = this.nextId++;
    const payload = JSON.stringify({ id, method, params });
    this.writeTextFrame(payload);

    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
    });
  }

  writeTextFrame(text) {
    const payload = Buffer.from(text, 'utf8');
    const mask = crypto.randomBytes(4);
    const length = payload.length;

    let header;
    if (length < 126) {
      header = Buffer.alloc(6);
      header[0] = 0x81;
      header[1] = 0x80 | length;
      mask.copy(header, 2);
    } else if (length < 65536) {
      header = Buffer.alloc(8);
      header[0] = 0x81;
      header[1] = 0x80 | 126;
      header.writeUInt16BE(length, 2);
      mask.copy(header, 4);
    } else {
      header = Buffer.alloc(14);
      header[0] = 0x81;
      header[1] = 0x80 | 127;
      header.writeBigUInt64BE(BigInt(length), 2);
      mask.copy(header, 10);
    }

    const masked = Buffer.allocUnsafe(length);
    for (let i = 0; i < length; i += 1) {
      masked[i] = payload[i] ^ mask[i & 3];
    }
    this.socket.write(Buffer.concat([header, masked]));
  }

  onData(chunk) {
    this.buffer = Buffer.concat([this.buffer, chunk]);
    while (this.buffer.length >= 2) {
      const opcode = this.buffer[0] & 0x0f;
      const masked = (this.buffer[1] & 0x80) !== 0;
      let length = this.buffer[1] & 0x7f;
      let offset = 2;

      if (length === 126) {
        if (this.buffer.length < 4) return;
        length = this.buffer.readUInt16BE(2);
        offset = 4;
      } else if (length === 127) {
        if (this.buffer.length < 10) return;
        length = Number(this.buffer.readBigUInt64BE(2));
        offset = 10;
      }

      if (masked) offset += 4;
      if (this.buffer.length < offset + length) return;

      const payload = this.buffer.subarray(offset, offset + length);
      this.buffer = this.buffer.subarray(offset + length);

      if (opcode === 0x8) {
        this.close();
        return;
      }
      if (opcode === 0x1) {
        this.handleMessage(payload.toString('utf8'));
      }
    }
  }

  handleMessage(raw) {
    try {
      const msg = JSON.parse(raw);
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) {
          reject(new Error(msg.error.message || 'CDP error'));
        } else {
          resolve(msg.result);
        }
      }
    } catch {
      // 忽略非 JSON 消息
    }
  }

  onClose() {
    this.closed = true;
    for (const { reject } of this.pending.values()) {
      reject(new Error('CDP 连接已断开'));
    }
    this.pending.clear();
  }

  close() {
    this.closed = true;
    if (this.socket) {
      this.socket.destroy();
      this.socket = null;
    }
  }
}

async function waitForTargets(port, timeoutMs = 15000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      const list = await fetchJson(`http://127.0.0.1:${port}/json`);
      if (Array.isArray(list) && list.length > 0) {
        return list;
      }
    } catch {
      // 等待应用初始化调试端口
    }
    await new Promise((r) => setTimeout(r, 400));
  }
  return [];
}

async function injectToTarget(target, runtimeSource, bundle, devCollect) {
  const client = new MinimalCdpClient(target.webSocketDebuggerUrl);
  await client.connect();

  const payload = JSON.stringify({
    exact: bundle.exact,
    regex: bundle.regex,
    collectMissing: devCollect,
  });

  const evalScript = `${runtimeSource}\nwindow.__ANTIGRAVITY_I18N__.applyConfig(${payload});`;
  await client.send('Runtime.evaluate', {
    expression: evalScript,
    returnByValue: true,
  });

  return client;
}

async function main() {
  const options = parseArgs(process.argv.slice(2));
  const appPath = findAntigravityExecutable(options.appPath);
  const port = options.port || (await getFreeLocalPort());
  const runtimeSource = fs.readFileSync(
    path.join(ROOT_DIR, 'runtime', 'i18n-runtime.js'),
    'utf8'
  );

  console.log(`[launcher] 启动目标: ${appPath}`);
  console.log(`[launcher] 本地调试端口: 127.0.0.1:${port}`);

  const child = spawn(appPath, [`--remote-debugging-port=${port}`], {
    stdio: 'ignore',
    detached: false,
  });

  const targets = await waitForTargets(port, 15000);
  if (targets.length === 0) {
    console.error(
      '[launcher] 未能连接到本地 CDP 端口。\n' +
        '可能原因：\n' +
        '1. Antigravity 2.0 已在后台运行（请先完全退出后再通过本启动器打开）；\n' +
        '2. 官方 Electron 构建禁用了 --remote-debugging-port 参数。'
    );
    process.exitCode = 1;
    return;
  }

  const pageTargets = targets.filter(
    (t) => t.type === 'page' && t.webSocketDebuggerUrl
  );

  if (options.poc) {
    console.log(`[poc] 连通成功！共发现 ${pageTargets.length} 个页面目标：`);
    for (const t of pageTargets) {
      console.log(`  - ${t.title || '(untitled)'} | ${t.url}`);
    }
    console.log('[poc] 验证通过，你可以直接运行 npm start 启用中文语言包。');
    return;
  }

  let bundle = loadLocaleBundle(options.locale);
  const clients = new Map();

  async function syncTargets() {
    try {
      const currentTargets = await fetchJson(`http://127.0.0.1:${port}/json`);
      const pages = currentTargets.filter(
        (t) => t.type === 'page' && t.webSocketDebuggerUrl
      );

      for (const page of pages) {
        if (!clients.has(page.id) || clients.get(page.id).closed) {
          try {
            const client = await injectToTarget(
              page,
              runtimeSource,
              bundle,
              options.devCollect
            );
            clients.set(page.id, client);
            console.log(`[i18n] 已注入页面: ${page.title || page.url}`);
          } catch (err) {
            console.warn(`[i18n] 页面注入失败 (${page.id}): ${err.message}`);
          }
        }
      }
    } catch {
      // 应用可能正在退出
    }
  }

  await syncTargets();
  console.log(
    `[i18n] 语言包 ${options.locale} 已生效（精确词条 ${Object.keys(bundle.exact).length} 条，正则 ${bundle.regex.length} 条）。按 Alt+Shift+L 可切换原文。`
  );

  // 周期检测新打开的窗口 / 页面
  const pollTimer = setInterval(syncTargets, 3000);

  // 监听词典目录变化实现热重载
  const localeDir = path.join(ROOT_DIR, 'locales', options.locale);
  let reloadTimer = null;
  const watcher = fs.watch(localeDir, () => {
    clearTimeout(reloadTimer);
    reloadTimer = setTimeout(async () => {
      try {
        bundle = loadLocaleBundle(options.locale);
        const payload = JSON.stringify({
          exact: bundle.exact,
          regex: bundle.regex,
          collectMissing: options.devCollect,
        });
        for (const client of clients.values()) {
          if (!client.closed) {
            await client.send('Runtime.evaluate', {
              expression: `window.__ANTIGRAVITY_I18N__?.applyConfig(${payload});`,
            });
          }
        }
        console.log('[i18n] 检测到词典更新，已完成热重载。');
      } catch (err) {
        console.warn(`[i18n] 热重载失败: ${err.message}`);
      }
    }, 250);
  });

  // 开发者模式：定期导出未命中词条
  let collectTimer = null;
  if (options.devCollect) {
    const missingFile = path.join(ROOT_DIR, 'missing-keys.json');
    collectTimer = setInterval(async () => {
      const merged = new Set();
      if (fs.existsSync(missingFile)) {
        try {
          const prev = JSON.parse(fs.readFileSync(missingFile, 'utf8'));
          for (const item of prev) merged.add(item);
        } catch {
          // 忽略损坏文件
        }
      }
      for (const client of clients.values()) {
        if (client.closed) continue;
        try {
          const res = await client.send('Runtime.evaluate', {
            expression: 'window.__ANTIGRAVITY_I18N__?.dumpMissing() || []',
            returnByValue: true,
          });
          const keys = res?.result?.value || [];
          for (const k of keys) merged.add(k);
        } catch {
          // 忽略单次拉取失败
        }
      }
      fs.writeFileSync(
        missingFile,
        JSON.stringify(Array.from(merged).sort(), null, 2) + '\n',
        'utf8'
      );
    }, 5000);
    console.log('[dev] 已开启未命中词条采集，结果将持续写入 missing-keys.json');
  }

  child.on('exit', () => {
    clearInterval(pollTimer);
    if (collectTimer) clearInterval(collectTimer);
    watcher.close();
    for (const client of clients.values()) client.close();
    console.log('[launcher] Antigravity 已退出，语言包进程结束。');
  });
}

main().catch((err) => {
  console.error(`[error] ${err.message}`);
  process.exit(1);
});
