import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import { gzipSync } from 'node:zlib';
import { chromium } from 'playwright';

const root = new URL(process.argv[2] ?? 'http://127.0.0.1:4173/tjp-aquifer/');
const water = new URL('water/', root).href;
const dir = 'review/m5';
const desktop = { width: 1440, height: 960 };
const mobile = { width: 390, height: 844 };
const button = (page, name) => page.getByRole('button', { name, exact: true });
const show = (page, selector) => page.locator(selector).evaluate((node) => node.scrollIntoView({ block: 'start' }));

async function picture(page, filename, selector) {
  const target = selector ? page.locator(selector) : page;
  await target.screenshot({ path: `${dir}/${filename}.jpg`, quality: 94 });
}

async function loadModel(page) {
  await button(page, 'Load 3D viewer').click();
  await page.locator('.bottle-study[data-renderer="webgl"] canvas').waitFor({ timeout: 30_000 });
}

async function capture(browser) {
  const context = await browser.newContext({ viewport: desktop, permissions: ['clipboard-read', 'clipboard-write'],
    recordVideo: { dir: `${dir}/raw`, size: desktop } });
  const page = await context.newPage();
  const video = page.video();
  await page.goto(root.href);
  await page.getByRole('navigation', { name: 'Main navigation' }).getByRole('link', { name: 'Water', exact: true }).click();
  await page.getByRole('heading', { name: 'Water for every occasion.' }).waitFor();
  await page.evaluate(() => document.fonts.ready);
  await picture(page, 'desktop-hero');
  await page.waitForTimeout(1550);
  await page.getByRole('link', { name: 'Inspect the bottle' }).click();
  await show(page, '.bottle-study');
  await picture(page, 'photographic-viewer');
  await loadModel(page);
  await show(page, '.bottle-study');
  await page.waitForTimeout(500);
  await picture(page, 'desktop-viewer');
  const viewport = page.locator('.bottle-study-viewport');
  const canvas = viewport.locator('canvas');
  const original = await canvas.screenshot();
  const { x, y, width, height } = await viewport.boundingBox();
  await page.mouse.move(x + width * .45, y + height * .44);
  await page.mouse.down();
  await page.mouse.move(x + width * .68, y + height * .44, { steps: 36 });
  await page.mouse.up();
  await page.waitForTimeout(850);
  assert(!(await canvas.screenshot()).equals(original), 'Dragging did not change the rendered bottle');
  await button(page, 'Rotate right').click();
  await button(page, 'Zoom in').click();
  await page.waitForTimeout(1100);
  await button(page, 'Reset view').click();
  await page.waitForTimeout(1250);
  assert((await canvas.screenshot()).equals(original), 'Reset did not restore the original bottle frame');
  await button(page, 'Cap & shoulders').click();
  await page.waitForTimeout(950);
  await picture(page, 'bottle-detail');
  await button(page, 'Waterline').click();
  await page.waitForTimeout(1600);
  await button(page, 'Show photograph').click();
  await page.waitForTimeout(1100);
  await page.getByRole('link', { name: 'Prepare a supply enquiry' }).click();
  await show(page, '.supply-studio');
  await page.getByLabel('Enquiry category').selectOption('Corporate supply');
  await page.getByLabel('Intended use').pressSequentially('Guest welcome bottles', { delay: 36 });
  await page.getByLabel('Preferred bottle size or packaging').fill('Please suggest a convenient individual format');
  await page.getByLabel('Estimated quantity').fill('About 250 bottles per month');
  await page.getByLabel('Supply frequency').selectOption('Recurring');
  await page.getByLabel('Delivery town or region').fill('Pretoria');
  await page.getByLabel('Requested date').fill('2027-03-01');
  await page.getByLabel('Additional requirements').fill('Please include options for event labels.');
  await page.waitForTimeout(1750);
  await button(page, 'Prepare supply summary').click();
  const draft = page.getByLabel('Supply enquiry summary');
  await draft.fill(`${await draft.inputValue()}\nThe first delivery date is flexible.`);
  await button(page, 'Copy summary').click();
  assert.equal(await page.evaluate(() => navigator.clipboard.readText()), await draft.inputValue());
  await picture(page, 'supply-enquiry', '.supply-studio');
  await page.waitForTimeout(3200);
  await context.close();
  await rename(await video.path(), `${dir}/water-review.webm`);

  for (const viewport of [mobile, { width: 820, height: 1100 }]) {
    const portrait = viewport === mobile;
    const page = await browser.newPage({ viewport, isMobile: portrait, hasTouch: portrait });
    await page.goto(water);
    await page.evaluate(() => document.fonts.ready);
    await picture(page, portrait ? 'mobile-hero' : 'tablet-hero');
    if (portrait) {
      await loadModel(page);
      await show(page, '.bottle-study');
      await picture(page, 'mobile-viewer');
      const bounds = await page.locator('.bottle-study-viewport').boundingBox();
      const session = await page.context().newCDPSession(page);
      const x = Math.round(bounds.x + bounds.width / 2);
      const y = Math.round(bounds.y + bounds.height * .72);
      const before = await page.evaluate(() => scrollY);
      await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
      for (let i = 1; i <= 10; i++) await session.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y: y - i * 13 }] });
      await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      await page.waitForFunction((previous) => scrollY > previous + 50, before);
    }
    await page.close();
  }
}

