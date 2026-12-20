import { chromium } from 'playwright';
import { mkdir, readdir, rename, stat } from 'node:fs/promises';
import { join } from 'node:path';

const output = 'review/bottle-correction';
const url = `http://127.0.0.1:4173${process.env.NEXT_PUBLIC_BASE_PATH ?? '/tjp-aquifer'}/`;
const viewport = { width: 1152, height: 720 };
const args = ['--enable-webgl', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'];
const browser = await chromium.launch({ args, executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE });

async function openPage(options = {}) {
  const context = await browser.newContext({ viewport, ...options });
  const page = await context.newPage();
  await page.addInitScript(() => {
    const getContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type, attributes) {
      return Reflect.apply(getContext, this, [type, attributes?.failIfMajorPerformanceCaveat
        ? { ...attributes, failIfMajorPerformanceCaveat: false } : attributes]);
    };
  });
  return { context, page };
}

async function shot(page, name) {
  await page.screenshot({ path: join(output, `${name}.jpg`), quality: 94, timeout: 60_000 });
}

async function rendered(page) {
  await page.waitForFunction(() => {
    const stage = document.querySelector('.stage[data-renderer="webgl"]');
    return stage && getComputedStyle(stage.querySelector('.gpu-stage')).opacity === '1';
  });
}

async function detailsTop(page) {
  return page.locator('#details').evaluate((section) => Math.round(section.getBoundingClientRect().top + scrollY));
}

async function turnForOpticalInspection(page, angle) {
  // The shipped bottle has a fixed pose. This review-only probe turns the existing mesh
  // under the same lights to check angles outside the authored camera parallax as well.
  await page.locator('.gpu-stage canvas').evaluate((canvas, angle) => {
    const fiberKey = Object.keys(canvas).find((key) => key.startsWith('__reactFiber$'));
    for (let fiber = canvas[fiberKey]; fiber; fiber = fiber.return) {
      for (let hook = fiber.memoizedState; hook; hook = hook.next) {
        const state = hook.memoizedState?.current;
        if (state?.gl?.domElement !== canvas) continue;
        const bottle = state.scene.getObjectsByProperty('isGroup', true).find((group) =>
          group.children.some((child) => String(child.material?.customProgramCacheKey()) === 'aquifer-liquid'));
        if (!bottle) throw new Error('Could not find bottle mesh');
        bottle.rotation.y = -.22 + angle * Math.PI / 180;
        return;
      }
    }
    throw new Error('Could not find the local scene for the optical inspection');
  }, angle);
}

try {
  await mkdir(output, { recursive: true });
  const { context, page } = await openPage();
  const chunkDir = 'out/_next/static/chunks';
  const chunks = await Promise.all((await readdir(chunkDir)).filter((file) => file.endsWith('.js'))
    .map(async (file) => ({ file, size: (await stat(join(chunkDir, file))).size })));
  const sceneChunk = chunks.sort((a, b) => b.size - a.size)[0].file;
  let release;
  const gate = new Promise((resolve) => { release = resolve; });
  await page.route(`**/${sceneChunk}`, async (route) => { await gate; await route.continue(); });
  await page.goto(url, { waitUntil: 'domcontentloaded' });
  await page.locator('.stage[data-renderer="loading"]').waitFor();
  await page.locator('.hero-bottle').evaluate((image) => image.decode());
  await shot(page, '01-photo-preload');
  release();
  await rendered(page);
  await shot(page, '02-arrival-handoff');
  await page.waitForTimeout(4400);
  await shot(page, '03-arrival-stationary');
  const top = await detailsTop(page);
  for (const percent of [25, 50, 75, 100]) {
    await page.evaluate((y) => scrollTo(0, y), top * percent / 100);
    await page.waitForTimeout(650);
    await shot(page, `04-scroll-${percent}`);
  }
  await page.evaluate(() => scrollTo(0, 0));
  await page.waitForTimeout(650);
  for (const angle of [0, 45, 90, 135, 180, 225, 270, 315]) {
    await turnForOpticalInspection(page, angle);
    await page.waitForTimeout(200);
    await shot(page, `05-angle-${String(angle).padStart(3, '0')}`);
  }
  await context.close();

  for (const reduced of [false, true]) {
    const mobile = await openPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true,
      deviceScaleFactor: 2, reducedMotion: reduced ? 'reduce' : 'no-preference' });
    await mobile.page.goto(url);
    if (reduced) {
      await mobile.page.locator('.stage[data-renderer="fallback"]').waitFor();
      await mobile.page.locator('.hero-bottle').evaluate((image) => image.decode());
    } else {
      await rendered(mobile.page);
      await mobile.page.waitForTimeout(4000);
    }
    await shot(mobile.page, reduced ? '06-mobile-reduced' : '06-mobile-webgl');
    await mobile.context.close();
  }

  const recording = await openPage({ recordVideo: { dir: join(output, 'raw-video'), size: viewport } });
  await recording.page.goto(url);
  await rendered(recording.page);
  await recording.page.waitForTimeout(4000);
  const destination = await detailsTop(recording.page);
  await recording.page.evaluate((destination) => new Promise((resolve) => {
    let started;
    function animate(now) {
      started ??= now;
      const seconds = (now - started) / 1000;
      const x = innerWidth * (.5 + .38 * Math.sin(Math.PI * Math.min(seconds, 6) / 3));
      window.dispatchEvent(new PointerEvent('pointermove', { clientX: x, clientY: innerHeight * .47 }));
      const t = Math.max(0, Math.min(1, (seconds - 6) / 9));
      scrollTo(0, destination * t * t * (3 - 2 * t));
      if (t < 1) requestAnimationFrame(animate);
      else resolve();
    }
    requestAnimationFrame(animate);
  }), destination);
  await recording.page.waitForTimeout(3600);
  const video = recording.page.video();
  await recording.context.close();
  await rename(await video.path(), join(output, 'arrival-to-details.webm'));
} finally {
  await browser.close();
}
