import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const distDir = path.resolve(__dirname, '../dist');
const uid = typeof process.getuid === 'function' ? String(process.getuid()) : 'user';
const runtimeDir = path.join(os.tmpdir(), `cat-weather-${uid}`);
fs.mkdirSync(runtimeDir, { recursive: true, mode: 0o700 });
const stateFile = path.join(runtimeDir, 'server.json');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
};

if (!fs.existsSync(path.join(distDir, 'index.html'))) {
  console.error('Missing dist/index.html. Run `npm run build` first.');
  process.exit(1);
}

function createServer() {
  return http.createServer((req, res) => {
    const method = req.method || 'GET';
    if (method !== 'GET' && method !== 'HEAD') {
      res.writeHead(405, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Method Not Allowed');
      return;
    }

    let pathname = '/';
    try {
      pathname = decodeURIComponent(new URL(req.url || '/', 'http://127.0.0.1').pathname);
    } catch {
      res.writeHead(400);
      res.end('Bad Request');
      return;
    }

    if (pathname === '/__cat_weather_health') {
      res.writeHead(200, {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-store',
      });
      res.end(JSON.stringify({ app: 'cat-weather', pid: process.pid }));
      return;
    }

    const relPath = pathname === '/' ? 'index.html' : pathname.replace(/^\/+/, '');
    let filePath = path.resolve(distDir, relPath);

    // Prevent directory traversal outside dist/
    if (!filePath.startsWith(distDir + path.sep) && filePath !== distDir) {
      res.writeHead(403);
      res.end('Forbidden');
      return;
    }

    if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
      // SPA fallback for routes without file extension
      if (!path.extname(relPath)) {
        filePath = path.join(distDir, 'index.html');
      } else {
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Not Found');
        return;
      }
    }

    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';
    const isFingerprintedAsset = filePath.startsWith(path.join(distDir, 'assets') + path.sep);
    const cacheControl = isFingerprintedAsset
      ? 'public, max-age=31536000, immutable'
      : 'no-cache';

    res.writeHead(200, {
      'Content-Type': contentType,
      'Cache-Control': cacheControl,
    });

    if (method === 'HEAD') {
      res.end();
      return;
    }

    fs.createReadStream(filePath).pipe(res);
  });
}

function listenOnPort(server, port) {
  return new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(port, '127.0.0.1', () => {
      server.off('error', reject);
      resolve();
    });
  });
}

async function start() {
  const server = createServer();
  let boundPort = null;

  for (let port = 4173; port <= 4185; port += 1) {
    try {
      await listenOnPort(server, port);
      boundPort = port;
      break;
    } catch (err) {
      if (err && err.code === 'EADDRINUSE') continue;
      throw err;
    }
  }

  if (boundPort === null) {
    console.error('No free port available in range 4173-4185.');
    process.exit(1);
  }

  const url = `http://127.0.0.1:${boundPort}`;
  fs.writeFileSync(
    stateFile,
    JSON.stringify({ app: 'cat-weather', pid: process.pid, port: boundPort, url }) + '\n',
    'utf8',
  );
  console.log(`Cat Weather running at ${url}`);

  const cleanup = () => {
    try {
      const current = JSON.parse(fs.readFileSync(stateFile, 'utf8'));
      if (current.pid === process.pid) fs.unlinkSync(stateFile);
    } catch {
      // ignore
    }
    server.close(() => process.exit(0));
  };

  process.on('SIGINT', cleanup);
  process.on('SIGTERM', cleanup);
}

start().catch((err) => {
  console.error(err);
  process.exit(1);
});
