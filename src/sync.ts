import { CLOUD_PROJECT, SAVE_KEY } from './config';
import { incoming, keysOf, makeCode, outgoing, seal, tidyCode, toBytes, toText, unseal, type Keys } from './game/cloud';
import { openSave, type SaveFile } from './game/save';
import { store } from './store';

/** Keeps her world the same on every device that knows the secret code. Everything works without it, and without a connection. */
const META = `${SAVE_KEY}-online`; const BEFORE = `${SAVE_KEY}-before`; const HOST = (import.meta.env.VITE_CLOUD_HOST as string | undefined) ?? 'https://firestore.googleapis.com'; const PROJECT = (import.meta.env.VITE_CLOUD_PROJECT as string | undefined) ?? CLOUD_PROJECT;
export const MOST = 900_000;
/** `n` is the online copy this device last agreed with. `dirty` means she changed something since. `by` marks the last thing sent, so an answer that got lost is not mistaken for another device. */
interface Meta { code: string; n: number; dirty: boolean; by: string }
export type State = 'off' | 'busy' | 'ok' | 'waiting' | 'newer' | 'clash';
interface Remote { n: number; by: string; box: string }
const get = (k: string): string | null => { try { return localStorage.getItem(k); } catch { return null; } };
const put = (k: string, v: string | null): boolean => { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); return true; } catch { return false; } };
const readMeta = (): Meta | null => { try { const m = JSON.parse(get(META) ?? 'null') as Meta | null; return m && tidyCode(m.code) === m.code && Number.isInteger(m.n) ? { code: m.code, n: m.n, dirty: !!m.dirty, by: String(m.by ?? '') } : null; } catch { return null; } };

let meta: Meta | null = PROJECT ? readMeta() : null; let state: State = meta ? 'waiting' : 'off'; let other: { text: string; save: SaveFile; n: number } | null = null;
let keys: Promise<Keys> | null = null; let quiet = false; let timer = 0; let first = 0; let wait = 0; let running = false; let looked = 0;
const subs = new Set<() => void>(); const tell = (s: State): void => { state = s; for (const f of subs) f(); };
const note = (m: Partial<Meta>): void => { if (meta) { meta = { ...meta, ...m }; put(META, JSON.stringify(meta)); } };
const myKeys = (): Promise<Keys> => (keys ??= keysOf(meta!.code));
const url = (id: string): string => `${HOST}/v1/projects/${PROJECT}/databases/(default)/documents/worlds/${id}`;
const ask = async (id: string, ms: number, init: RequestInit = {}): Promise<Response> => { const c = new AbortController(); const t = setTimeout(() => c.abort(), ms); try { return await fetch(url(id), { ...init, signal: c.signal, cache: 'no-store', referrerPolicy: 'no-referrer' }); } finally { clearTimeout(t); } };
/** The online copy, or null when there is none for this code. */
async function fetchWorld(id: string, ms = 12000): Promise<Remote | null> {
  const r = await ask(id, ms); if (r.status === 404) return null; if (!r.ok) throw new Error(`online ${r.status}`);
  const d = (await r.json()) as { fields: { n: { integerValue: string }; by: { stringValue: string }; box: { bytesValue: string } } }; return { n: +d.fields.n.integerValue, by: d.fields.by.stringValue, box: d.fields.box.bytesValue };
}
async function sendWorld(k: Keys, n: number, by: string): Promise<boolean> {
  let box = await seal(outgoing(store.get()), k.key); for (let cut = 1; box.length > MOST && cut <= 4; cut++) box = await seal(outgoing(store.get(), cut), k.key);
  const r = await ask(k.id, 30000, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ fields: { n: { integerValue: String(n) }, by: { stringValue: by }, box: { bytesValue: toText(box) } } }) });
  if (r.status === 403) return false; if (!r.ok) throw new Error(`online ${r.status}`); return true;
}
const mark = (): string => [...crypto.getRandomValues(new Uint8Array(8))].map((b) => b.toString(16).padStart(2, '0')).join('');
/** Takes the online world. What was here is kept once, to go back to. */
function take(text: string, n: number, keep: boolean): void { quiet = true; if (keep) put(BEFORE, store.pack()); store.unpack(text); quiet = false; note({ n, dirty: false }); }

