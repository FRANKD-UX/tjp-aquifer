import { chromium } from 'playwright';
import { mkdir, readdir, rename, stat, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const output = 'review/m3.2';
const url = process.argv[2] ?? 'http://127.0.0.1:4173/tjp-aquifer/';
const software = process.env.SOFTWARE === '1';
const desktop = { width: 1152, height: 720 };
const mobile = { width: 390, height: 844 };
const browser = await chromium.launch(software
  ? { args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }
  : { channel: 'chrome', headless: false });

async function open(viewport, options = {}) {
  const context = await browser.newContext({ viewport, ...options });
  const page = await context.newPage();
  if (software) await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type, attributes) {
      return Reflect.apply(original, this, [type, attributes?.failIfMajorPerformanceCaveat
        ? { ...attributes, failIfMajorPerformanceCaveat: false } : attributes]);
    };
  });
  return { context, page };
}

function capture(page, name) {
  return page.screenshot({ path: join(output, `${name}.jpg`), quality: 94, timeout: 60_000 });
}

async function waitForWebGL(page) {
  await page.waitForFunction(() => {
    const stage = document.querySelector('.stage[data-renderer="webgl"]');
    return stage?.querySelector('canvas') && getComputedStyle(stage.querySelector('.gpu-stage')).opacity === '1';
  }, null, { timeout: 60_000 });
}

function seek(page, fraction) {
  return page.evaluate((t) => {
    const details = document.getElementById('details').offsetTop;
    const depth = document.getElementById('depth').offsetTop;
    scrollTo(0, details + (depth - details) * t);
  }, fraction);
}

try {
  await mkdir(output, { recursive: true });
  const chunkDir = 'out/_next/static/chunks';
  const chunks = await Promise.all((await readdir(chunkDir)).filter((file) => file.endsWith('.js'))
    .map(async (file) => ({ file, bytes: (await stat(join(chunkDir, file))).size })));
  const scene = chunks.sort((a, b) => b.bytes - a.bytes)[0].file;
  const renderers = {};

  for (const viewport of [desktop, mobile]) {
    const portrait = viewport === mobile;
    const name = portrait ? 'mobile' : 'desktop';
    const { context, page } = await open(viewport, portrait ? { isMobile: true, hasTouch: true, deviceScaleFactor: 2 } : {});
    let release;
    const gate = new Promise((resolve) => { release = resolve; });
    await page.route(`**/${scene}`, async (route) => { await gate; await route.continue(); });
    try {
      await page.goto(url, { waitUntil: 'domcontentloaded' });
      await page.locator('.stage[data-renderer="loading"]').waitFor();
      await page.locator('.hero-bottle').evaluate((image) => image.decode());
      await page.evaluate(() => document.fonts.ready.then(() => {}));
      await capture(page, `${name}-photographic`);
    } finally { release(); }
    await waitForWebGL(page);
    await capture(page, `${name}-handoff`);
    await page.waitForTimeout(4400);
    await capture(page, `${name}-hero`);
    renderers[name] = await page.locator('.gpu-stage canvas').evaluate((canvas) => {
      const gl = canvas.getContext('webgl2');
      const debug = gl.getExtension('WEBGL_debug_renderer_info');
      return { gpu: debug ? gl.getParameter(debug.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER),
        canvas: `${canvas.width}×${canvas.height}`, dpr: devicePixelRatio };
    });

    const stops = portrait ? [[0, 'mobile-details'], [.50, 'mobile-dive'], [1, 'mobile-submerged']]
      : [[0, 'details'], [.24, 'dive-01'], [.36, 'dive-02'], [.48, 'dive-03'], [.60, 'dive-04'], [.72, 'dive-05'], [1, 'submerged']];
    for (const [fraction, filename] of stops) {
      await seek(page, fraction);
      await page.waitForTimeout(650);
      await capture(page, filename);
    }
    if (!portrait) {
      await seek(page, .48);
      await page.waitForTimeout(650);
      await capture(page, 'dive-03-reverse');
    }
    await context.close();
  }

  const { context, page } = await open(desktop, { recordVideo: { dir: join(output, 'raw-video'), size: desktop } });
  const video = page.video();
  await page.route(`**/${scene}`, async (route) => {
    // Keep the actual preload legible in the review recording before allowing the handoff.
    await new Promise((resolve) => setTimeout(resolve, 900));
    await route.continue();
  });
  await page.goto(url, { waitUntil: 'domcontentloaded' });
  await waitForWebGL(page);
  await page.waitForTimeout(3000);
  await page.evaluate(() => new Promise((resolve) => {
    const details = document.getElementById('details').offsetTop;
    const depth = document.getElementById('depth').offsetTop;
    const eased = (t) => t * t * (3 - 2 * t);
    const shots = [[0, details, 5000], [details, details, 1400], [details, depth, 6400], [depth, depth, 1700],
      [depth, details, 6400], [details, 0, 5000], [0, 0, 900]];
    let index = 0;
    let start;
    function frame(now) {
      start ??= now;
      const [from, to, duration] = shots[index];
      const t = Math.min(1, (now - start) / duration);
      scrollTo(0, from + (to - from) * eased(t));
      if (t >= 1) { index++; start = undefined; }
      if (index < shots.length) requestAnimationFrame(frame);
      else resolve();
    }
    requestAnimationFrame(frame);
  }));
  await context.close();
  await rename(await video.path(), join(output, 'scroll-experience.webm'));
  await writeFile(join(output, 'renderers.json'), JSON.stringify({ software, renderers }, null, 2));
} finally {
  await browser.close();
}
