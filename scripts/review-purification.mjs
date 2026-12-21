import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import { gzipSync } from 'node:zlib';
import { chromium } from 'playwright';

const root = new URL(process.argv[2] ?? 'http://127.0.0.1:4173/tjp-aquifer/');
const baseline = process.argv[3] ? new URL(process.argv[3]) : null;
const route = new URL('purification/', root).href;
const output = 'review/m4';
const desktop = { width: 1440, height: 960 };
const portrait = { width: 390, height: 844 };
const lab = { width: 1120, height: 800 };
const commit = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
const mode = process.env.REVIEW_MODE ?? 'all';
await mkdir(output, { recursive: true });

const button = (page, name) => page.getByRole('button', { name, exact: true });
const show = (page, element) => page.locator(element).evaluate((node) => node.scrollIntoView({ block: 'start' }));

async function loadModel(page) {
  await button(page, 'Load 3D model').click();
  await page.locator('.ro-explorer[data-renderer="webgl"] canvas').waitFor({ timeout: 45_000 });
}

async function picture(page, file, selector) {
  const options = { path: `${output}/${file}.jpg`, quality: 94, timeout: 45_000 };
  await (selector ? page.locator(selector).screenshot(options) : page.screenshot(options));
}

async function followSeparation(page) {
  await button(page, 'Follow the Water').click();
  for (let i = 0; i < 4; i++) await button(page, 'Next').click();
  await button(page, 'Play').click();
}

async function prepareEnquiry(page) {
  await page.getByLabel('What are you interested in?').selectOption('Starting a water business');
  await page.getByLabel('Town or region (optional)').fill('Pretoria');
  await page.getByLabel('Water source (optional)').selectOption('Municipal supply');
  await page.getByLabel('What do you need the water system to do?').fill('I am planning a refill business and want to understand which pretreatment and monitoring the local supply would need.');
  await button(page, 'Prepare enquiry summary').click();
  await button(page, 'Copy summary').click();
  await page.getByText('Copied to clipboard. Nothing has been sent.').waitFor();
}

async function capture(browser) {
  const context = await browser.newContext({ viewport: desktop, permissions: ['clipboard-read', 'clipboard-write'],
    recordVideo: { dir: `${output}/raw`, size: desktop } });
  const page = await context.newPage();
  const video = page.video();
  await page.goto(root.href);
  await show(page, '#purification');
  await page.waitForTimeout(1100);
  await page.getByRole('link', { name: 'Open the interactive purification explorer' }).click();
  await page.getByRole('heading', { name: 'The Science of Better Water.' }).waitFor();
  await page.evaluate(() => document.fonts.ready);
  await picture(page, 'desktop-hero');
  await page.waitForTimeout(1700);
  await page.getByRole('link', { name: 'Enter the explorer' }).click();
  await loadModel(page);
  await show(page, '.ro-explorer');
  await picture(page, 'assembled');
  const surface = page.locator('canvas');
  const original = await surface.screenshot();
  await button(page, 'Enable rotate & pan').click();
  const bounds = (await surface.boundingBox());
  const x = bounds.x + bounds.width * .50;
  const y = bounds.y + bounds.height * .46;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + 122, y + 28, { steps: 16 });
  await page.mouse.up();
  await page.waitForTimeout(680);
  const orbited = await surface.screenshot();
  assert(!orbited.equals(original), 'Camera orbit did not change the rendered model');
  await page.mouse.move(x, y);
  await page.mouse.down({ button: 'right' });
  await page.mouse.move(x + 55, y + 20, { steps: 10 });
  await page.mouse.up({ button: 'right' });
  await page.waitForTimeout(650);
  assert(!(await surface.screenshot()).equals(orbited), 'Camera pan did not change the rendered model');
  await button(page, 'Zoom in').click();
  await page.waitForTimeout(750);
  await button(page, 'Reset camera').click();
  await page.waitForTimeout(850);
  assert((await surface.screenshot()).equals(original), 'Reset did not restore the default rendering');
  await page.getByLabel('Select a component').selectOption('pump');
  await page.waitForTimeout(950);
  await followSeparation(page);
  await show(page, '.ro-explorer');
  await picture(page, 'water-flow');
  await page.locator('.ro-mode-panel').getByRole('heading', { name: 'Two separate outlets' }).waitFor();
  await page.waitForTimeout(1000);
  await picture(page, 'outlet-flow');
  await button(page, 'Pause').click();
  await button(page, 'Previous').click();
  await button(page, 'Exploded View').click();
  await show(page, '.ro-explorer');
  await page.waitForTimeout(1250);
  await picture(page, 'exploded');
  await page.waitForTimeout(1000);
  await button(page, 'Restore assembled system').click();
  await page.waitForTimeout(1700);
  await show(page, '#consultation');
  await prepareEnquiry(page);
  await picture(page, 'consultation', '.ro-enquiry');
  await page.waitForTimeout(1400);
  await context.close();
  await rename(await video.path(), `${output}/operating-modes.webm`);

  const mobile = await browser.newContext({ viewport: portrait, isMobile: true, hasTouch: true });
  const pageMobile = await mobile.newPage();
  await pageMobile.goto(route);
  await pageMobile.evaluate(() => document.fonts.ready);
  await picture(pageMobile, 'mobile-hero');
  await loadModel(pageMobile);
  await show(pageMobile, '.ro-explorer');
  await picture(pageMobile, 'mobile-explorer');
  await button(pageMobile, 'Exploded View').click();
  await show(pageMobile, '.ro-explorer');
  await pageMobile.waitForTimeout(1200);
  await picture(pageMobile, 'mobile-exploded');
  await button(pageMobile, 'Show diagram').click();
  await show(pageMobile, '.ro-explorer');
  await picture(pageMobile, 'mobile-diagram');
  await mobile.close();
}

