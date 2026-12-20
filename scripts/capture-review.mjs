import { chromium } from 'playwright';
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';

const prefix = process.env.NEXT_PUBLIC_BASE_PATH ?? '/tjp-aquifer';
const url = `http://127.0.0.1:4173${prefix}/`;
const review = process.env.REVIEW_DIR ?? 'review';
const args = ['--enable-webgl', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'];
const browser = await chromium.launch({ args, executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE });
const shots = [['home', '01-arrival'], ['details', '02-details'], ['depth', '03-beneath-the-surface'],
  ['purification', '04-science'], ['solutions', '05-possibilities'], ['startup', '05-business-startup']];

function allowSoftware() {
  const original = HTMLCanvasElement.prototype.getContext;
  Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
    value(type, options) {
      return Reflect.apply(original, this, [type, options?.failIfMajorPerformanceCaveat
        ? { ...options, failIfMajorPerformanceCaveat: false } : options]);
    },
  });
}

async function visit(viewport, options = {}) {
  const { software, video, throttle, portrait } = options;
  const context = await browser.newContext({ viewport, reducedMotion: software ? 'no-preference' : 'reduce',
    ...(portrait ? { deviceScaleFactor: 2, isMobile: true, hasTouch: true } : {}),
    ...(video ? { recordVideo: { dir: join(review, 'raw-video'), size: { width: 1152, height: 720 } } } : {}),
  });
  const page = await context.newPage();
  if (software) await page.addInitScript(allowSoftware);
  await page.addInitScript(() => {
    window.openingMetrics = { lcp: 0, cls: 0 };
    new PerformanceObserver((list) => {
      for (const e of list.getEntries()) window.openingMetrics.lcp = Math.round(e.startTime);
    }).observe({ type: 'largest-contentful-paint', buffered: true });
    let sessionValue = 0;
    let sessionStart = 0;
    let lastShift = 0;
    new PerformanceObserver((list) => {
      for (const e of list.getEntries()) {
        if (e.hadRecentInput) continue;
        sessionValue = e.startTime - lastShift < 1000 && e.startTime - sessionStart < 5000 ? sessionValue + e.value : e.value;
        if (sessionValue === e.value) sessionStart = e.startTime;
        lastShift = e.startTime;
        window.openingMetrics.cls = Math.max(window.openingMetrics.cls, sessionValue);
      }
    }).observe({ type: 'layout-shift', buffered: true });
  });
  if (throttle) {
    const cdp = await context.newCDPSession(page);
    await cdp.send('Network.enable');
    await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150,
      downloadThroughput: 200_000, uploadThroughput: 94_000 });
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  }
  await page.goto(url);
  await page.locator('.stage').waitFor();
  await page.waitForFunction(() => ['webgl', 'fallback'].includes(document.querySelector('.stage')?.dataset.renderer));
  if (software) await page.locator('.stage[data-renderer="webgl"] canvas').waitFor();
  await page.locator('.hero-bottle').evaluate((image) => image.decode());
  await page.evaluate(() => document.fonts.ready.then(() => {}));
  return { page, context };
}

async function openingFrameTimes(page) {
  return page.evaluate(() => new Promise((resolve) => {
    const canvas = document.querySelector('.gpu-stage canvas');
    const samples = [];
    let first, previous;
    function sample(now) {
      if (previous !== undefined) samples.push(now - previous);
      first ??= now;
      previous = now;
      if (now - first < 2500) { requestAnimationFrame(sample); return; }
      samples.sort((a, b) => a - b);
      const ms = (index) => Number(samples[Math.floor((samples.length - 1) * index)].toFixed(1));
      resolve({ frames: samples.length, medianMs: ms(.5), p90Ms: ms(.9), canvas: `${canvas.width}×${canvas.height}` });
    }
    requestAnimationFrame(sample);
  }));
}

async function chapterShot(page, id, filename) {
  await page.locator(`#${id}`).evaluate((element) => window.scrollTo(0, element.getBoundingClientRect().top + window.scrollY));
  if (id === 'depth') await page.waitForFunction(() => {
    const stage = document.querySelector('.stage');
    return stage && Number(getComputedStyle(stage).getPropertyValue('--dive')) > .95;
  });
  await page.waitForTimeout(650);
  await page.screenshot({ path: join(review, filename), quality: 92 });
}

async function metrics(page) {
  const result = await page.evaluate(() => ({ ...window.openingMetrics,
    renderer: document.querySelector('.stage')?.dataset.renderer,
    resources: [...new Set(performance.getEntriesByType('resource').map((entry) => new URL(entry.name).pathname))],
  }));
  const resources = result.resources.filter((path) => path.startsWith(`${prefix}/`));
  const js = resources.filter((path) => path.endsWith('.js'));
  const imgs = resources.filter((path) => path.includes('/assets/hero/') && path.endsWith('.webp'));
  const all = resources.filter((path) => path.includes('/assets/') && path.endsWith('.webp'));
  return { ...result, js, imageKiB: (await bytes(imgs, false) / 1024).toFixed(1),
    allImagesKiB: (await bytes(all, false) / 1024).toFixed(1) };
}

