import { expect, test } from '@playwright/test';
import { componentIds } from '../src/content/purification';

test.use({ launchOptions: { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE,
  args: ['--enable-webgl', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] } });

test('Water loads the bottle on request and restores the photograph after context loss', async ({ page }) => {
  test.setTimeout(60_000);
  await page.setViewportSize({ width: 390, height: 700 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, options?: WebGLContextAttributes) {
      return Reflect.apply(original, this, [type, options && { ...options, failIfMajorPerformanceCaveat: false }]);
    } as typeof original;
  });
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('./water/#bottle-study');
  const study = page.locator('.bottle-study');
  await expect(study.locator('canvas')).toHaveCount(0);
  await study.getByRole('button', { name: 'Load 3D viewer' }).click();
  await expect(study).toHaveAttribute('data-renderer', 'webgl', { timeout: 40_000 });
  await study.getByRole('button', { name: 'Rotate right' }).click();
  await study.getByRole('button', { name: 'Waterline' }).click();
  await expect(study).toHaveAttribute('data-detail', 'waterline');
  await study.locator('canvas').evaluate((canvas: HTMLCanvasElement) => {
    const context = canvas.getContext('webgl2');
    if (!context || context.getError() !== context.NO_ERROR) throw new Error('Expected a healthy WebGL context');
    context.getExtension('WEBGL_lose_context')?.loseContext();
  });
  await expect(study).toHaveAttribute('data-renderer', 'fallback');
  await expect(study.locator('img')).toBeVisible();
  await expect(study).toHaveAttribute('data-detail', 'waterline');
  expect(errors).toEqual([]);
});

test('keeps the photographic bottle until WebGL has drawn', async ({ page }) => {
  test.setTimeout(60_000);
  await page.setViewportSize({ width: 820, height: 640 });
  await page.addInitScript(() => {
    const context = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, options?: WebGLContextAttributes) {
      return Reflect.apply(context, this, [type, options && { ...options, failIfMajorPerformanceCaveat: false }]);
    } as typeof context;
    const draw = WebGL2RenderingContext.prototype.drawElements;
    WebGL2RenderingContext.prototype.drawElements = function (...args) {
      if (this.canvas instanceof HTMLCanvasElement && this.canvas.closest('.gpu-stage')) {
        document.documentElement.dataset.rendererAtFirstDraw ??= document.querySelector<HTMLElement>('.stage')?.dataset.renderer;
      }
      return draw.apply(this, args);
    };
  });
  let release!: () => void;
  const gate = new Promise<void>((resolve) => { release = resolve; });
  await page.route('**/_next/static/chunks/*.js', async (route) => { await gate; await route.continue(); });
  try {
    await page.goto('./', { waitUntil: 'commit' });
    const photo = page.locator('.hero-bottle');
    await expect(photo).toBeVisible();
    expect(await photo.evaluate((image: HTMLImageElement) => image.decode().then(() => image.naturalWidth))).toBe(800);
    await expect(photo).toHaveCSS('opacity', '1');
    await expect(page.locator('.stage canvas')).toHaveCount(0);
  } finally {
    release();
  }
  await expect(page.locator('.stage')).toHaveAttribute('data-renderer', 'webgl', { timeout: 35_000 });
  await expect(page.locator('html')).toHaveAttribute('data-renderer-at-first-draw', 'loading');
  await expect(page.locator('.gpu-stage')).toHaveCSS('opacity', '1');
  await expect(page.locator('.hero-bottle')).toHaveCSS('opacity', '0');
});

