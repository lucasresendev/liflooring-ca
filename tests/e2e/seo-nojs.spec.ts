import { expect, test } from '@playwright/test';

test.use({ javaScriptEnabled: false });

const SITE_ORIGIN = (process.env.PUBLIC_SITE_URL || 'https://example.ca').replace(/\/+$/, '');

const CORE_ROUTES = [
  { path: '/', expectedH1: 'Central Okanagan', expectFaq: true },
  { path: '/services/', expectedH1: 'Services', expectFaq: false },
  { path: '/services/vinyl-plank-flooring/', expectedH1: 'Luxury Vinyl Plank', expectFaq: true },
  {
    path: '/services/condo-strata-flooring/',
    expectedH1: 'Condo and Strata',
    expectFaq: true,
  },
  {
    path: '/services/vinyl-decking-replacement/',
    expectedH1: 'Waterproof Vinyl Decking',
    expectFaq: true,
  },
  { path: '/service-areas/west-kelowna/', expectedH1: 'West Kelowna', expectFaq: true },
  { path: '/service-areas/kelowna/', expectedH1: 'Kelowna', expectFaq: true },
  { path: '/service-areas/lake-country/', expectedH1: 'Lake Country', expectFaq: true },
  { path: '/service-areas/peachland/', expectedH1: 'Peachland', expectFaq: true },
  { path: '/samples/', expectedH1: 'Samples', expectFaq: false },
  { path: '/projects/', expectedH1: 'Completed Flooring Projects', expectFaq: false },
  {
    path: '/projects/mitered-staircase-lvp-finish/',
    expectedH1: 'Staircase',
    expectFaq: false,
    expectCreativeWork: true,
  },
  { path: '/about/', expectedH1: 'About', expectFaq: false },
  { path: '/contact/', expectedH1: 'Free In-Home Estimate', expectFaq: false },
  { path: '/privacy-policy/', expectedH1: 'Privacy Policy', expectFaq: false },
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
      `${SITE_ORIGIN}${route.path}`,
    );

    const rawJsonLd = await page.locator('script[type="application/ld+json"]').first().textContent();
    expect(rawJsonLd).toBeTruthy();

    const parsed = JSON.parse(rawJsonLd ?? '{}');
    const graph = Array.isArray(parsed['@graph']) ? parsed['@graph'] : [parsed];
    const business = graph.find(
      (node: Record<string, unknown>) => node['@type'] === 'HomeAndConstructionBusiness',
    );
    const website = graph.find((node: Record<string, unknown>) => node['@type'] === 'WebSite');

    expect(website).toBeTruthy();
    expect(website['@id']).toBe(`${SITE_ORIGIN}/#website`);

    expect(business).toBeTruthy();
    expect(business['@id']).toBe(`${SITE_ORIGIN}/#business`);
    expect(business.founder?.name).toBe('Lucas Diniz Inácio');
    expect(business.openingHoursSpecification).toBeTruthy();
    expect(business.aggregateRating).toBeUndefined();
    expect(business.review).toBeUndefined();
    expect(business.address?.streetAddress).toBeUndefined();

    if (route.expectFaq) {
      const faq = graph.find((node: Record<string, unknown>) => node['@type'] === 'FAQPage');
      expect(faq).toBeTruthy();
      expect(Array.isArray(faq.mainEntity) && faq.mainEntity.length > 0).toBe(true);
    }

    if ('expectCreativeWork' in route && route.expectCreativeWork) {
      const work = graph.find((node: Record<string, unknown>) => node['@type'] === 'CreativeWork');
      expect(work).toBeTruthy();
    }
  });
}

test('robots.txt and sitemap-index.xml return HTTP 200 with all core routes', async ({ request }) => {
  const robots = await request.get('/robots.txt');
  expect(robots.status()).toBe(200);
  const robotsText = await robots.text();
  expect(robotsText).toContain(`Sitemap: ${SITE_ORIGIN}/sitemap-index.xml`);
  expect(robotsText).toContain('OAI-SearchBot');

  const sitemap = await request.get('/sitemap-index.xml');
  expect(sitemap.status()).toBe(200);
  expect(await sitemap.text()).toContain('sitemap-0.xml');

  const sitemapUrls = await request.get('/sitemap-0.xml');
  expect(sitemapUrls.status()).toBe(200);
  const xml = await sitemapUrls.text();
  expect(xml).toContain(`${SITE_ORIGIN}/services/condo-strata-flooring/`);
  expect(xml).toContain(`${SITE_ORIGIN}/services/vinyl-decking-replacement/`);
  expect(xml).toContain(`${SITE_ORIGIN}/service-areas/west-kelowna/`);
  expect(xml).toContain(`${SITE_ORIGIN}/samples/`);
  expect(xml).toContain(`${SITE_ORIGIN}/projects/`);
  expect(xml).toContain(`${SITE_ORIGIN}/contact/`);
});
