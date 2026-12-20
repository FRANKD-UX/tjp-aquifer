import { chromium } from 'playwright';

const [before, after] = process.argv.slice(2);
if (!before || !after) throw new Error('Pass the baseline and refinement preview URLs.');

const browser = await chromium.launch({
  args: ['--enable-webgl', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
  executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE,
});

try {
  const results = [];
  for (const url of [before, after, before, after]) {
    const page = await browser.newPage({ viewport: { width: 1120, height: 720 }, deviceScaleFactor: .35 });
    await page.addInitScript(() => {
      const getContext = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (type, options) {
        return Reflect.apply(getContext, this, [type, options?.failIfMajorPerformanceCaveat
          ? { ...options, failIfMajorPerformanceCaveat: false } : options]);
      };

      window.draws = 0;
      const prototype = WebGL2RenderingContext.prototype;
      for (const method of ['drawArrays', 'drawElements', 'drawArraysInstanced', 'drawElementsInstanced']) {
        const original = prototype[method];
        prototype[method] = function (...args) {
          window.draws++;
          return Reflect.apply(original, this, args);
        };
      }
    });
    await page.goto(url);
    await page.locator('.stage[data-renderer="webgl"] canvas').waitFor();
    await page.waitForTimeout(5000);
    const result = await page.evaluate(() => new Promise((resolve) => {
      const canvas = document.querySelector('.gpu-stage canvas');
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
        resolve({ frames: timings.length, medianMs: percentile(timings, .5), p90Ms: percentile(timings, .9),
          medianDraws: percentile(draws, .5), canvas: [...sizes] });
      }
      requestAnimationFrame(measure);
    }));
    results.push({ build: url === before ? 'baseline' : 'refinement', ...result });
    await page.close();
  }
  console.log(JSON.stringify(results, null, 2));
} finally {
  await browser.close();
}
