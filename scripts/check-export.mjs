import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';

const prefix = process.env.NEXT_PUBLIC_BASE_PATH ?? '';
const references = new Set();
let anchorCount = 0;
const routes = ['/', '/purification/', '/water/'];
for (const route of routes) {
  const html = await readFile(`out${route}index.html`, 'utf8');
  const tags = html.replace(/<link[^>]+rel="preconnect"[^>]*>/g, '');
  const urls = [...tags.matchAll(/(?:src|href)="([^"#]+)"/g), ...tags.matchAll(/(?:srcSet|imageSrcSet)="([^"]+)"/gi)]
    .flatMap(([, attribute]) => attribute.split(',').map((value) => value.trim().split(' ')[0]))
    .filter((url) => url.startsWith('/'));
  assert(urls.some((url) => url.startsWith(`${prefix}/_next/`)));
  assert(urls.some((url) => url.startsWith(`${prefix}/assets/`)));
  for (const url of new Set(urls)) {
    assert(url.startsWith(`${prefix}/`), `Unexpected asset prefix: ${url}`);
    const path = url.slice(prefix.length);
    await readFile(`out${path}${path.endsWith('/') ? 'index.html' : ''}`);
    references.add(url);
  }
  const anchors = new Set([...html.matchAll(/href="#([^" ]+)"/g)].map(([, id]) => id));
  for (const id of anchors) assert(html.includes(`id="${id}"`), `Missing anchor: ${route}#${id}`);
  anchorCount += anchors.size;
}

const manifest = JSON.parse(await readFile('docs/source-asset-manifest.json', 'utf8'));
const originals = manifest.filter((entry) => entry.path.endsWith('.webp'));
for (const { path, sha256 } of originals) {
  const data = await readFile(`out/${path}`);
  assert.equal(createHash('sha256').update(data).digest('hex'), sha256, path);
}
await readFile('out/.nojekyll');
console.log(`Static export verified at ${prefix || '/' }: ${routes.length} routes, ${references.size} references, ${anchorCount} anchors, ${originals.length} original assets.`);
