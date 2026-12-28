import { expect, test } from '@playwright/test';

test.use({ javaScriptEnabled: false });

const CORE_ROUTES = [
  { path: '/', expectedH1: 'West Kelowna' },
  { path: '/services/', expectedH1: 'Services' },
  { path: '/services/vinyl-plank-flooring/', expectedH1: 'Luxury Vinyl Plank' },
  { path: '/services/vinyl-decking-replacement/', expectedH1: 'Waterproof Vinyl Decking' },
  { path: '/service-areas/west-kelowna/', expectedH1: 'West Kelowna' },
  { path: '/service-areas/kelowna/', expectedH1: 'Kelowna' },
  { path: '/service-areas/lake-country/', expectedH1: 'Lake Country' },
  { path: '/service-areas/peachland/', expectedH1: 'Peachland' },
  { path: '/samples/', expectedH1: 'Samples' },
  { path: '/projects/', expectedH1: 'Completed Flooring Projects' },
  { path: '/projects/mitered-staircase-lvp-finish/', expectedH1: 'Staircase' },
  { path: '/about/', expectedH1: 'About' },
  { path: '/contact/', expectedH1: 'Free In-Home Estimate' },
  { path: '/privacy-policy/', expectedH1: 'Privacy Policy' },
];

for (const route of CORE_ROUTES) {
  test(`No-JS crawlability and clean JSON-LD on ${route.path}`, async ({ page }) => {
    const response = await page.goto(route.path, { waitUntil: 'domcontentloaded' });
    expect(response?.status()).toBe(200);

    const h1 = page.locator('h1');
    await expect(h1).toHaveCount(1);
    await expect(h1).toContainText(route.expectedH1);

    await expect(page.locator('body')).toContainText('+1 236-338-3694');
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      'href',
      `https://liflooring.ca${route.path}`,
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
}

test('robots.txt and sitemap-index.xml return HTTP 200 with all core routes', async ({ request }) => {
  const robots = await request.get('/robots.txt');
  expect(robots.status()).toBe(200);
  const robotsText = await robots.text();
  expect(robotsText).toContain('Sitemap: https://liflooring.ca/sitemap-index.xml');
  expect(robotsText).toContain('OAI-SearchBot');

  const sitemap = await request.get('/sitemap-index.xml');
  expect(sitemap.status()).toBe(200);
  expect(await sitemap.text()).toContain('sitemap-0.xml');

  const sitemapUrls = await request.get('/sitemap-0.xml');
  expect(sitemapUrls.status()).toBe(200);
  const xml = await sitemapUrls.text();
  expect(xml).toContain('https://liflooring.ca/services/vinyl-decking-replacement/');
  expect(xml).toContain('https://liflooring.ca/service-areas/west-kelowna/');
  expect(xml).toContain('https://liflooring.ca/samples/');
  expect(xml).toContain('https://liflooring.ca/projects/');
  expect(xml).toContain('https://liflooring.ca/contact/');
});
