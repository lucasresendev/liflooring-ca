import { expect, test } from '@playwright/test';

test.use({ javaScriptEnabled: false });

test('Home renders full HTML, NAP, and compliant JSON-LD without JavaScript', async ({ page }) => {
  const response = await page.goto('/', { waitUntil: 'domcontentloaded' });
  expect(response?.status()).toBe(200);

  const h1 = page.locator('h1');
  await expect(h1).toHaveCount(1);
  await expect(h1).toContainText('West Kelowna');

  await expect(page.locator('body')).toContainText('+1 236-338-3694');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    'href',
    'https://liflooring.ca/',
  );

  const rawJsonLd = await page.locator('script[type="application/ld+json"]').first().textContent();
  expect(rawJsonLd).toBeTruthy();

  const parsed = JSON.parse(rawJsonLd ?? '{}');
  const graph = Array.isArray(parsed['@graph']) ? parsed['@graph'] : [parsed];
  const business = graph.find(
    (node: Record<string, unknown>) => node['@type'] === 'HomeAndConstructionBusiness',
  );

  expect(business).toBeTruthy();
  expect(business['@id']).toBe('https://liflooring.ca/#business');
  expect(business.aggregateRating).toBeUndefined();
  expect(business.review).toBeUndefined();
  expect(business.address?.streetAddress).toBeUndefined();
});

test('robots.txt and sitemap-index.xml return HTTP 200', async ({ request }) => {
  const robots = await request.get('/robots.txt');
  expect(robots.status()).toBe(200);
  const robotsText = await robots.text();
  expect(robotsText).toContain('Sitemap: https://liflooring.ca/sitemap-index.xml');
  expect(robotsText).toContain('OAI-SearchBot');

  const sitemap = await request.get('/sitemap-index.xml');
  expect(sitemap.status()).toBe(200);
  expect(await sitemap.text()).toContain('https://liflooring.ca/');
});
