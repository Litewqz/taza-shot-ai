import { copyFileSync, createReadStream, mkdirSync, statSync } from 'node:fs';
import path from 'node:path';
import type { Plugin } from 'vite';

const languages = ['eng', 'kaz', 'rus'];
const source = (code: string) => path.resolve(import.meta.dirname, '../node_modules/@tesseract.js-data', code, '4.0.0_best_int', code + '.traineddata.gz');

export function localOcrAssets(): Plugin {
  return {
    name: 'taza-local-ocr-data',
    configureServer(server) {
      server.middlewares.use((request, response, next) => {
        const match = /^\/ocr-data\/(eng|kaz|rus)\.traineddata\.gz$/.exec(request.url ?? '');
        if (!match) return next();
        try {
          const file = source(match[1]);
          response.writeHead(200, { 'Content-Type': 'application/gzip', 'Content-Length': statSync(file).size });
          if (request.method === 'HEAD') response.end();
          else createReadStream(file).on('error', () => response.destroy()).pipe(response);
        } catch {
          response.writeHead(404).end();
        }
      });
    },
    writeBundle(options) {
      const folder = path.join(options.dir ?? 'dist', 'ocr-data');
      mkdirSync(folder, { recursive: true });
      for (const code of languages) copyFileSync(source(code), path.join(folder, code + '.traineddata.gz'));
      const notices = path.join(options.dir ?? 'dist', 'licenses');
      mkdirSync(notices, { recursive: true });
      copyFileSync(path.resolve(import.meta.dirname, '../node_modules/tesseract.js/LICENSE.md'), path.join(notices, 'tesseract.js-LICENSE.md'));
      copyFileSync(path.resolve(import.meta.dirname, '../node_modules/tesseract.js-core/LICENSE'), path.join(notices, 'tesseract.js-core-LICENSE.txt'));
    },
  };
}
