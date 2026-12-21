import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import { gzipSync } from 'node:zlib';
import { chromium } from 'playwright';

const root = new URL(process.argv[2] ?? 'http://127.0.0.1:4173/tjp-aquifer/');
const route = new URL('startup/', root).href;
const dir = 'review/m6';
const desktop = { width: 1440, height: 960 };
const tablet = { width: 820, height: 1100 };
const phone = { width: 390, height: 844 };
const button = (scope, name) => scope.getByRole('button', { name, exact: true });
const show = (page, selector) => page.locator(selector).evaluate((node) => node.scrollIntoView({ block: 'start' }));
const model = (page, name = 'Bottled water production') => page.getByRole('radio', { name, exact: true }).check();

async function picture(page, name, selector) {
  await (selector ? page.locator(selector) : page).screenshot({ path: `${dir}/${name}.jpg`, quality: 94 });
}

async function load(page) {
  await button(page, 'Load 3D facility').click();
  const scene = page.locator('#startup-facility[data-renderer="webgl"] canvas');
  await scene.waitFor({ timeout: 30_000 });
  return scene;
}

async function decodeHero(page) {
  const size = await page.locator('.startup-hero-image').evaluate(async (image) => {
    await image.decode();
    await document.fonts.ready;
    return image.naturalWidth;
  });
  assert(size > 0);
}

async function scenario(page, name, values) {
  await page.getByRole('radio', { name, exact: true }).check();
  for (const [id, entry] of Object.entries(values)) await page.locator(`#startup-input-${id}`).fill(entry);
}