async function instrument(page, software) {
  await page.addInitScript((forcedSoftware) => {
    if (forcedSoftware) {
      const context = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (type, options) {
        return Reflect.apply(context, this, [type, options?.failIfMajorPerformanceCaveat ? { ...options, failIfMajorPerformanceCaveat: false } : options]);
      };
    }
    window.roLab = { draws: 0, lcp: 0 };
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) window.roLab.lcp = Math.round(entry.startTime);
    }).observe({ type: 'largest-contentful-paint', buffered: true });
    for (const method of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']) {
      const original = WebGL2RenderingContext.prototype[method];
      WebGL2RenderingContext.prototype[method] = function (...args) {
        if (this.canvas instanceof HTMLCanvasElement && this.canvas.closest('.ro-viewport')) window.roLab.draws++;
        return Reflect.apply(original, this, args);
      };
    }
  }, software);
}

async function labSample(browser, software, viewport = lab, isMobile = false) {
  const page = await browser.newPage({ viewport, deviceScaleFactor: 1, ...(isMobile ? { isMobile: true, hasTouch: true } : {}) });
  await instrument(page, software);
  await page.goto(route);
  await page.waitForTimeout(900);
  const loading = await page.evaluate(() => ({ lcpMs: window.roLab.lcp,
    scripts: performance.getEntriesByType('resource').filter((entry) => entry.name.endsWith('.js')).map((entry) => entry.name) }));
  const started = Date.now();
  await loadModel(page);
  const modelReadyMs = Date.now() - started;
  const graphics = await page.locator('canvas').evaluate((canvas) => {
    const gl = canvas.getContext('webgl2');
    const debug = gl.getExtension('WEBGL_debug_renderer_info');
    return { renderer: gl.getParameter(debug ? debug.UNMASKED_RENDERER_WEBGL : gl.RENDERER), canvas: [canvas.width, canvas.height] };
  });
  const allScripts = await page.evaluate(() => performance.getEntriesByType('resource').filter((entry) => entry.name.endsWith('.js')).map((entry) => entry.name));
  await followSeparation(page);
  await show(page, '.ro-viewport');
  const rendered = await page.evaluate(() => new Promise((resolve) => {
    const elapsed = [];
    const draws = [];
    let start, last, previousDraws;
    function sample(now) {
      start ??= now;
      const count = window.roLab.draws;
      if (last !== undefined) { elapsed.push(now - last); draws.push(count - previousDraws); }
      last = now;
      previousDraws = count;
      if (now - start < 2200) requestAnimationFrame(sample);
      else {
        const quantile = (values, p) => +values.sort((a, b) => a - b)[Math.floor((values.length - 1) * p)].toFixed(1);
        resolve({ frameSamples: elapsed.length, medianMs: quantile(elapsed, .5), p90Ms: quantile(elapsed, .9), medianDraws: quantile(draws, .5) });
      }
    }
    requestAnimationFrame(sample);
  }));
  await page.close();
  return { ...graphics, ...rendered, modelReadyMs, lcpMs: loading.lcpMs,
    initialJsGzipKiB: await payload(loading.scripts), deferredJsGzipKiB: await payload(allScripts.filter((url) => !loading.scripts.includes(url))) };
}

async function payload(urls, directory = 'out') {
  const sizes = await Promise.all([...new Set(urls)].map(async (url) => {
    const path = new URL(url).pathname;
    return gzipSync(await readFile(`${directory}/${path.slice(path.indexOf('_next/'))}`)).length;
  }));
  return +(sizes.reduce((sum, value) => sum + value, 0) / 1024).toFixed(1);
}

async function homepage(browser, location, directory) {
  const page = await browser.newPage({ viewport: lab, reducedMotion: 'reduce' });
  await instrument(page, false);
  await page.goto(location.href);
  await page.waitForTimeout(1000);
  const result = await page.evaluate(() => {
    const resources = performance.getEntriesByType('resource');
    return { lcpMs: window.roLab.lcp, scripts: resources.filter((e) => e.name.endsWith('.js')).map((e) => e.name),
      heroWebPBytes: resources.filter((e) => e.name.includes('/assets/hero/')).reduce((total, e) => total + e.encodedBodySize, 0) };
  });
  await page.close();
  return { lcpMs: result.lcpMs, initialJsGzipKiB: await payload(result.scripts, directory), heroWebPBytes: result.heroWebPBytes };
}

const native = await chromium.launch({ channel: 'chrome', headless: false });
try {
  if (mode !== 'performance') await capture(native);
  if (mode !== 'capture') {
    const software = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
    try {
      const measurements = { commit, labViewport: lab, portraitViewport: portrait,
        nativeDesktop: [await labSample(native, false), await labSample(native, false)],
        nativePortraitEmulation: await labSample(native, false, portrait, true),
        forcedSwiftShader: [await labSample(software, true), await labSample(software, true)],
        homepage: { candidate: await homepage(native, root, 'out'),
          ...(baseline ? { baseline: await homepage(native, baseline, process.env.BASELINE_EXPORT) } : {}) } };
      await writeFile(`${output}/performance.json`, JSON.stringify(measurements, null, 2));
      console.log(JSON.stringify(measurements, null, 2));
    } finally { await software.close(); }
  }
} finally { await native.close(); }
