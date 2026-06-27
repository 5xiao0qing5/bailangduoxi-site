// 极简静态预览服务器（零依赖，离线可用）。用法：npm run dev
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

// 站点根目录 = 本文件所在 scripts/ 的上一级（即 主项目/）
const root = resolve(fileURLToPath(import.meta.url), '..', '..');
const port = Number(process.env.PORT) || 4173;

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.txt': 'text/plain; charset=utf-8',
};

const server = createServer(async (req, res) => {
  try {
    let urlPath;
    try {
      urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
    } catch {
      res.writeHead(400).end('400 Bad Request');
      return;
    }
    let filePath = normalize(join(root, urlPath));

    // 防目录穿越：解析后的路径必须仍在 root 之内
    if (filePath !== root && !filePath.startsWith(root + sep)) {
      res.writeHead(403).end('403 Forbidden');
      return;
    }
    if (urlPath.endsWith('/')) filePath = join(filePath, 'index.html');

    let body;
    try {
      body = await readFile(filePath);
    } catch {
      res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end('404 Not Found');
      return;
    }

    const type = MIME[extname(filePath).toLowerCase()] || 'application/octet-stream';
    res.writeHead(200, { 'Content-Type': type });
    res.end(body);
  } catch {
    res.writeHead(500).end('500 Internal Server Error');
  }
});

server.listen(port, () => {
  console.log(`\n  百浪多息の小站 预览中：\n  → http://localhost:${port}/\n  （Ctrl+C 退出）\n`);
});
