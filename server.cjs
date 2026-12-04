const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const port = Number(process.env.PORT) || 4173;
const mimeTypes = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon'
};

const rootDir = path.resolve(__dirname);

const server = http.createServer((req, res) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Method not allowed');
    return;
  }

  let pathname = '/';
  try {
    pathname = decodeURIComponent(new URL(req.url, 'http://127.0.0.1:' + port).pathname);
  } catch {
    res.writeHead(400);
    res.end('Bad request');
    return;
  }

  const relPath = pathname === '/' ? 'index.html' : pathname.replace(/^\/+/, '');
  const fullPath = path.resolve(rootDir, relPath);
  const ext = path.extname(fullPath).toLowerCase();

  if (!fullPath.startsWith(rootDir + path.sep) || !mimeTypes[ext] || relPath.startsWith('.')) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Not found');
    return;
  }

  try {
    const stat = fs.statSync(fullPath);
    if (!stat.isFile()) throw new Error('Not a file');
    const body = fs.readFileSync(fullPath);
    res.writeHead(200, {
      'Content-Type': mimeTypes[ext],
      'Cache-Control': 'no-store'
    });
    if (req.method === 'HEAD') res.end();
    else res.end(body);
  } catch {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Not found');
  }
});

server.listen(port, '127.0.0.1', () => {
  console.log('Seasonal Postcard siap di http://127.0.0.1:' + port);
});
server.on('error', err => {
  console.error(err.message);
  process.exitCode = 1;
});
