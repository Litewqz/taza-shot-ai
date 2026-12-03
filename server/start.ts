import { createReadStream } from 'node:fs';
import { readFile, stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname } from 'node:path';
import { createLocalOllamaMiddleware, withLocalAdapter } from './ollama.ts';

const dist = new URL('../dist/', import.meta.url);
const index = new URL('index.html', dist);
const localIndex = withLocalAdapter(await readFile(index, 'utf8'));
const api = createLocalOllamaMiddleware();
const types: Record<string, string> = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.woff2': 'font/woff2', '.gz': 'application/gzip',
};

export const server = createServer((request, response) => {
  void api(request, response, async () => {
    const pathname = request.url?.split('?')[0] ?? '';
    if (request.method === 'GET' && pathname === '/api/launcher/status') {
      response.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' })
        .end(JSON.stringify({ application: 'taza-shot-ai' }));
      return;
    }
    const file = pathname === '/' || pathname === '/index.html' ? index
      : /^(?:\/assets\/[\w.-]+|\/ocr-data\/(?:eng|kaz|rus)\.traineddata\.gz)$/.test(pathname) ? new URL(pathname.slice(1), dist) : null;
    if (!file || !['GET', 'HEAD'].includes(request.method ?? '')) {
      response.writeHead(404).end();
      return;
    }
    if (file === index) {
      response.writeHead(200, { 'Content-Type': types['.html'], 'Content-Length': Buffer.byteLength(localIndex), 'Cache-Control': 'no-store' });
      response.end(request.method === 'HEAD' ? undefined : localIndex);
      return;
    }
    try {
      const { size } = await stat(file);
      response.writeHead(200, {
        'Content-Type': types[extname(file.pathname)] ?? 'application/octet-stream',
        'Content-Length': size,
        'X-Content-Type-Options': 'nosniff',
      });
      if (request.method === 'HEAD') response.end();
      else createReadStream(file).on('error', () => response.destroy()).pipe(response);
    } catch {
      response.writeHead(404).end();
    }
  });
});

const port = Number(process.env.TAZA_PORT ?? 4300);
server.listen(port, '127.0.0.1', () => console.log('TAZA SHOT AI · http://127.0.0.1:' + port + '/'));
