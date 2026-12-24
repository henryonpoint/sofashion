/** Adding the game to the Home Screen. Some browsers offer it themselves; the rest need a little help. */
type Offer = Event & { prompt(): Promise<unknown> };
let offer: Offer | null = null; const subs = new Set<() => void>(); const tell = (): void => { for (const f of subs) f(); };
addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); offer = e as Offer; tell(); });
addEventListener('appinstalled', () => { offer = null; tell(); });
const nav = navigator as Navigator & { standalone?: boolean };
export const install = {
  sub: (f: () => void): (() => void) => { subs.add(f); return () => subs.delete(f); },
  get offered(): boolean { return !!offer; },
  installed: (): boolean => nav.standalone === true || ['standalone', 'fullscreen', 'minimal-ui'].some((m) => matchMedia(`(display-mode: ${m})`).matches && !document.fullscreenElement),
  phone: (): 'iphone' | 'android' | null => (/iPhone|iPad|iPod/.test(nav.userAgent) || (/Mac/.test(nav.userAgent) && nav.maxTouchPoints > 1) ? 'iphone' : /Android/.test(nav.userAgent) ? 'android' : null),
  ask: async (): Promise<void> => { const o = offer; offer = null; tell(); await o?.prompt(); },
};
