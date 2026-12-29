import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const ROUTES_TO_AUDIT = [
  '/',
  '/services/',
  '/services/vinyl-plank-flooring/',
  '/services/condo-strata-flooring/',
  '/services/vinyl-decking-replacement/',
  '/service-areas/',
  '/service-areas/west-kelowna/',
  '/service-areas/kelowna/',
  '/service-areas/lake-country/',
  '/service-areas/peachland/',
  '/samples/',
  '/projects/',
  '/projects/mitered-staircase-lvp-finish/',
  '/about/',
  '/contact/',
  '/privacy-policy/',
];

for (const route of ROUTES_TO_AUDIT) {
  test(`WCAG 2.2 AA audit passes on ${route}`, async ({ page }) => {
    await page.goto(route, { waitUntil: 'networkidle' });

    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag22aa'])
      .analyze();

    expect(results.violations, JSON.stringify(results.violations, null, 2)).toEqual([]);
  });
}
