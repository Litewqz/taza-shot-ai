import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { hybridUI } from '../data/hybridCopy';
import type { Language } from '../types';
import OcrWorker from '../utils/ocr.worker?worker';

type OcrError = 'invalid' | 'empty' | 'resources' | 'engine' | 'timeout';
type OcrMessage = { text: string } | { progress: number } | { error: OcrError };

export function ScannerOcr({ lang, text, onText, onAnalyze, analyzing, limit }: {
  lang: Language; text: string; onText: (text: string) => void;
  onAnalyze: (demo: boolean) => void; analyzing: boolean; limit: number;
}) {
  const copy = hybridUI[lang];
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState<OcrError | null>(null);
  const [ready, setReady] = useState(false);
  const [demo, setDemo] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const current = useRef<{ worker: Worker; timer: number } | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);

  const dispose = () => {
    if (!current.current) return;
    clearTimeout(current.current.timer);
    current.current.worker.terminate();
    current.current = null;
  };
  useEffect(() => dispose, []);
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);

  const recognize = (file: File, isDemo: boolean) => {
    dispose();
    setReady(false);
    setPreview(null);
    setProgress(null);
    setError(null);
    setDemo(isDemo);
    if (file.size === 0 || file.size > 8 * 1024 * 1024 || !['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
      setError('invalid');
      return;
    }
    setPreview(URL.createObjectURL(file));
    let worker: Worker;
    try { worker = new OcrWorker(); } catch { setError('engine'); return; }
    const fail = (reason: OcrError) => {
      if (current.current?.worker !== worker) return;
      dispose();
      setProgress(null);
      setError(reason);
    };
    current.current = { worker, timer: window.setTimeout(() => fail('timeout'), 60_000) };
    setProgress(0);
    worker.onerror = () => fail('engine');
    worker.onmessage = ({ data }: MessageEvent<OcrMessage>) => {
      if (current.current?.worker !== worker) return;
      if ('progress' in data) {
        setProgress(previous => Math.max(previous ?? 0, data.progress));
      } else if ('error' in data) {
        fail(data.error);
      } else {
        dispose();
        onText(data.text);
        setReady(true);
        setProgress(null);
      }
    };
    worker.postMessage(file);
  };

  const sample = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 840;
    canvas.height = 160;
    const context = canvas.getContext('2d')!;
    context.fillStyle = 'white';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.fillStyle = 'black';
    context.font = '36px Arial';
    context.fillText({ kz: 'Шұғыл ақша аударыңыз.', ru: 'Срочно переведите деньги.', en: 'Transfer money immediately.' }[lang], 25, 90);
    canvas.toBlob(blob => { if (blob) recognize(new File([blob], 'sample.png', { type: 'image/png' }), true); });
  };

  const select = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) recognize(file, false);
    event.target.value = '';
  };

  return (
    <div className="space-y-3 rounded-xl border border-sky-500/30 bg-slate-50 p-4 dark:bg-[#060b18]"
      onDragOver={event => event.preventDefault()}
      onDrop={event => {
        event.preventDefault();
        const file = event.dataTransfer.files[0];
        if (file) recognize(file, false);
      }}>
      <p className="text-xs text-slate-600 dark:text-slate-300">{copy.ocr}</p>
      <input ref={fileInput} type="file" accept="image/png,image/jpeg,image/webp" onChange={select}
        aria-label={copy.invalid} className="sr-only" />
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => fileInput.current?.click()}
          className="rounded-lg bg-sky-600 px-3 py-2 text-xs text-white">PNG / JPEG / WebP</button>
        <button type="button" onClick={sample} className="rounded-lg border border-amber-500/50 px-3 py-2 text-xs">{copy.sample}</button>
      </div>
      {preview && <img src={preview} alt="" className="max-h-48 w-full rounded-lg object-contain" />}
      {progress !== null && <div role="status" className="space-y-1 text-xs">
        <p>{copy.reading} {progress}%</p>
        <progress className="w-full" value={progress} max={100} aria-label={copy.reading} />
        <button type="button" onClick={() => { dispose(); setProgress(null); }} className="underline">{copy.cancel}</button>
      </div>}
      {error && <p role="alert" className="text-xs text-rose-700 dark:text-rose-300">{copy[error]}</p>}
      {ready && <>
        <label className="block text-xs font-bold" htmlFor="ocr-text">{copy.review}</label>
        <textarea id="ocr-text" rows={5} value={text} onChange={event => onText(event.target.value)}
          className="w-full rounded-xl border border-slate-400/50 bg-white p-2 text-sm dark:bg-slate-900" />
        <button type="button" onClick={() => onAnalyze(demo)}
          disabled={analyzing || !text.trim() || text.length > limit}
          className="rounded-lg bg-sky-600 px-3 py-2 text-xs text-white disabled:opacity-50">{copy.review} · {lang === 'ru' ? 'Анализировать' : lang === 'kz' ? 'Талдау' : 'Analyze'}</button>
        {text.length > limit && <p role="alert" className="text-xs">{text.length} / {limit}</p>}
      </>}
    </div>
  );
}
