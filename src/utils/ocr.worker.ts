import corePath from 'tesseract.js-core/tesseract-core-lstm.wasm.js?url';
import workerPath from 'tesseract.js/dist/worker.min.js?url';

self.onmessage = async ({ data: file }: MessageEvent<File>) => {
  let bitmap: ImageBitmap;
  try {
    const head = new Uint8Array(await file.slice(0, 12).arrayBuffer());
    const signature = (offset: number, pattern: number[]) => pattern.every((byte, i) => head[offset + i] === byte);
    if (!(signature(0, [137, 80, 78, 71, 13, 10, 26, 10]) || signature(0, [255, 216, 255])
      || (signature(0, [82, 73, 70, 70]) && signature(8, [87, 69, 66, 80])))) throw Error('format');
    bitmap = await createImageBitmap(file);
  } catch {
    self.postMessage({ error: 'invalid' });
    return;
  }

  if (bitmap.width * bitmap.height > 16_000_000) {
    bitmap.close();
    self.postMessage({ error: 'invalid' });
    return;
  }

  const languages = ['kaz', 'rus', 'eng'];
  const langPath = new URL('/ocr-data', self.location.origin).href;
  const resources = await Promise.all(languages.map(async code => {
    const response = await fetch(langPath + '/' + code + '.traineddata.gz', { method: 'HEAD', redirect: 'error' });
    return response.ok && !response.headers.get('content-type')?.includes('text/html');
  })).catch(() => []);
  if (resources.length !== languages.length || !resources.every(Boolean)) {
    bitmap.close();
    self.postMessage({ error: 'resources' });
    return;
  }

  let worker: Awaited<ReturnType<typeof import('tesseract.js').createWorker>> | undefined;
  try {
    const { createWorker } = await import('tesseract.js');
    worker = await createWorker(languages, 1, {
      workerPath, corePath, langPath, workerBlobURL: false, cacheMethod: 'none',
      logger: ({ progress, status }) => self.postMessage({ progress: status === 'recognizing text' ? 40 + Math.round(progress * 59) : 25 }),
      errorHandler: () => self.postMessage({ error: 'engine' }),
    });
    const canvas = new OffscreenCanvas(bitmap.width, bitmap.height);
    const context = canvas.getContext('2d')!;
    context.fillStyle = 'white';
    context.fillRect(0, 0, bitmap.width, bitmap.height);
    context.drawImage(bitmap, 0, 0);
    const image = await canvas.convertToBlob({ type: 'image/png' });
    const { data } = await worker.recognize(image);
    const text = data.text.trim();
    self.postMessage(text ? { text } : { error: 'empty' });
  } catch {
    self.postMessage({ error: 'engine' });
  } finally {
    bitmap.close();
    await worker?.terminate();
  }
};
