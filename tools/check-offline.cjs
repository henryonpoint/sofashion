// After a build: every file the offline worker keeps must exist, or offline play silently stops working.
const fs = require('fs'); const s = fs.readFileSync('dist/sw.js', 'utf8'); new Function(s);
const files = JSON.parse(s.match(/F=(\[.*?\]);/)[1]); let bytes = 0; let all = 0; const missing = [];
for (const f of files) { const p = `dist/${f === './' ? 'index.html' : f}`; if (fs.existsSync(p)) { const b = fs.readFileSync(p); all += b.length; bytes += /\.(js|css|html|svg|webmanifest)$/.test(p) ? require('zlib').gzipSync(b).length : b.length; } else missing.push(f); }
const N = JSON.parse(s.match(/N=(\[.*?\]);/)[1]); for (const f of N) if (!fs.existsSync(`dist/${f}`)) missing.push(f);
console.log(`France: ${N.length} files, ${(N.reduce((n, f) => n + require('zlib').gzipSync(fs.readFileSync(`dist/${f}`)).length, 0) / 1e6).toFixed(2)} MB`);
{ const A = JSON.parse(s.match(/A4=(\[.*?\]);/)[1]); for (const f of A) if (!fs.existsSync(`dist/${f}`)) missing.push(f); console.log(`Lantern Bay: ${A.length} files, ${(A.reduce((n, f) => n + require('zlib').gzipSync(fs.readFileSync(`dist/${f}`)).length, 0) / 1e6).toFixed(2)} MB`); }
{ const A = JSON.parse(s.match(/M5=(\[.*?\]);/)[1]); for (const f of A) if (!fs.existsSync(`dist/${f}`)) missing.push(f); console.log(`Montana: ${A.length} files, ${(A.reduce((n, f) => n + require('zlib').gzipSync(fs.readFileSync(`dist/${f}`)).length, 0) / 1e6).toFixed(2)} MB`); }
for (const f of JSON.parse(s.match(/L=(\[.*?\]);/)[1])) if (!fs.existsSync(`dist/${f}`)) missing.push(f);
console.log(`first visit ${(bytes / 1e6).toFixed(2)} MB to download (${(all / 1e6).toFixed(2)} unpacked), ${files.length} files, missing: ${missing.join() || 'none'}`); if (missing.length) process.exit(1);
