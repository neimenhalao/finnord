// Lokal statisk server som etterligner GitHub Pages (mappe → index.html, ellers 404.html).
// Bruk: OUT=<mappe> node tools/serve.mjs [port]   Nettstedet ligger under /finnord/ som på github.io.
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';

const root = path.resolve(process.env.OUT || 'dist');
const BP = process.env.BASE_PATH ?? '/finnord';
const port = Number(process.env.PORT || process.argv[2] || 4330);
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.xml': 'application/xml', '.txt': 'text/plain; charset=utf-8', '.webmanifest': 'application/manifest+json' };

createServer(async (req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (BP && p.startsWith(BP)) p = p.slice(BP.length) || '/';
  let f = path.join(root, p);
  if (!f.startsWith(root)) { res.writeHead(403); return res.end(); }
  try {
    if ((await stat(f)).isDirectory()) {
      if (!p.endsWith('/')) { res.writeHead(301, { Location: BP + p + '/' }); return res.end(); }
      f = path.join(f, 'index.html');
    }
    const body = await readFile(f);
    res.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
    res.end(body);
  } catch {
    res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(await readFile(path.join(root, '404.html')).catch(() => 'Ikke funnet'));
  }
}).listen(port, () => console.log(`Finnord på http://localhost:${port}${BP}/`));
