// Turns tools/icon.svg into the app icons.
const { chromium } = require('playwright'); const fs = require('fs');
(async () => { const b = await chromium.launch(); const svg = fs.readFileSync('tools/icon.svg', 'utf8'); for (const n of [180, 192, 512]) { const p = await b.newPage({ viewport: { width: n, height: n } }); await p.setContent(`<body style="margin:0">${svg}</body>`); await p.screenshot({ path: `public/icon-${n}.png` }); await p.close(); }
if (process.argv[2]) { const p = await b.newPage({ viewport: { width: 1500, height: 560 } }); await p.setContent(`<body style="margin:0;background:#ffd3e4;display:flex;align-items:center;gap:30px">${fs.readFileSync('public/logo.svg', 'utf8').replace('<svg', '<svg width="740"')}<div style="width:380px;border-radius:84px;overflow:hidden">${svg}</div><div style="width:64px;border-radius:14px;overflow:hidden">${svg}</div></body>`); await p.screenshot({ path: process.argv[2] }); }
await b.close(); })();