/** Looks online. True when a newer world was put on this device, which then has to be shown afresh. */
async function look(ms?: number): Promise<boolean> {
  if (!meta) return false; const was = meta.dirty; const k = await myKeys(); const r = await fetchWorld(k.id, ms); looked = Date.now(); if (!meta) return false;
  if (!r) { note({ n: 0, dirty: true }); return false; } // the online copy is gone: send ours again
  if (r.by === meta.by && r.n === meta.n + 1) { note({ n: r.n }); return false; } // that was us
  if (r.n === meta.n) return false;
  const text = incoming(await unseal(toBytes(r.box), k.key), store.get()); if (text === null) { tell('newer'); return false; }
  if (was) { other = { text, save: openSaveQuiet(text), n: r.n }; tell('clash'); return false; }
  take(text, r.n, false); return true;
}
/** Reads a world without letting its clothes designs take over from hers. */
function openSaveQuiet(text: string): SaveFile { const s = openSave(text); openSave(JSON.stringify(store.get())); return s; }
function later(ms: number): void { clearTimeout(timer); timer = window.setTimeout(() => void run(), ms); }
/** Sends what changed. Quiet about trouble: it tries again later. */
async function run(): Promise<void> {
  if (running || !meta || state === 'clash' || state === 'newer') return; running = true; clearTimeout(timer); first = 0;
  try {
    if (meta.dirty) {
      tell('busy'); const k = await myKeys(); const by = mark(); const n = meta.n + 1; const sent = store.get(); note({ by });
      if (await sendWorld(k, n, by)) note({ n, dirty: store.get() !== sent }); else if (await look()) { location.reload(); return; } else if (state === 'busy') throw new Error('once more');
    }
    wait = 0; if (state === 'busy' || state === 'waiting') tell('ok'); if (meta?.dirty) later(8000);
  } catch { wait = Math.min(300, Math.max(15, wait * 2)); tell('waiting'); later(wait * 1000); } finally { running = false; }
}

export type Found = { ok: true; save: SaveFile } | { ok: false; why: 'code' | 'none' | 'newer' | 'offline' };
let found: { code: string; k: Keys; r: Remote; text: string } | null = null;
export const online = {
  /** False until the storage is set up: then nothing about it is shown. */
  ready: !!PROJECT && typeof crypto !== 'undefined' && !!crypto.subtle,
  sub: (f: () => void): (() => void) => { subs.add(f); return () => subs.delete(f); },
  get state(): State { return state; }, get code(): string { return meta?.code ?? ''; }, get other(): SaveFile | null { return other?.save ?? null; }, get before(): boolean { return !!get(BEFORE); },
  /** Called before anything is drawn, so another device's changes are simply there. Never holds the game up for long. */
  async start(): Promise<void> {
    if (!meta || !online.ready) return; let late = false; let open = true;
    const job = look(10000).then((n) => { if (n && late) location.reload(); }).catch(() => { tell('waiting'); }).then(() => { open = false; void run(); });
    await Promise.race([job, new Promise((r) => { setTimeout(r, 2500); })]); late = open;
  },
  /** A new code for the world on this device. */
  async make(): Promise<boolean> {
    const code = makeCode(); try { const k = await keysOf(code); const by = mark(); if (!(await sendWorld(k, 1, by))) return false; keys = Promise.resolve(k); meta = { code, n: 1, dirty: false, by }; put(META, JSON.stringify(meta)); tell('ok'); return true; } catch { return false; }
  },
  /** Looks up a code somebody typed. Nothing changes yet. */
  async find(text: string): Promise<Found> {
    const code = tidyCode(text); if (!code) return { ok: false, why: 'code' };
    try { const k = await keysOf(code); const r = await fetchWorld(k.id); if (!r) return { ok: false, why: 'none' }; const t = incoming(await unseal(toBytes(r.box), k.key), store.get()); if (t === null) return { ok: false, why: 'newer' }; found = { code, k, r, text: t }; return { ok: true, save: openSaveQuiet(t) }; } catch { return { ok: false, why: 'offline' }; }
  },
  /** Moves in to the world that was found. The page starts again with it. */
  join(): void { if (!found) return; meta = { code: found.code, n: found.r.n, dirty: false, by: '' }; keys = Promise.resolve(found.k); put(META, JSON.stringify(meta)); take(found.text, found.r.n, store.get().made); location.reload(); },
  /** Two devices were changed apart from each other: keep one. The other can still be brought back on this device. */
  choose(which: 'here' | 'online'): void {
    if (!other || !meta) return; const o = other; other = null; if (which === 'online') { take(o.text, o.n, true); location.reload(); return; }
    put(BEFORE, o.text); note({ n: o.n, dirty: true }); tell('busy'); void run();
  },
  /** Swaps with the world that was set aside. */
  back(): void { const b = get(BEFORE); if (!b) return; const now = store.pack(); if (!store.unpack(b)) return; put(BEFORE, now); note({ dirty: true }); location.reload(); },
  /** This device stops sharing. The world stays on it, and online. */
  leave(): void { clearTimeout(timer); meta = null; keys = null; other = null; put(META, null); tell('off'); },
  retry(): void { wait = 0; void run(); },
};
if (online.ready) {
  let last = store.get();
  store.sub(() => {
    const s = store.get(); if (s === last) return; const same = (Object.keys(s) as (keyof SaveFile)[]).every((k) => k === 'sound' || k === 'music' || s[k] === last[k]); last = s; if (quiet || same || !meta) return; if (!meta.dirty) note({ dirty: true });
    if (state === 'waiting' && wait) return; const t = Date.now(); first ||= t; later(Math.max(0, Math.min(6000, first + 25000 - t))); // a little after she stops, and now and then while she goes on
  });
  document.addEventListener('visibilitychange', () => {
    if (!meta) return; if (document.hidden) { if (meta.dirty) void run(); return; }
    if (running || state === 'clash' || Date.now() - looked < 5000) return; void look().then((n) => { if (n) location.reload(); else if (meta?.dirty || state === 'waiting') void run(); }).catch(() => { tell('waiting'); later(15000); });
  });
  addEventListener('online', () => { if (meta) online.retry(); });
}
