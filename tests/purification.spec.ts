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
    const result = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
    expect(result.violations).toEqual([]);
  });
}
