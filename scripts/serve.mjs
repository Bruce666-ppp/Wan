import http from 'node:http';
import { createReadStream } from 'node:fs';
import { readFile, stat } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(fileURLToPath(new URL('../dist/', import.meta.url)));
const port = Number(process.argv[2] ?? 4174);
const base = '/Wan/';
const types = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8', '.vtt': 'text/vtt; charset=utf-8',
  '.woff2': 'font/woff2', '.webp': 'image/webp', '.png': 'image/png',
  '.svg': 'image/svg+xml', '.ico': 'image/x-icon',
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.pdf': 'application/pdf', '.mp4': 'video/mp4',
};

function rangeOf(range, size) {
  const match = /^bytes=(\d*)-(\d*)$/.exec(range);
  if (!match || (!match[1] && !match[2])) return null;
  const start = match[1] ? Number(match[1]) : Math.max(0, size - Number(match[2]));
  const end = Math.min(size - 1, match[1] && match[2] ? Number(match[2]) : size - 1);
  return start <= end && start < size ? { start, end } : null;
}

const server = http.createServer(async (request, response) => {
  if (!['GET', 'HEAD'].includes(request.method)) {
    response.writeHead(405, { Allow: 'GET, HEAD' }).end();
    return;
  }
  try {
    const url = new URL(request.url, 'http://localhost');
    const currentPath = decodeURIComponent(url.pathname);
    if (currentPath === '/' || currentPath === '/Wan') {
      response.writeHead(302, { Location: base + url.search }).end();
      return;
    }
    if (!currentPath.startsWith(base)) throw new Error('Outside the portfolio path');
    const relativePath = currentPath.slice(base.length);
    const file = path.resolve(root, relativePath.endsWith('/') || !relativePath ? relativePath + 'index.html' : relativePath);
    if (!file.startsWith(root + path.sep)) throw new Error('Outside dist');
    const info = await stat(file);
    if (info.isDirectory()) {
      response.writeHead(301, { Location: url.pathname + '/' + url.search }).end();
      return;
    }
    if (!info.isFile()) throw new Error('Missing file');
    const headers = {
      'Content-Type': types[path.extname(file)] ?? 'application/octet-stream',
      'X-Content-Type-Options': 'nosniff',
      'Accept-Ranges': 'bytes',
      'Content-Length': info.size,
    };
    const range = request.headers.range;
    const selected = range && rangeOf(range, info.size);
    if (range && !selected) {
      response.writeHead(416, { 'Content-Range': 'bytes *' + '/' + info.size }).end();
      return;
    }
    if (selected) {
      const { start, end } = selected;
      headers['Content-Range'] = `bytes ${start}-${end}/${info.size}`;
      headers['Content-Length'] = end - start + 1;
    }
    response.writeHead(selected ? 206 : 200, headers);
    if (request.method === 'HEAD') response.end();
    else createReadStream(file, selected || undefined).on('error', () => response.destroy()).pipe(response);
  } catch {
    const fallback = await readFile(path.join(root, '404.html')).catch(() => null);
    response.writeHead(404, { 'Content-Type': fallback ? types['.html'] : types['.txt'], 'X-Content-Type-Options': 'nosniff' });
    response.end(request.method === 'HEAD' ? undefined : fallback ?? 'Page not found');
  }
});
server.listen(port, '127.0.0.1', () => console.log(`Portfolio preview http://127.0.0.1:${port}${base}`));
