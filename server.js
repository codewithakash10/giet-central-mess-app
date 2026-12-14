const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');

const ROOT = __dirname;
const PREFERRED_PORT = Number(process.env.PORT) || 4173;

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/manifest+json; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
};

const server = http.createServer((req, res) => {
  const rawPath = (req.url || '/').split('?')[0];
  const decodedPath = decodeURIComponent(rawPath);
  const relPath = decodedPath === '/' ? 'index.html' : decodedPath.replace(/^\/+/, '');
  const safePath = path.normalize(relPath).replace(/^(\.\.[/\\])+/, '');
  const fullPath = path.join(ROOT, safePath);

  if (!fullPath.startsWith(ROOT)) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Forbidden');
    return;
  }

  fs.stat(fullPath, (err, stats) => {
    if (err || !stats.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not found');
      return;
    }

    const ext = path.extname(fullPath).toLowerCase();
    const isCodeAsset = ['.html', '.js', '.css', '.json'].includes(ext);
    res.writeHead(200, {
      'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
      'Cache-Control': isCodeAsset ? 'no-cache' : 'public, max-age=86400',
    });
    fs.createReadStream(fullPath).pipe(res);
  });
});

function printAddresses(port) {
  console.log(`GIET Central Mess App running at:`);
  console.log(`  Local:   http://localhost:${port}`);
  const nets = os.networkInterfaces();
  for (const name of Object.keys(nets)) {
    for (const net of nets[name] || []) {
      if (net.family === 'IPv4' && !net.internal) {
        console.log(`  Mobile:  http://${net.address}:${port}`);
      }
    }
  }
}

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    server.listen(0, '0.0.0.0', () => printAddresses(server.address().port));
  } else {
    console.error(err);
    process.exit(1);
  }
});

server.listen(PREFERRED_PORT, '0.0.0.0', () => {
  printAddresses(server.address().port);
});
