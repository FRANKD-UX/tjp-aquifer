import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';

const prefix = process.env.NEXT_PUBLIC_BASE_PATH ?? '';
const html = await readFile('out/index.html', 'utf8');
const resourceTags = html.replace(/<link[^>]+rel="preconnect"[^>]*>/g, '');
const references = [...resourceTags.matchAll(/(?:src|href)="([^"#]+)"/g),
  ...html.matchAll(/(?:srcSet|imageSrcSet)="([^"]+)"/gi)].flatMap(([, attribute]) =>
    attribute.split(',').map((value) => value.trim().split(' ')[0]))
  .filter((url) => url.startsWith('/'));
assert(references.some((url) => url.startsWith(`${prefix}/_next/`)));
assert(references.some((url) => url.startsWith(`${prefix}/assets/`)));
for (const url of new Set(references)) {
  assert(url.startsWith(`${prefix}/`), `Unexpected asset prefix: ${url}`);
  await readFile(`out${url.slice(prefix.length)}`);
}
const anchors = [...html.matchAll(/href="#([^" ]+)"/g)].map(([, id]) => id);
for (const id of new Set(anchors)) assert(html.includes(`id="${id}"`), `Missing anchor: ${id}`);

const manifest = JSON.parse(await readFile('docs/source-asset-manifest.json', 'utf8'));
const originals = manifest.filter((entry) => entry.path.endsWith('.webp'));
for (const { path, sha256 } of originals) {
  const data = await readFile(`out/${path}`);
  assert.equal(createHash('sha256').update(data).digest('hex'), sha256, path);
}
await readFile('out/.nojekyll');
console.log(`Static export verified at ${prefix || '/' }: ${new Set(references).size} references, ${new Set(anchors).size} anchors, ${originals.length} original assets.`);
