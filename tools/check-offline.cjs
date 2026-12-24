// After a build: every file the offline worker keeps must exist, or offline play silently stops working.
const fs = require('fs'); const s = fs.readFileSync('dist/sw.js', 'utf8'); new Function(s);
const files = JSON.parse(s.match(/F=(\[.*?\]);/)[1]); let bytes = 0; const missing = [];
for (const f of files) { const p = `dist/${f === './' ? 'index.html' : f}`; if (fs.existsSync(p)) bytes += fs.statSync(p).size; else missing.push(f); }
console.log(`first visit ${(bytes / 1e6).toFixed(2)} MB, ${files.length} files, missing: ${missing.join() || 'none'}`); if (missing.length) process.exit(1);
