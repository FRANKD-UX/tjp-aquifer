import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const widths = [320, 375, 390, 768, 1024, 1440, 1920];

for (const width of widths) {
  test(`${width}px: exported hero, layout and anchor navigation`, async ({ page }) => {
    const errors: string[] = [];
    const failed: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
    page.on('response', (response) => { if (response.status() >= 400) failed.push(response.url()); });
    await page.setViewportSize({ width, height: width <= 390 ? 844 : 900 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('./');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(/More Than\s*Water\./);
    const bottle = page.locator('.hero-bottle');
    expect(await bottle.evaluate((image: HTMLImageElement) => image.decode().then(() => image.naturalWidth))).toBe(800);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    await page.getByRole('link', { name: 'Explore the Experience' }).click();
    await expect(page).toHaveURL(/#details$/);
    await expect(page.getByRole('heading', { name: 'Every drop. A possibility.' })).toBeInViewport();
    await page.getByRole('link', { name: 'Into the science' }).click();
    await expect(page).toHaveURL(/#purification$/);
    await page.getByRole('link', { name: 'Explore purification systems' }).click();
    await expect(page).toHaveURL(/#systems$/);
    await page.getByRole('link', { name: 'Discover Our Solutions' }).click();
    await expect(page).toHaveURL(/#solutions$/);
    if (width <= 900) {
      await page.getByRole('button', { name: 'Menu' }).click();
      await expect(page.getByRole('navigation', { name: 'Main navigation' })).toBeVisible();
      await page.keyboard.press('Escape');
      await expect(page.getByRole('button', { name: 'Menu' })).toBeFocused();
      await page.getByRole('button', { name: 'Menu' }).click();
    }
    await page.getByRole('navigation', { name: 'Main navigation' }).getByRole('link', { name: 'Business Startup' }).click();
    await expect(page).toHaveURL(/#startup$/);
    await expect(page.getByRole('heading', { name: 'Business startup' })).toBeInViewport();
    expect(errors).toEqual([]);
    expect(failed).toEqual([]);
  });
}

test('follows the scroll timeline and freezes it on pause in the photographic fallback', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', { value: () => null }));
  await page.goto('./');
  const stage = page.locator('.stage');
  await expect(stage).toHaveAttribute('data-renderer', 'fallback');
  await page.getByRole('link', { name: 'Explore the Experience' }).click();
  const cssVar = (name: string) => stage.evaluate((element, key) => getComputedStyle(element).getPropertyValue(key).trim(), name);
  await expect.poll(async () => Number(await cssVar('--zoom'))).toBeGreaterThan(1.8);
  await page.getByRole('button', { name: 'Pause motion' }).click();
  await expect(page.getByRole('button', { name: 'Resume motion' })).toBeVisible();
  await page.getByRole('link', { name: 'Beneath the surface' }).click();
  expect(await cssVar('--dive')).toBe('0');
  await page.getByRole('button', { name: 'Resume motion' }).click();
  await expect.poll(async () => Number(await cssVar('--dive'))).toBeGreaterThan(.95);
});

test('reduced motion skips 3D and retains the full story', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('./#depth');
  await expect(page.getByRole('button', { name: 'Motion reduced' })).toBeDisabled();
  await expect(page.locator('canvas')).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'Purity begins beneath the surface.' })).toBeInViewport();
});

test('missing hero asset leaves the opening usable', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const bottleUrl = /\/hero\/hero-bottle\.webp$/;
  await page.route(bottleUrl, (route) => route.fulfill({ status: 404, body: '' }));
  const [response] = await Promise.all([page.waitForResponse(bottleUrl), page.goto('./')]);
  expect(response.status()).toBe(404);
  await expect(page.locator('.hero-bottle')).toBeHidden();
  await page.getByRole('link', { name: 'Explore the Experience' }).click();
  await expect(page).toHaveURL(/#details$/);
});

for (const viewport of [{ width: 390, height: 844 }, { width: 1440, height: 900 }]) {
  test(`axe WCAG A/AA at ${viewport.width}px`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('./');
    if (viewport.width === 390) await page.getByRole('button', { name: 'Menu' }).click();
    const scan = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
    expect(scan.violations).toEqual([]);
  });
}
