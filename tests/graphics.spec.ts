import { expect, test } from '@playwright/test';

test.use({ launchOptions: { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE,
  args: ['--enable-webgl', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] } });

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