test('purification draws on demand, plays the split flow and reassembles', async ({ page }) => {
  // The software renderer can block the browser while compiling the skid's first frame.
  test.setTimeout(110_000);
  page.setDefaultTimeout(20_000);
  await page.setViewportSize({ width: 840, height: 680 });
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
      value(this: HTMLCanvasElement, type: string, opts?: WebGLContextAttributes) {
        return Reflect.apply(original, this, [type, opts && { ...opts, failIfMajorPerformanceCaveat: false }]);
      },
    });
    const draw = WebGL2RenderingContext.prototype.drawElementsInstanced;
    WebGL2RenderingContext.prototype.drawElementsInstanced = function (...args) {
      const root = (this.canvas as HTMLCanvasElement).closest('.ro-explorer');
      if (root) root.setAttribute('data-test-flow-draws', String(Number(root.getAttribute('data-test-flow-draws')) + 1));
      draw.apply(this, args);
    };
  });
  await page.goto('./purification/#explorer');
  const explorer = page.locator('.ro-explorer');
  await page.getByRole('button', { name: 'Load 3D model' }).click();
  await expect(explorer).toHaveAttribute('data-renderer', 'webgl', { timeout: 35_000 });
  const canvas = explorer.locator('canvas');
  await expect(canvas).toHaveCSS('touch-action', 'pan-y pinch-zoom');
  await page.getByRole('button', { name: 'Enable rotate & pan' }).click();
  await expect(canvas).toHaveCSS('touch-action', 'auto');
  await page.getByRole('button', { name: 'Zoom in' }).click();
  await page.getByRole('button', { name: 'Reset camera' }).click();
  await expect(canvas).toHaveCSS('touch-action', 'pan-y pinch-zoom');
  for (const id of componentIds) await explorer.getByLabel('Select a component').selectOption(id);

  await explorer.getByRole('button', { name: 'Follow the Water' }).click();
  for (let i = 0; i < 5; i++) await explorer.getByRole('button', { name: 'Next' }).click();
  await expect(explorer.getByRole('heading', { name: 'Two separate outlets' })).toBeVisible();
  await explorer.getByRole('button', { name: 'Previous' }).click();
  const draws = Number(await explorer.getAttribute('data-test-flow-draws'));
  await explorer.getByRole('button', { name: 'Play' }).click();
  await expect.poll(async () => Number(await explorer.getAttribute('data-test-flow-draws'))).toBeGreaterThan(draws + 10);
  await explorer.getByRole('button', { name: 'Pause' }).click();
  await expect(explorer).toHaveAttribute('data-playing', 'false');
  await explorer.getByRole('button', { name: 'Exploded View' }).click();
  await expect(explorer).toHaveAttribute('data-separated', 'true');
  await expect(explorer.locator('.ro-assembly-label').first()).toBeVisible();
  await explorer.getByRole('button', { name: 'Restore assembled system' }).click();
  await expect(explorer).toHaveAttribute('data-separated', 'false');
  await expect(explorer.locator('.ro-assembly-label')).toHaveCount(0);
  await canvas.evaluate((element: HTMLCanvasElement) => element.getContext('webgl2')?.getExtension('WEBGL_lose_context')?.loseContext());
  await expect(explorer).toHaveAttribute('data-renderer', 'fallback');
  await expect(canvas).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('software WebGL draws the shared stage and recovers from context loss', async ({ page }) => {
  test.setTimeout(60_000);
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
  await page.setViewportSize({ width: 720, height: 560 });
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    // Hardware is not assumed on CI. Let the capability probe accept SwiftShader for this test only.
    Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
      value(this: HTMLCanvasElement, type: string, options?: WebGLContextAttributes) {
        return Reflect.apply(original, this, [type, options?.failIfMajorPerformanceCaveat
          ? { ...options, failIfMajorPerformanceCaveat: false } : options]);
      },
    });
  });
  await page.goto('./');
  const stage = page.locator('.stage');
  await expect(stage).toHaveAttribute('data-renderer', 'webgl', { timeout: 30_000 });
  await expect(stage.locator('canvas')).toHaveCount(1);
  await stage.locator('canvas').evaluate((node) => {
    const canvas = node as HTMLCanvasElement;
    const gl = canvas.getContext('webgl2');
    if (!gl || gl.getError() !== gl.NO_ERROR) throw new Error('WebGL context failed to draw');
    const extension = gl.getExtension('WEBGL_lose_context');
    if (!extension) throw new Error('Missing context-loss simulation extension');
    extension.loseContext();
  });
  await expect(stage).toHaveAttribute('data-renderer', 'fallback', { timeout: 15_000 });
  await expect(stage.locator('canvas')).toHaveCount(0);
  await page.getByRole('link', { name: 'Explore the Experience' }).click();
  await expect(page).toHaveURL(/#details$/);
  expect(errors).toEqual([]);
});
