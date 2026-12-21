import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { readFile } from 'node:fs/promises';

test('homepage and Water link to the Studio, with keyboard selection of all four models', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('./');
  await page.getByRole('navigation', { name: 'Main navigation' }).getByRole('link', { name: 'Business Startup' }).click();
  await page.getByRole('link', { name: 'Open the Water Business Startup Studio' }).click();
  await expect(page).toHaveURL(/\/startup\/$/);
  await expect(page.getByRole('heading', { name: 'From a Drop to a Business.' })).toBeVisible();
  const models = ['Water refill station', 'Bottled water production', 'Water distribution', 'Custom-branded bottled water'];
  await page.getByRole('radio', { name: models[0] }).focus();
  for (const [i, model] of models.entries()) {
    if (i) await page.keyboard.press('ArrowRight');
    await expect(page.getByRole('radio', { name: model, exact: true })).toBeChecked();
    await expect(page.getByRole('heading', { name: model, exact: true })).toBeVisible();
    await expect(page.locator('.studio-model-reading dt')).toHaveCount(7);
  }
  await page.getByRole('link', { name: 'Prepare a water supply enquiry' }).click();
  await page.getByRole('link', { name: 'Water Business Startup Studio', exact: true }).click();
  await expect(page).toHaveURL(/\/startup\/$/);
});

test('reduced-motion floor plan works when WebGL is unavailable and follows the chosen model', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, options?: unknown) {
      return type === 'webgl2' ? null : Reflect.apply(original, this, [type, options]);
    } as typeof original;
  });
  await page.goto('./startup/#startup-facility');
  const facility = page.locator('#startup-facility');
  await page.getByRole('radio', { name: 'Bottled water production' }).check();
  await expect(facility.getByRole('button', { name: 'Dispatch' })).toBeVisible();
  await expect(facility.getByRole('button', { name: 'Incoming water' })).toBeVisible();
  await facility.getByRole('button', { name: 'Load 3D facility' }).click();
  await expect(facility).toHaveAttribute('data-renderer', 'fallback');
  await facility.getByRole('button', { name: 'Trace the process' }).click();
  await expect(facility.getByRole('button', { name: 'Hide process trace' })).toHaveAttribute('aria-pressed', 'true');
  await facility.getByRole('button', { name: 'Filling and sealing' }).press('Enter');
  await expect(facility.getByRole('heading', { name: 'Filling and sealing' })).toBeVisible();
  await page.getByRole('radio', { name: 'Water distribution' }).check();
  await expect(facility.getByRole('button', { name: 'Incoming water' })).toHaveCount(0);
  await expect(facility.getByRole('heading', { name: 'Receive sealed stock' })).toBeVisible();
  await expect(facility.getByRole('img', { name: /Conceptual floor plan/ })).toBeVisible();
  await expect(facility.locator('canvas')).toHaveCount(0);
});

test('calculator compares scenarios with zero, positive and negative contribution', async ({ page }) => {
  await page.goto('./startup/#startup-finance');
  const finance = page.locator('#startup-finance');
  const row = (name: string) => finance.getByRole('row', { name: new RegExp(name) }).getByRole('cell');
  await expect(row('Monthly revenue').nth(1)).toHaveText('Not entered');
  const assumptions = { Low: ['5', '5', '0'], Base: ['10', '4', '600'], High: ['4', '6', '850'] };
  for (const [scenario, [price, variable, volume]] of Object.entries(assumptions)) {
    await finance.getByRole('radio', { name: scenario, exact: true }).check();
    for (const [field, value] of Object.entries({ equipment: '10000', rent: '1200', price, variable, volume })) {
      await finance.locator(`#startup-input-${field}`).fill(value);
    }
  }
  await expect(row('Break-even units per month').nth(0)).toHaveText('Not achievable at this margin');
  await expect(row('Break-even units per month').nth(1)).toHaveText('200');
  await expect(row('Break-even units per month').nth(2)).toHaveText('Not achievable at this margin');
  await expect(row('Capital recovery').nth(0)).toHaveText('No positive monthly surplus');
  await expect(row('Capital recovery').nth(1)).toHaveText('4,17 months');
  await finance.locator('#startup-input-volume').fill('2.5');
  await expect(finance.locator('#startup-input-volume')).toHaveAttribute('aria-invalid', 'true');
  await expect(row('Monthly revenue').nth(2)).toHaveText('Check inputs');
});

test('brief reflects readiness and finances, exports edits, and clears only after reset confirmation', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.addInitScript(() => { window.print = () => { document.documentElement.dataset.printRequested = 'true'; }; });
  const submissions: string[] = [];
  page.on('request', (request) => { if (!['GET', 'HEAD'].includes(request.method())) submissions.push(request.url()); });
  await page.goto('./startup/');
  await page.getByRole('radio', { name: 'Bottled water production' }).check();
  await page.getByLabel('Sale unit (optional)').fill('One case');
  await page.locator('#startup-input-rent').fill('3500');
  await page.getByRole('checkbox', { name: 'Choose a business model' }).check();
  await page.getByText('1 of 10 planning tasks addressed').waitFor();
  await page.getByRole('button', { name: 'Generate startup brief' }).click();
  const draft = page.getByLabel('Editable startup brief');
  const original = await draft.inputValue();
  expect(original).toContain('BUSINESS MODEL: Bottled water production');
  expect(original).toContain('Sale unit: One case');
  expect(original).toContain('Monthly operating costs:');
  expect(original).not.toContain('- Choose a business model:');
  expect(original).toContain('- Plan water quality testing:');
  const edited = `${original}\n- Ask for documented stock handling procedures.`;
  await draft.fill(edited);
  await page.getByRole('button', { name: 'Copy brief' }).click();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(edited);
  await page.getByRole('button', { name: 'Print brief' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-print-requested', 'true');
  await page.emulateMedia({ media: 'print' });
  await expect(page.locator('.studio-print')).toBeVisible();
  await expect(page.locator('.studio-print')).toContainText('Ask for documented stock handling procedures.');
  await expect(page.locator('#startup-finance')).toBeHidden();
  await page.emulateMedia({ media: 'screen' });
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download brief' }).click();
  expect(await readFile((await (await download).path())!, 'utf8')).toBe(edited);
  await page.getByRole('button', { name: 'Reset studio' }).click();
  await page.getByRole('button', { name: 'Keep working' }).click();
  await expect(draft).toHaveValue(edited);
  await page.getByRole('button', { name: 'Reset studio' }).click();
  await page.getByRole('button', { name: 'Clear studio data' }).click();
  await expect(draft).toHaveCount(0);
  await expect(page.getByRole('radio', { name: 'Water refill station' })).toBeChecked();
  await expect(page.locator('#startup-input-rent')).toHaveValue('');
  await expect(page.getByRole('checkbox', { name: 'Choose a business model' })).not.toBeChecked();
  expect(submissions).toEqual([]);
});

for (const width of [320, 390, 820, 1440]) {
  test(`Startup Studio fits ${width}px and supports the brief layout`, async ({ page }) => {
    await page.setViewportSize({ width, height: 940 });
    await page.goto('./startup/');
    await page.getByRole('button', { name: 'Generate startup brief' }).click();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    if (width !== 390 && width !== 1440) return;
    const result = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
    expect(result.violations).toEqual([]);
  });
}