async function gzipScripts(urls) {
  const sizes = await Promise.all([...new Set(urls)].map(async (url) => {
    const path = new URL(url).pathname;
    return gzipSync(await readFile(`out/${path.slice(path.indexOf('_next/'))}`)).length;
  }));
  return +(sizes.reduce((sum, bytes) => sum + bytes, 0) / 1024).toFixed(1);
}

async function measure(browser, viewport, isMobile, software = false) {
  const page = await browser.newPage({ viewport, isMobile, hasTouch: isMobile });
  await page.addInitScript((forceSoftware) => {
    if (forceSoftware) {
      const context = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (type, options) {
        return Reflect.apply(context, this, [type, options?.failIfMajorPerformanceCaveat ? { ...options, failIfMajorPerformanceCaveat: false } : options]);
      };
    }
    window.waterLab = { lcp: 0, draws: 0 };
    new PerformanceObserver((entries) => {
      for (const entry of entries.getEntries()) window.waterLab.lcp = Math.round(entry.startTime);
    }).observe({ type: 'largest-contentful-paint', buffered: true });
    for (const method of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']) {
      const original = WebGL2RenderingContext.prototype[method];
      WebGL2RenderingContext.prototype[method] = function (...args) {
        if (this.canvas instanceof HTMLCanvasElement && this.canvas.closest('.bottle-study')) window.waterLab.draws++;
        return Reflect.apply(original, this, args);
      };
    }
  }, software);
  const scripts = () => page.evaluate(() => performance.getEntriesByType('resource').filter((entry) => entry.name.endsWith('.js')).map((entry) => entry.name));
  await page.goto(water);
  await page.waitForTimeout(850);
  const initial = await scripts();
  const lcpMs = await page.evaluate(() => window.waterLab.lcp);
  const loadedAt = await page.evaluate(() => {
    const control = document.querySelector('.bottle-study-tools > button');
    control.addEventListener('click', () => { window.waterLab.requested = performance.now(); }, { once: true });
    return performance.now();
  });
  await loadModel(page);
  const modelReadyMs = await page.evaluate((fallbackTime) => Math.round(performance.now() - (window.waterLab.requested ?? fallbackTime)), loadedAt);
  const deferred = (await scripts()).filter((url) => !initial.includes(url));
  await show(page, '.bottle-study');
  const result = await page.evaluate(() => new Promise((resolve) => {
    const canvas = document.querySelector('.bottle-study canvas');
    const gl = canvas.getContext('webgl2');
    const debug = gl.getExtension('WEBGL_debug_renderer_info');
    const renderer = gl.getParameter(debug ? debug.UNMASKED_RENDERER_WEBGL : gl.RENDERER);
    const controls = [...document.querySelectorAll('.bottle-study-tools button')];
    const rotate = controls.find((item) => item.textContent === 'Rotate right');
    const frames = [];
    let start, last, lastDraws, lastInput;
    function tick(now) {
      start ??= now;
      if (lastInput === undefined || now - lastInput >= 130) { rotate.click(); lastInput = now; }
      const draws = window.waterLab.draws;
      if (lastDraws === undefined || draws > lastDraws) {
        if (last !== undefined) frames.push(now - last);
        last = now;
        lastDraws = draws;
      }
      if (now - start < 2300) requestAnimationFrame(tick);
      else {
        frames.sort((a, b) => a - b);
        const ms = (fraction) => frames.length ? +frames[Math.floor((frames.length - 1) * fraction)].toFixed(1) : null;
        resolve({ renderer, canvas: [canvas.width, canvas.height], samples: frames.length, medianMs: ms(.5), p90Ms: ms(.9) });
      }
    }
    requestAnimationFrame(tick);
  }));
  await page.close();
  return { ...result, viewport, lcpMs, modelReadyMs, initialJsGzipKiB: await gzipScripts(initial), deferredJsGzipKiB: await gzipScripts(deferred) };
}

await mkdir(dir, { recursive: true });
const browser = await chromium.launch({ channel: 'chrome', headless: false });
try {
  const mode = process.env.REVIEW_MODE;
  if (mode !== 'performance') await capture(browser);
  if (mode !== 'capture') {
    const lab = { width: 1120, height: 800 };
    const commit = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
    const performance = { commit, nativeDesktop: [await measure(browser, lab, false), await measure(browser, lab, false)],
      nativePortraitEmulation: await measure(browser, mobile, true) };
    const software = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
    try { performance.forcedSwiftShader = await measure(software, lab, false, true); }
    finally { await software.close(); }
    await writeFile(`${dir}/performance.json`, JSON.stringify(performance, null, 2));
    console.log(JSON.stringify(performance, null, 2));
  }
} finally { await browser.close(); }
