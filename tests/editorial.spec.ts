import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { articles, articleJourneys } from '../src/content/learning';

test('the homepage retains About and Learning anchors and opens the new experiences', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('./');
  const navigation = page.getByRole('navigation', { name: 'Main navigation' });
  await navigation.getByRole('link', { name: 'About', exact: true }).click();
  await expect(page).toHaveURL(/#about$/);
  await page.getByRole('link', { name: 'Meet the people behind the water' }).click();
  await expect(page.getByRole('heading', { name: 'The people behind the water.' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Phomello Maluleke.' })).toBeVisible();
  await expect(page.getByRole('link', { name: /Vutivi: Water entrepreneur/ })).toHaveAttribute('href', /^https:\/\/vutivibusiness\.co\.za\//);
  await expect(page.getByRole('link', { name: 'Business Startup Studio', exact: true })).toHaveAttribute('href', /\/startup\/$/);
  await page.getByRole('link', { name: 'TJP Aquifer home' }).click();
  await navigation.getByRole('link', { name: 'Learning', exact: true }).click();
  await expect(page).toHaveURL(/#learning$/);
  await page.getByRole('link', { name: 'Open the Learning Hub' }).click();
  await expect(page).toHaveURL(/\/learning\/$/);
});

test('search, category and empty state compose and lead to a bookmarkable article', async ({ page }) => {
  await page.goto('./learning/');
  const category = page.getByLabel('Category', { exact: true });
  const search = page.getByRole('searchbox', { name: 'Search titles and topics' });
  await expect(page.locator('.learning-list li')).toHaveCount(articles.length);
  await category.selectOption('Water Treatment');
  await expect(page.locator('.learning-list li')).toHaveCount(2);
  await search.fill('packaging');
  await expect(page.getByRole('status')).toContainText('No matching articles');
  await page.getByRole('button', { name: 'Clear filters' }).click();
  await expect(search).toBeFocused();
  await search.fill('PERMEATE concentrate');
  await expect(page.locator('.learning-list li')).toHaveCount(1);
  await page.getByRole('link', { name: 'Reverse osmosis makes two streams' }).click();
  await expect(page).toHaveURL(/\/learning\/reverse-osmosis-two-streams\/$/);
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Reverse osmosis makes two streams' })).toBeVisible();
  await page.getByRole('link', { name: 'Follow the two streams in the explorer' }).click();
  await expect(page).toHaveURL(/\/purification\/#explorer$/);
});

test('all articles have sources, related links and a valid contextual destination', async ({ page }) => {
  for (const article of articles) {
    await page.goto(`./learning/${article.slug}/`);
    await expect(page.getByRole('heading', { level: 1, name: article.title })).toBeVisible();
    const aside = page.getByRole('complementary', { name: 'Article sources and related reading' });
    await expect(aside.getByRole('link')).toHaveCount(article.sources.length + 2);
    const journey = articleJourneys[article.slug];
    const href = await page.getByRole('link', { name: journey.label }).getAttribute('href');
    expect(href?.endsWith(journey.path)).toBeTruthy();
  }
});

test('contact publishes the identified founder profile and hands off only to local briefs', async ({ page }) => {
  await page.goto('./contact/');
  await expect(page.getByRole('link', { name: 'Instagram · Founder profile' })).toHaveAttribute('href', 'https://www.instagram.com/pros.pe.r');
  await expect(page.locator('a[href^="mailto:"], a[href^="tel:"], a[href*="wa.me"]')).toHaveCount(0);
  await page.getByRole('link', { name: 'Prepare a water supply brief' }).click();
  await expect(page).toHaveURL(/\/water\/#supply-enquiry$/);
  await page.getByLabel('Enquiry category').selectOption('Corporate supply');
  await page.getByRole('button', { name: 'Prepare supply summary' }).click();
  await expect(page.getByLabel('Supply enquiry summary')).toHaveValue(/Corporate supply/);
  await expect(page.getByText('Draft ready. Nothing has been sent.')).toBeVisible();
});

for (const width of [390, 820, 1440]) {
  test(`editorial routes fit ${width}px and remain accessible`, async ({ page }) => {
    test.setTimeout(65_000);
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    for (const route of ['about/', 'learning/', 'learning/water-business-break-even/', 'contact/']) {
      await page.goto(`./${route}`);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
      if (width === 820) continue;
      const scan = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
      expect(scan.violations, route).toEqual([]);
    }
  });
}
