import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('Water navigation, editorial chapter and related experiences use the export base path', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('./');
  await page.getByRole('navigation', { name: 'Main navigation' }).getByRole('link', { name: 'Water', exact: true }).click();
  await expect(page).toHaveURL(/\/water\/$/);
  await expect(page.getByRole('heading', { name: 'Water for every occasion.' })).toBeVisible();
  await page.getByRole('link', { name: 'Water treatment consultation' }).click();
  await expect(page).toHaveURL(/\/purification\/#consultation$/);
  await page.getByRole('link', { name: 'Planning bottled-water supply?' }).click();
  await expect(page).toHaveURL(/\/water\/#supply-enquiry$/);
  await page.getByRole('link', { name: 'Business Startup chapter' }).click();
  await expect(page.getByRole('heading', { name: 'Business startup', exact: true })).toBeInViewport();
  await page.getByRole('link', { name: 'Explore water products and supply' }).click();
  await expect(page).toHaveURL(/\/water\/$/);
});

test('photo details and zoom remain available without WebGL and with reduced motion', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, options?: unknown) {
      return type === 'webgl2' ? null : Reflect.apply(original, this, [type, options]);
    } as typeof original;
  });
  await page.goto('./water/#bottle-study');
  const study = page.locator('.bottle-study');
  await expect(study).toHaveAttribute('data-renderer', 'photo');
  await expect(study.locator('canvas')).toHaveCount(0);
  await page.getByRole('button', { name: 'Load 3D viewer' }).click();
  await expect(study).toHaveAttribute('data-renderer', 'fallback');
  await expect(study.locator('img')).toBeVisible();
  await page.getByRole('button', { name: 'Cap & shoulders' }).press('Enter');
  await expect(study.getByRole('heading', { name: 'Cap & shoulders' })).toBeVisible();
  await page.getByRole('button', { name: 'Zoom in' }).press('Enter');
  await expect(study).toHaveCSS('--photo-zoom', '2.55');
  await page.getByRole('button', { name: 'Reset view' }).click();
  await expect(study).toHaveAttribute('data-detail', 'silhouette');
  await expect(page.locator('.water-hero-glint')).toHaveCSS('animation-name', 'none');
});

test('supply brief supports unknown details, edits, clipboard and manual copy without submission', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  const traffic: string[] = [];
  page.on('request', (request) => { if (!['GET', 'HEAD'].includes(request.method())) traffic.push(request.url()); });
  await page.goto('./water/#supply-enquiry');
  const prepare = page.getByRole('button', { name: 'Prepare supply summary' });
  const form = page.locator('.supply-studio form');
  const draft = page.getByLabel('Supply enquiry summary');
  await prepare.click();
  await expect(draft).toHaveCount(0);
  await form.getByLabel('Enquiry category').selectOption('Personal consumption');
  await prepare.click();
  await expect(draft).toHaveValue(/Preferred size or packaging: Not specified\nEstimated quantity: Not specified/);
  await form.getByLabel('Enquiry category').selectOption('Hospitality');
  await form.getByLabel('Intended use').fill('Guest welcome bottles');
  await form.getByLabel('Preferred bottle size or packaging').fill('Please suggest a smaller bottle');
  await form.getByLabel('Estimated quantity').fill('About 200 bottles');
  await form.getByLabel('Supply frequency').selectOption('Recurring');
  await form.getByLabel('Delivery town or region').fill('Pretoria');
  await form.getByLabel('Requested date').fill('2027-03-01');
  await form.getByLabel('Additional requirements').fill('Please discuss label options.');
  await expect(page.getByText(/Form details changed/)).toBeVisible();
  await expect(draft).toHaveValue(/Personal consumption/);
  await page.getByRole('button', { name: 'Rebuild summary from details' }).click();
  await expect(draft).toHaveValue(/Hospitality[\s\S]*About 200 bottles[\s\S]*Recurring[\s\S]*Pretoria[\s\S]*2027-03-01/);
  const edited = `${await draft.inputValue()}\nFirst delivery date is flexible.`;
  await draft.fill(edited);
  const copy = page.getByRole('button', { name: 'Copy summary' });
  await copy.click();
  await expect(page.getByRole('status').filter({ hasText: 'Copied to clipboard. Nothing has been sent.' })).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(edited);
  await page.evaluate(() => Object.defineProperty(navigator.clipboard, 'writeText', {
    value: () => Promise.reject(new DOMException('Clipboard not available', 'NotAllowedError')),
  }));
  await copy.click();
  await expect(draft).toBeFocused();
  expect(await draft.evaluate((node: HTMLTextAreaElement) => node.selectionEnd - node.selectionStart)).toBe(edited.length);
  await expect(page.locator('a[href^="mailto:"], a[href*="wa.me"]')).toHaveCount(0);
  expect(traffic).toEqual([]);
});

for (const width of [320, 390, 820, 1440]) {
  test(`Water stays within its viewport at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('./water/');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    if (width !== 390 && width !== 1440) return;
    await page.getByLabel('Enquiry category').selectOption('Distribution');
    await page.getByRole('button', { name: 'Prepare supply summary' }).click();
    const result = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
    expect(result.violations).toEqual([]);
  });
}
