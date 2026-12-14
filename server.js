const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3000;
const PUBLIC_DIR = path.resolve(__dirname);

const MIME_TYPES = {
  '.html': 'text/html; charset=UTF-8',
  '.css': 'text/css; charset=UTF-8',
  '.js': 'application/javascript; charset=UTF-8',
  '.json': 'application/json; charset=UTF-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.webp': 'image/webp',
  '.xml': 'application/xml; charset=UTF-8',
  '.txt': 'text/plain; charset=UTF-8',
  '.webmanifest': 'application/manifest+json'
};

const server = http.createServer((req, res) => {
  // Parse URL safely
  let reqPath = decodeURI(req.url.split('?')[0]);
  if (reqPath === '/west-bengal' || reqPath === '/west-bengal/') {
    res.writeHead(301, { 'Location': '/' });
    res.end();
    return;
  }
  const redirects = {
    '/guides': '/blogs/',
    '/guides/': '/blogs/',
    '/guides/index.html': '/blogs/',
    '/guides/west-bengal-stamp-duty-guide.html': '/blogs/west-bengal-stamp-duty-registration-charges-2026/',
    '/guides/stamp-duty-calculation-kolkata.html': '/blogs/kolkata-stamp-duty-2026/',
    '/guides/circle-rates-west-bengal.html': '/blogs/west-bengal-circle-rates-guide/',
    '/guides/igr-west-bengal-portal-tutorial.html': '/blogs/igr-west-bengal-portal-tutorial/',
    '/guides/west-bengal-land-market-value-guide.html': '/blogs/west-bengal-land-market-value-guide/',
    '/delhi/circle-rate-vs-transaction-value-delhi-2026': '/blogs/circle-rate-vs-transaction-value-delhi-2026/',
    '/delhi/circle-rate-vs-transaction-value-delhi-2026/': '/blogs/circle-rate-vs-transaction-value-delhi-2026/',
    '/blogs/maharashtra-stamp-duty-calculator-2026': '/blogs/maharashtra-stamp-duty-guide-2026/',
    '/blogs/maharashtra-stamp-duty-calculator-2026/': '/blogs/maharashtra-stamp-duty-guide-2026/',
    '/blogs/stamp-duty-pune-thane-navi-mumbai-2026': '/blogs/maharashtra-stamp-duty-guide-2026/',
    '/blogs/stamp-duty-pune-thane-navi-mumbai-2026/': '/blogs/maharashtra-stamp-duty-guide-2026/',
    '/blogs/thane-stamp-duty-registration-guide-2026': '/blogs/maharashtra-stamp-duty-guide-2026/',
    '/blogs/thane-stamp-duty-registration-guide-2026/': '/blogs/maharashtra-stamp-duty-guide-2026/',
    '/blogs/maharashtra-stamp-duty-registration-charges-2026': '/blogs/maharashtra-stamp-duty-guide-2026/',
    '/blogs/maharashtra-stamp-duty-registration-charges-2026/': '/blogs/maharashtra-stamp-duty-guide-2026/'
  };
  if (redirects[reqPath]) {
    res.writeHead(301, { 'Location': redirects[reqPath] });
    res.end();
    return;
  }
  if (reqPath === '/chennai' || reqPath.startsWith('/chennai/') || reqPath === '/bangalore' || reqPath.startsWith('/bangalore/')) {
    res.writeHead(410, { 'Content-Type': 'text/plain; charset=UTF-8' });
    res.end('410 Gone: This regional calculator has been permanently retired.');
    return;
  }
  if (reqPath === '/') reqPath = '/index.html';
  if (reqPath === '/style.css') reqPath = '/assets/css/style.css';
  if (reqPath === '/app-utility.js') reqPath = '/assets/js/common.js';

  let filePath = path.join(PUBLIC_DIR, reqPath);

  // Security check: prevent directory traversal & block private dev paths
  if (!filePath.startsWith(PUBLIC_DIR) || reqPath.startsWith('/tests') || reqPath === '/package.json' || reqPath === '/server.js' || reqPath.startsWith('/.git')) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=UTF-8' });
    res.end('403 Forbidden');
    return;
  }

  fs.stat(filePath, (err, stats) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=UTF-8' });
      res.end('404 Not Found');
      return;
    }

    if (stats.isDirectory()) {
      if (!req.url.endsWith('/')) {
        res.writeHead(301, { 'Location': req.url + '/' });
        res.end();
        return;
      }
      filePath = path.join(filePath, 'index.html');
    }

    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';

    fs.readFile(filePath, (readErr, content) => {
      if (readErr) {
        res.writeHead(500, { 'Content-Type': 'text/plain; charset=UTF-8' });
        res.end('500 Internal Server Error');
      } else {
        res.writeHead(200, { 'Content-Type': contentType });
        res.end(content);
      }
    });
  });
});

function startServer(port) {
  const onError = (err) => {
    if (err.code === 'EADDRINUSE') {
      console.log(`Port ${port} is in use, trying port ${port + 1}...`);
      startServer(port + 1);
    } else {
      console.error('Server error:', err);
    }
  };
  server.once('error', onError);
  server.listen(port, () => {
    server.removeListener('error', onError);
    console.log(`Server running at http://localhost:${port}/`);
  });
}

startServer(Number(PORT));
