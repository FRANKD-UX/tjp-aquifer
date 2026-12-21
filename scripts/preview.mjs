import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';

const port = Number(process.env.PORT ?? 4173);
const prefix = process.env.NEXT_PUBLIC_BASE_PATH ?? '/tjp-aquifer';
const root = resolve('out');
const review = resolve('review');
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css',
  '.webp': 'image/webp', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.txt': 'text/plain; charset=utf-8',
  '.jpg': 'image/jpeg', '.webm': 'video/webm', '.json': 'application/json', '.zip': 'application/zip' };

createServer(async (request, response) => {
  try {
    const pathname = decodeURIComponent(new URL(request.url ?? '/', 'http://localhost').pathname);
    if (prefix && (pathname === '/' || pathname === prefix)) {
      response.writeHead(302, { Location: `${prefix}/` }).end();
      return;
    }
    if (!pathname.startsWith(`${prefix}/`)) { response.writeHead(404).end(); return; }
    const relative = pathname.slice(prefix.length);
    const editorial = relative.match(/^\/review\/(m7\/(?:[a-z0-9-]+\.jpg|founder-learning\.webm|review\.zip))$/);
    const startup = relative.match(/^\/review\/(m6\/(?:[a-z0-9-]+\.jpg|startup-review\.webm|performance\.json|water-business-startup-brief\.txt|review\.zip))$/);
    const water = relative.match(/^\/review\/(m5\/(?:[a-z0-9-]+\.jpg|water-review\.webm|performance\.json|review\.zip))$/);
    const purification = relative.match(/^\/review\/(m4\/(?:[a-z0-9-]+\.jpg|operating-modes\.webm|performance\.json|review\.zip))$/);
    const bottleCapture = relative.match(/^\/review\/(bottle-correction\/(?:0[1-6]-[a-z0-9-]+\.jpg|contact-sheet\.jpg|arrival-to-details\.webm|render-comparison\.json|review\.zip))$/);
    const milestone = relative.match(/^\/review\/(m3\.2\/(?:[a-z0-9-]+\.jpg|scroll-experience\.webm|(?:measurements|renderers)\.json|review\.zip))$/);
    const capture = editorial ?? startup ?? water ?? purification ?? milestone ?? bottleCapture ?? relative.match(/^\/review\/((?:baseline\/)?(?:0[1-5]-[a-z-]+\.jpg|compare-[a-z-]+\.jpg|scroll-experience\.webm|(?:measurements|render-comparison)\.json|m3\.1-review\.zip))$/);
    const directory = capture ? review : root;
    const file = capture ? resolve(review, capture[1]) : resolve(root, `.${relative.endsWith('/') ? `${relative}index.html` : relative}`);
    if (!file.startsWith(`${directory}${sep}`)) { response.writeHead(404).end(); return; }
    const info = await stat(file);
    if (!info.isFile()) { response.writeHead(404).end(); return; }
    response.writeHead(200, { 'Content-Type': types[extname(file)] ?? 'application/octet-stream', 'Content-Length': info.size });
    if (request.method === 'HEAD') { response.end(); return; }
    createReadStream(file).pipe(response);
  } catch { response.writeHead(404).end(); }
}).listen(port, '127.0.0.1', () => console.log(`TJP Aquifer preview: http://127.0.0.1:${port}${prefix}/`));
