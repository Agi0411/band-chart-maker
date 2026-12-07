const http = require('http');
const fs = require('fs');
const path = require('path');

const os = require('os');
const PORT = process.env.PORT || 3456;
const HOST = process.env.HOST || '0.0.0.0';
const ROOT = __dirname;

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
};

const server = http.createServer((req, res) => {
  const cleanUrl = (req.url || '/').split('?')[0];
  let mapped = cleanUrl === '/' ? 'index.html' : cleanUrl === '/ipad' ? 'ipad.html' : cleanUrl;
  let filePath = path.join(ROOT, mapped);
  if (!filePath.startsWith(ROOT)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  fs.stat(filePath, (err, stats) => {
    if (err || !stats.isFile()) {
      res.writeHead(404);
      res.end('Not found');
      return;
    }
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
    fs.createReadStream(filePath).pipe(res);
  });
});

function printUrls(port) {
  console.log(`Band Chart Maker running at http://127.0.0.1:${port}`);
  const nets = os.networkInterfaces();
  for (const list of Object.values(nets)) {
    for (const info of list || []) {
      if (info.family === 'IPv4' && !info.internal) {
        console.log(`iPad / LAN access: http://${info.address}:${port}`);
      }
    }
  }
}

server.on('error', (err) => {
  if (HOST === '0.0.0.0' && (err.code === 'EPERM' || err.code === 'EACCES')) {
    server.listen(PORT, '127.0.0.1', () => printUrls(PORT));
  } else {
    throw err;
  }
});

server.listen(PORT, HOST, () => printUrls(PORT));