async function record(browser) {
  const context = await browser.newContext({ viewport: desktop, permissions: ['clipboard-read', 'clipboard-write'], recordVideo: { dir: `${dir}/raw`, size: desktop } });
  const page = await context.newPage();
  const video = page.video();
  await page.goto(root.href);
  await page.getByRole('navigation', { name: 'Main navigation' }).getByRole('link', { name: 'Business Startup' }).click();
  await page.getByRole('link', { name: 'Open the Water Business Startup Studio' }).click();
  await decodeHero(page);
  await picture(page, 'desktop-hero');
  await page.waitForTimeout(1700);
  await page.getByRole('link', { name: 'Enter the Startup Studio' }).click();
  await model(page);
  await show(page, '#startup-model');
  await picture(page, 'business-model');
  await page.waitForTimeout(1050);
  await show(page, '.studio-explorer');
  await picture(page, 'static-floor-plan');
  const canvas = await load(page);
  await show(page, '.studio-explorer');
  await page.waitForTimeout(500);
  const initial = await canvas.screenshot();
  await button(page, 'Enable orbit gestures').click();
  const { x, y, width, height } = await canvas.boundingBox();
  await page.mouse.move(x + width * .49, y + height * .55);
  await page.mouse.down();
  await page.mouse.move(x + width * .61, y + height * .58, { steps: 20 });
  await page.mouse.up();
  assert(!(await canvas.screenshot()).equals(initial), 'Orbit should change the rendered view');
  await button(page, 'Zoom in').click();
  await page.waitForTimeout(1000);
  await button(page, 'Reset camera').click();
  await page.waitForTimeout(500);
  assert((await canvas.screenshot()).equals(initial), 'Reset should restore the initial frame');
  await button(page, 'Lock orbit gestures').click();
  await button(page, 'Filling and sealing').click();
  await button(page, 'Trace the process').click();
  await picture(page, 'desktop-facility', '.studio-explorer');
  await page.waitForTimeout(2100);
  await model(page, 'Water distribution');
  await show(page, '.studio-explorer');
  await picture(page, 'distribution-facility', '.studio-explorer');
  await page.waitForTimeout(1700);
  await model(page);
  await button(page, 'Show floor plan').click();
  await show(page, '#startup-finance');
  await page.getByLabel('Sale unit (optional)').fill('One case (demonstration only)');
  const example = { equipment: '12000', installation: '2000', premises: '3000', capital: '1000', rent: '800', utilities: '275',
    staffing: '1000', maintenance: '50', packaging: '80', other: '40', price: '9.75', variable: '3.75' };
  await scenario(page, 'Base', { ...example, volume: '800' });
  await scenario(page, 'Low', { ...example, volume: '0' });
  await scenario(page, 'High', { ...example, volume: '1200' });
  await page.getByRole('radio', { name: 'Base', exact: true }).check();
  await show(page, '.studio-results');
  await page.getByText('Formulas and exclusions', { exact: true }).click();
  await picture(page, 'financial-comparison');
  await page.waitForTimeout(2400);
  await page.getByRole('checkbox', { name: 'Choose a business model' }).check();
  await page.getByRole('checkbox', { name: 'Review financial readiness' }).check();
  await show(page, '#startup-readiness');
  await picture(page, 'readiness');
  await button(page, 'Generate startup brief').click();
  const draft = page.getByLabel('Editable startup brief');
  const text = `${await draft.inputValue()}\n- Can the supplier document cleaning procedures and operator training?\n\nFigures in this file were entered for demonstration. They are not market prices.`;
  await draft.fill(text);
  await button(page, 'Copy brief').click();
  assert.equal(await page.evaluate(() => navigator.clipboard.readText()), text);
  const downloading = page.waitForEvent('download');
  await button(page, 'Download brief').click();
  await (await downloading).saveAs(`${dir}/water-business-startup-brief.txt`);
  await picture(page, 'brief', '.studio-brief-box');
  await page.waitForTimeout(2400);
  await context.close();
  await rename(await video.path(), `${dir}/startup-review.webm`);

  for (const viewport of [tablet, phone]) {
    const mobile = viewport === phone;
    const page = await browser.newPage({ viewport, isMobile: mobile, hasTouch: mobile, reducedMotion: 'reduce' });
    await page.goto(route);
    await decodeHero(page);
    await picture(page, mobile ? 'mobile-hero' : 'tablet-hero');
    if (mobile) {
      await model(page);
      const canvas = await load(page);
      await show(page, '.studio-explorer');
      await picture(page, 'mobile-facility');
      await canvas.evaluate((element) => element.getContext('webgl2').getExtension('WEBGL_lose_context')?.loseContext());
      await page.locator('#startup-facility[data-renderer="fallback"]').waitFor();
      await picture(page, 'mobile-fallback');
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

async function measure(browser, viewport, mobile = false) {
  const page = await browser.newPage({ viewport, isMobile: mobile, hasTouch: mobile });
  await page.addInitScript(() => {
    window.startupLab = { lcp: 0, draws: 0 };
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) window.startupLab.lcp = Math.round(entry.startTime);
    }).observe({ type: 'largest-contentful-paint', buffered: true });
    for (const method of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']) {
      const original = WebGL2RenderingContext.prototype[method];
      WebGL2RenderingContext.prototype[method] = function (...args) {
        if (this.canvas instanceof HTMLCanvasElement && this.canvas.closest('.studio-canvas')) window.startupLab.draws++;
        return Reflect.apply(original, this, args);
      };
    }
  });
  await page.goto(route);
  await decodeHero(page);
  await page.waitForTimeout(800);
  const scripts = () => page.evaluate(() => performance.getEntriesByType('resource').filter((entry) => entry.name.endsWith('.js')).map((entry) => entry.name));
  const initial = await scripts();
  const lcpMs = await page.evaluate(() => window.startupLab.lcp);
  await model(page);
  await page.locator('.studio-controls > button').first().evaluate((control) => control.addEventListener('click', () => {
    window.startupLab.request = performance.now();
  }, { once: true }));
  await load(page);
  const modelReadyMs = await page.evaluate(() => Math.round(performance.now() - window.startupLab.request));
  const additional = (await scripts()).filter((url) => !initial.includes(url));
  await show(page, '.studio-viewport');
  await button(page, 'Trace the process').click();
  const frames = await page.evaluate(() => new Promise((resolve) => {
    const canvas = document.querySelector('.studio-canvas canvas');
    const gl = canvas.getContext('webgl2');
    const debug = gl.getExtension('WEBGL_debug_renderer_info');
    const renderer = gl.getParameter(debug ? debug.UNMASKED_RENDERER_WEBGL : gl.RENDERER);
    const frames = [];
    let start, last, prior = -1;
    function tick(now) {
      start ??= now;
      const draws = window.startupLab.draws;
      if (draws > prior) { if (last !== undefined) frames.push(now - last); last = now; prior = draws; }
      if (now - start < 2400) requestAnimationFrame(tick);
      else {
        frames.sort((a, b) => a - b);
        const ms = (p) => frames.length ? +frames[Math.floor((frames.length - 1) * p)].toFixed(1) : null;
        resolve({ renderer, canvas: [canvas.width, canvas.height], samples: frames.length, medianMs: ms(.5), p90Ms: ms(.9) });
      }
    }
    requestAnimationFrame(tick);
  }));
  await page.close();
  return { viewport, lcpMs, modelReadyMs, ...frames, initialJsGzipKiB: await gzipScripts(initial), deferredJsGzipKiB: await gzipScripts(additional) };
}

await mkdir(dir, { recursive: true });
const browser = await chromium.launch({ channel: 'chrome', headless: false });
try {
  const mode = process.env.REVIEW_MODE;
  if (mode !== 'performance') await record(browser);
  if (mode !== 'capture') {
    const lab = { width: 1120, height: 800 };
    const commit = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
    const report = { commit, nativeDesktop: [await measure(browser, lab), await measure(browser, lab)], nativePortraitEmulation: await measure(browser, phone, true) };
    await writeFile(`${dir}/performance.json`, JSON.stringify(report, null, 2));
    console.log(JSON.stringify(report, null, 2));
  }
} finally { await browser.close(); }
