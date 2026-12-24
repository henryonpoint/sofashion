import { drawNote } from './notes';

self.onmessage = (e: MessageEvent<string>): void => { const d = drawNote(e.data); (self as unknown as { postMessage(m: unknown, t: Transferable[]): void }).postMessage({ key: e.data, d }, [d.buffer as ArrayBuffer]); };
