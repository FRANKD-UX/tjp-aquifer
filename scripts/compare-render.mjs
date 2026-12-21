import { chromium } from 'playwright';

const [before, after] = process.argv.slice(2);
if (!before || !after) throw new Error('Pass the baseline and refinement preview URLs.');
const hardware = process.env.RENDER_HARDWARE === '1';
const portrait = process.env.RENDER_PORTRAIT === '1';
const viewport = portrait ? { width: 390, height: 844 } : { width: 1120, height: 720 };

const browser = await chromium.launch({
  ...(hardware ? { channel: 'chrome', headless: false } : {}),
  args: ['--hide-scrollbars', ...(hardware ? [] : ['--enable-webgl', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])],
  executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE,
});

try {
  const results = [];
  for (const url of [before, after, before, after]) {
    const page = await browser.newPage({ viewport, deviceScaleFactor: 1,
      ...(portrait ? { isMobile: true, hasTouch: true } : {}) });
    await page.addInitScript((native) => {
      if (!native) {
        const getContext = HTMLCanvasElement.prototype.getContext;
        HTMLCanvasElement.prototype.getContext = function (type, options) {
          return Reflect.apply(getContext, this, [type, options?.failIfMajorPerformanceCaveat
            ? { ...options, failIfMajorPerformanceCaveat: false } : options]);
        };
      }

      window.opening = { lcp: 0, ready: 0 };
      new PerformanceObserver((entries) => {
        for (const entry of entries.getEntries()) window.opening.lcp = Math.round(entry.startTime);
      }).observe({ type: 'largest-contentful-paint', buffered: true });
      new MutationObserver((changes, observer) => {
        if (!document.querySelector('.stage[data-renderer="webgl"]')) return;
        window.opening.ready = Math.round(performance.now());
        observer.disconnect();
      }).observe(document, { subtree: true, attributes: true, attributeFilter: ['data-renderer'] });

      window.draws = 0;
      const prototype = WebGL2RenderingContext.prototype;
      for (const method of ['drawArrays', 'drawElements', 'drawArraysInstanced', 'drawElementsInstanced']) {
        const original = prototype[method];
        prototype[method] = function (...args) {
          window.draws++;
          return Reflect.apply(original, this, args);
        };
      }
    }, hardware);
    await page.goto(url);
    await page.locator('.stage[data-renderer="webgl"] canvas').waitFor();
    await page.waitForTimeout(5000);
    const result = await page.evaluate(() => new Promise((resolve) => {
      const canvas = document.querySelector('.gpu-stage canvas');
      const gl = canvas.getContext('webgl2');
      const extension = gl.getExtension('WEBGL_debug_renderer_info');
      const gpu = gl.getParameter(extension ? extension.UNMASKED_RENDERER_WEBGL : gl.RENDERER);
      const sizes = new Set();
      const timings = [];
      const draws = [];
      let start, last, previousDraws;
      function measure(now) {
        sizes.add(`${canvas.width}×${canvas.height}`);
        if (last !== undefined) {
          timings.push(now - last);
          draws.push(window.draws - previousDraws);
        }
        start ??= now;
        last = now;
        previousDraws = window.draws;
        if (timings.length < 90 && now - start < 5000) { requestAnimationFrame(measure); return; }
        const percentile = (values, fraction) => values.sort((a, b) => a - b)[Math.floor((values.length - 1) * fraction)];
        const resources = performance.getEntriesByType('resource');
        const bytes = (suffix) => resources.filter((entry) => entry.name.endsWith(suffix))
          .reduce((total, entry) => total + entry.encodedBodySize, 0);
        resolve({ ...window.opening, gpu, frames: timings.length, medianMs: percentile(timings, .5), p90Ms: percentile(timings, .9),
          medianDraws: percentile(draws, .5), canvas: [...sizes], jsBytes: bytes('.js'), webpBytes: bytes('.webp') });
      }
      requestAnimationFrame(measure);
    }));
    results.push({ build: url === before ? 'baseline' : 'refinement', ...result });
    await page.close();
  }
  console.log(JSON.stringify({ hardware, viewport, results }, null, 2));
} finally {
  await browser.close();
}
