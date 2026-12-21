import { expect, test } from '@playwright/test';

test.use({ launchOptions: { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE,
  args: ['--enable-webgl', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] } });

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
