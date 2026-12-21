import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { componentIds, components, stages } from '../src/content/purification';

test('Science links to the static explorer and all component facts are keyboard accessible', async ({ page }) => {
  await page.goto('./');
  await page.getByRole('link', { name: 'Open the interactive purification explorer' }).click();
  await expect(page).toHaveURL(/\/purification\/$/);
  await expect(page.getByRole('heading', { name: 'The Science of Better Water.' })).toBeVisible();
  await expect(page.locator('.ro-viewport canvas')).toHaveCount(0);
  const picker = page.getByLabel('Select a component');
  const panel = page.getByRole('complementary', { name: 'Component information' });
  await picker.focus();
  await picker.press('Home');
  for (const [index, id] of componentIds.entries()) {
    if (index) await picker.press('ArrowDown');
    await expect(picker).toHaveValue(id);
    await expect(panel.getByRole('heading', { name: components[id].name })).toBeVisible();
    for (const fact of ['position', 'purpose', 'importance', 'limits'] as const) {
      await expect(panel.getByText(components[id][fact], { exact: true })).toBeVisible();
    }
  }
});

test('portrait fallback retains both outlet paths and reversible stages under reduced motion', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
      value(this: HTMLCanvasElement, type: string, attributes: unknown) {
        return type === 'webgl2' ? null : Reflect.apply(original, this, [type, attributes]);
      },
    });
  });
  await page.goto('./purification/#explorer');
  await page.getByRole('button', { name: 'Load 3D model' }).click();
  await expect(page.locator('.ro-explorer')).toHaveAttribute('data-renderer', 'fallback');
  await expect(page.getByText('Permeate from both vessels → product outlet')).toBeVisible();
  await expect(page.getByText('Concentrate from second vessel → separate outlet')).toBeVisible();
  await page.getByRole('button', { name: 'Follow the Water' }).click();
  const flow = page.locator('.ro-mode-panel');
  await expect(flow.getByRole('button', { name: 'Play' })).toHaveCount(0);
  for (const [index, stage] of stages.entries()) {
    if (index) await flow.getByRole('button', { name: 'Next' }).click();
    await expect(flow.getByRole('heading', { name: stage.name })).toBeVisible();
  }
  await expect(flow.getByRole('button', { name: 'Next' })).toBeDisabled();
  await flow.getByRole('button', { name: 'Previous' }).click();
  await expect(flow.getByRole('heading', { name: 'Membrane separation' })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  await expect(page.locator('canvas')).toHaveCount(0);
});

for (const width of [390, 1440]) {
  test(`purification WCAG A/AA at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 880 });
    await page.goto('./purification/');
    await page.getByRole('button', { name: 'Follow the Water' }).click();
    await page.locator('#equipment summary').first().click();
    await page.getByLabel('What are you interested in?').selectOption('Maintenance');
    await page.getByLabel('What do you need the water system to do?').fill('Check the current treatment system.');
    await page.getByRole('button', { name: 'Prepare enquiry summary' }).click();
    const result = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
    expect(result.violations).toEqual([]);
  });
}

test('consultation prepares a local draft, copies it and supports manual copy when denied', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  const writes: string[] = [];
  page.on('request', (request) => { if (request.method() !== 'GET') writes.push(request.url()); });
  await page.goto('./purification/#consultation');
  const prepare = page.getByRole('button', { name: 'Prepare enquiry summary' });
  await prepare.click();
  await expect(page.getByLabel('Enquiry summary')).toHaveCount(0);
  await page.getByLabel('What are you interested in?').selectOption('Starting a water business');
  await page.getByLabel('Town or region (optional)').fill('Pretoria');
  await page.getByLabel('Water source (optional)').selectOption('Municipal supply');
  const notes = page.getByLabel('What do you need the water system to do?');
  await notes.fill('  ');
  await prepare.click();
  await expect(page.getByLabel('Enquiry summary')).toHaveCount(0);
  await notes.fill('Explore treatment for a refill business.');
  await prepare.click();
  const field = page.getByLabel('Enquiry summary');
  await expect(field).toHaveValue(/Starting a water business\nLocation: Pretoria\nWater source: Municipal supply/);
  const summary = await field.inputValue();
  await page.getByRole('button', { name: 'Copy summary' }).click();
  await expect(page.getByText('Copied to clipboard. Nothing has been sent.')).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(summary);
  await page.evaluate(() => Object.defineProperty(navigator.clipboard, 'writeText', {
    value: () => Promise.reject(new DOMException('Clipboard not available', 'NotAllowedError')),
  }));
  await page.getByRole('button', { name: 'Copy summary' }).click();
  await expect(field).toBeFocused();
  expect(await field.evaluate((element: HTMLTextAreaElement) => element.selectionEnd - element.selectionStart)).toBe(summary.length);
  expect(writes).toEqual([]);
});