async function bytes(paths, gzip) {
  const files = await Promise.all(paths.map((path) => readFile(`out${path.slice(prefix.length)}`)));
  return files.reduce((sum, file) => sum + (gzip ? gzipSync(file).length : file.length), 0);
}

try {
  await mkdir(review, { recursive: true });
  const desktopPhoto = await visit({ width: 1440, height: 900 });
  await desktopPhoto.page.waitForTimeout(650);
  const desktopFallback = await metrics(desktopPhoto.page);
  await desktopPhoto.page.screenshot({ path: join(review, '01-arrival-desktop-fallback.jpg'), quality: 92 });
  await desktopPhoto.context.close();

  const mobile = await visit({ width: 390, height: 844 }, { portrait: true, throttle: true });
  await mobile.page.waitForTimeout(1800);
  const mobileFallback = await metrics(mobile.page);
  await mobile.page.screenshot({ path: join(review, '01-arrival-mobile.jpg'), quality: 92 });
  await mobile.context.close();

  const motionPhoto = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const motionPage = await motionPhoto.newPage();
  await motionPage.addInitScript(() => Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', { value: () => null }));
  await motionPage.goto(url);
  await motionPage.waitForTimeout(900);
  const motionPaths = await motionPage.evaluate(() => performance.getEntriesByType('resource')
    .map((entry) => new URL(entry.name).pathname).filter((path) => path.endsWith('.js')));
  await motionPhoto.close();

  const desktop = await visit({ width: 1440, height: 900 }, { software: true });
  await desktop.page.waitForTimeout(5400);
  const software = await metrics(desktop.page);
  const desktopFrames = await openingFrameTimes(desktop.page);
  for (const [id, title] of shots) {
    await chapterShot(desktop.page, id, `${title}-desktop.jpg`);
  }
  await desktop.context.close();

  const renderedMobile = await visit({ width: 390, height: 844 }, { portrait: true, software: true });
  await renderedMobile.page.waitForTimeout(5400);
  const portraitFrames = await openingFrameTimes(renderedMobile.page);
  await renderedMobile.page.screenshot({ path: join(review, '01-arrival-mobile-webgl.jpg'), quality: 92 });
  await chapterShot(renderedMobile.page, 'purification', '04-science-mobile.jpg');
  await chapterShot(renderedMobile.page, 'startup', '05-business-startup-mobile.jpg');
  const mobileRenderer = await renderedMobile.page.locator('.stage').getAttribute('data-renderer');
  await renderedMobile.context.close();

  const { resources: desktopImages, js: baseline, ...plainDesktop } = desktopFallback;
  const { resources: mobileImages, js: mobileJs, ...plainMobile } = mobileFallback;
  const { resources: softwareImages, js: graphicsJs, ...plainSoftware } = software;
  const report = { desktop: { ...plainDesktop, resources: desktopImages }, mobile: { ...plainMobile, resources: mobileImages },
    desktopWebgl: { ...plainSoftware, resources: softwareImages }, mobileRenderer,
    softwareFrameTimes: { desktop: desktopFrames, portrait: portraitFrames },
    initialJsGzipKiB: +(await bytes(baseline, true) / 1024).toFixed(1),
    mobileJsGzipKiB: +(await bytes(mobileJs, true) / 1024).toFixed(1),
    motionJsGzipKiB: +(await bytes([...new Set(motionPaths)].filter((path) => !baseline.includes(path)), true) / 1024).toFixed(1),
    sceneJsGzipKiB: +(await bytes(graphicsJs.filter((path) => !motionPaths.includes(path)), true) / 1024).toFixed(1),
  };
  await writeFile(join(review, 'measurements.json'), JSON.stringify(report, null, 2));
  console.log(JSON.stringify({ ...report, desktop: plainDesktop, mobile: plainMobile, desktopWebgl: plainSoftware }));

  if (process.env.CAPTURE_VIDEO === '1') {
    const recording = await visit({ width: 1152, height: 720 }, { software: true, video: true });
    await recording.page.waitForTimeout(4700);
    await recording.page.evaluate(() => new Promise((resolve) => {
      const distance = document.documentElement.scrollHeight - innerHeight;
      const start = performance.now();
      function scroll(now) {
        const progress = Math.min(1, (now - start) / 16000);
        window.scrollTo(0, distance * (progress * progress * (3 - 2 * progress)));
        if (progress < 1) requestAnimationFrame(scroll);
        else resolve();
      }
      requestAnimationFrame(scroll);
    }));
    await recording.page.waitForTimeout(600);
    const video = recording.page.video();
    await recording.context.close();
    await rename(await video.path(), join(review, 'scroll-experience.webm'));
  }
} finally {
  await browser.close();
}
