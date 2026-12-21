import { mkdir, rename } from 'node:fs/promises';
import { chromium } from 'playwright';

const root = new URL(process.argv[2] ?? 'http://127.0.0.1:4173/tjp-aquifer/');
const dir = 'review/m7';
const desktop = { width: 1440, height: 960 };
const show = (page, selector) => page.locator(selector).evaluate((node) => node.scrollIntoView({ block: 'start' }));
await mkdir(dir, { recursive: true });

async function shot(page, name) {
  await page.evaluate(() => document.fonts.ready);
  const art = page.locator('.editorial-hero-image');
  if (await art.count()) await art.evaluate((image) => image.decode());
  await page.screenshot({ path: `${dir}/${name}.jpg`, quality: 94 });
}

const browser = await chromium.launch({ channel: 'chrome', headless: false });
try {
  const context = await browser.newContext({ viewport: desktop, recordVideo: { dir: `${dir}/raw`, size: desktop } });
  const page = await context.newPage();
  const video = page.video();
  await page.goto(root.href);
  await page.getByRole('navigation', { name: 'Main navigation' }).getByRole('link', { name: 'About', exact: true }).click();
  await page.getByRole('link', { name: 'Meet the people behind the water' }).click();
  await shot(page, 'desktop-about');
  await page.waitForTimeout(1900);
  await page.getByRole('link', { name: 'Read the founder story' }).click();
  await shot(page, 'founder-story');
  await page.waitForTimeout(2200);
  await show(page, '.founder-story:nth-of-type(3)');
  await page.waitForTimeout(1800);
  await page.getByRole('navigation', { name: 'Continue the experience' }).getByRole('link', { name: 'Learning', exact: true }).click();
  await shot(page, 'desktop-learning');
  await page.waitForTimeout(1800);
  await show(page, '.learning-controls');
  await page.getByLabel('Category', { exact: true }).selectOption('Water Treatment');
  await page.getByRole('searchbox').pressSequentially('permeate', { delay: 130 });
  await shot(page, 'learning-search');
  await page.waitForTimeout(1700);
  await page.getByRole('link', { name: 'Reverse osmosis makes two streams' }).click();
  await shot(page, 'desktop-article');
  await page.waitForTimeout(1900);
  await show(page, '.article-reading');
  await shot(page, 'article-sources');
  await page.waitForTimeout(2500);
  await page.getByRole('link', { name: 'Follow the two streams in the explorer' }).click();
  await page.locator('#explorer').waitFor();
  await page.waitForTimeout(1900);
  await page.goto(new URL('contact/', root).href);
  await show(page, '#contact-topics-title');
  await shot(page, 'desktop-contact');
  await page.waitForTimeout(2200);
  await context.close();
  await rename(await video.path(), `${dir}/founder-learning.webm`);

  for (const [name, viewport] of [['tablet', { width: 820, height: 1100 }], ['mobile', { width: 390, height: 844 }]]) {
    const portrait = name === 'mobile';
    const page = await browser.newPage({ viewport, isMobile: portrait, hasTouch: portrait });
    for (const [label, path] of [['about', 'about/'], ['learning', 'learning/'], ['article', 'learning/water-business-break-even/']]) {
      await page.goto(new URL(path, root).href);
      await shot(page, `${name}-${label}`);
    }
    await page.close();
  }
} finally { await browser.close(); }
