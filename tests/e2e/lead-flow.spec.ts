import { expect, test } from '@playwright/test';

test('Visitor can filter samples, select styles, and submit an estimate request end-to-end', async ({
  page,
}) => {
  await page.goto('/samples/', { waitUntil: 'networkidle' });

  // Wait for Preact island hydration on client:visible
  const waterproofFilter = page.getByRole('button', { name: '100% Waterproof Only' });
  await waterproofFilter.scrollIntoViewIfNeeded();
  await expect(page.locator('[data-hydrated="true"]').first()).toBeVisible();
  await waterproofFilter.click();
  await expect(waterproofFilter).toHaveAttribute('aria-pressed', 'true');

  // Add first visible waterproof sample and verify floating Sample Bag appears
  const addButtons = page.getByRole('button', { name: /^Add to Free Home Visit:/i });
  await addButtons.first().click();

  const floatingBag = page.locator('[data-floating-sample-bag]');
  await expect(floatingBag).toBeVisible();
  await expect(floatingBag.getByText(/1 of 5 Samples Selected/i)).toBeVisible();

  // Navigate to contact page carrying selected sample
  await floatingBag.getByRole('link', { name: 'Bring Samples to My Home' }).click();
  await expect(page).toHaveURL(/\/contact\/\?samples=/);

  // Confirm selected sample badge appears in hydrated form
  const formHeading = page.getByRole('heading', { name: 'Project and Contact Details' });
  await formHeading.scrollIntoViewIfNeeded();
  await expect(page.locator('form[data-hydrated="true"]')).toBeVisible();
  await expect(page.getByText('Samples to bring to your home (1):')).toBeVisible();

  // Fill and submit form via Astro Action (console dev provider)
  await page.getByLabel(/Your Name/i).fill('Jordan Taylor');
  await page.getByLabel(/Phone Number/i).fill('250-555-0199');
  await page.locator('label[for="estimate-city-west-kelowna"]').click();
  await expect(page.getByRole('radio', { name: 'West Kelowna' })).toBeChecked();
  await page.getByLabel(/Email Address/i).fill('jordan@example.ca');
  await page.getByLabel(/Project Details/i).fill('Main floor LVP and 5 1/4 inch baseboards in Shannon Lake.');

  await page.getByRole('button', { name: 'Send Free Estimate Request' }).click();

  await expect(page.getByRole('heading', { name: 'Estimate Request Received' })).toBeVisible();
  await expect(page.getByText(/Reference: LI-/)).toBeVisible();
});

test('Selected samples persist via sessionStorage across navigation without query params', async ({
  page,
}) => {
  await page.goto('/samples/', { waitUntil: 'networkidle' });
  const waterproofFilter = page.getByRole('button', { name: '100% Waterproof Only' });
  await waterproofFilter.scrollIntoViewIfNeeded();
  await expect(page.locator('[data-hydrated="true"]').first()).toBeVisible();

  await page.getByRole('button', { name: /^Add to Free Home Visit:/i }).first().click();
  await expect(page.locator('[data-floating-sample-bag]')).toBeVisible();

  // Navigate away and then to /contact/ directly without query params
  await page.goto('/about/', { waitUntil: 'networkidle' });
  await page.goto('/contact/', { waitUntil: 'networkidle' });

  const formHeading = page.getByRole('heading', { name: 'Project and Contact Details' });
  await formHeading.scrollIntoViewIfNeeded();
  await expect(page.locator('form[data-hydrated="true"]')).toBeVisible();
  await expect(page.getByText('Samples to bring to your home (1):')).toBeVisible();
});

test('Mobile modal navigation drawer opens, marks active page, and closes on Escape', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/services/', { waitUntil: 'networkidle' });

  const menuButton = page.getByRole('button', { name: 'Menu' });
  await menuButton.click();

  const drawer = page.locator('#mobile-nav');
  await expect(drawer).toBeVisible();
  await expect(drawer.locator('a[aria-current="page"]')).toHaveText('Services');

  await page.keyboard.press('Escape');
  await expect(drawer).toBeHidden();
});

test('Mobile header Call button fades out and becomes inert when MobileActionBar appears', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/', { waitUntil: 'networkidle' });

  const headerCall = page.locator('[data-header-mobile-call]');
  const bottomBar = page.locator('[data-mobile-action-bar]');

  // At top of Home (Hero CTA visible), bottom bar is hidden/inert and top Call is active
  await expect(bottomBar).toHaveAttribute('data-visible', 'false');
  await expect(headerCall).not.toHaveAttribute('inert', '');

  // Scroll well past the Hero CTA
  await page.evaluate(() => window.scrollTo(0, 1200));

  await expect(bottomBar).toHaveAttribute('data-visible', 'true');
  await expect(page.locator('html')).toHaveAttribute('data-mobile-bar-visible', 'true');
  await expect(headerCall).toHaveAttribute('inert', '');
});

test('Samples showroom renders 18 styles, lighting preview, grain lightbox, and side-by-side comparator', async ({
  page,
}) => {
  await page.goto('/samples/', { waitUntil: 'networkidle' });

  const allTab = page.getByRole('button', { name: 'All Styles (18)' });
  await allTab.scrollIntoViewIfNeeded();
  await expect(page.locator('[data-hydrated="true"]').first()).toBeVisible();
  await expect(allTab).toBeVisible();

  // Switch lighting preview to Warm Evening 2700K
  const warmBtn = page.getByRole('button', { name: 'Warm Evening 2700K' });
  await warmBtn.click();
  await expect(warmBtn).toHaveAttribute('aria-pressed', 'true');

  // Open Inspect Grain modal dialog and close on Escape
  await page.getByRole('button', { name: /^Inspect grain and specs for/i }).first().click();
  await expect(page.locator('#inspect-dialog-title')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('#inspect-dialog-title')).toBeHidden();

  // Select 2 styles and open Side-by-Side Comparator dialog
  const addButtons = page.getByRole('button', { name: /^Add to Free Home Visit:/i });
  await addButtons.nth(0).click();
  await addButtons.nth(1).click();

  const compareBtn = page.getByRole('button', { name: 'Compare Selected (2)' });
  await expect(compareBtn).toBeVisible();
  await compareBtn.click();
  await expect(page.locator('#compare-dialog-title')).toContainText('Compare Your 2 Selected Styles');
  await page.keyboard.press('Escape');
  await expect(page.locator('#compare-dialog-title')).toBeHidden();
});

test('Project detail page switches photos via single-click accessible controls (WCAG 2.2 SC 2.5.7)', async ({
  page,
}) => {
  await page.goto('/projects/mitered-staircase-lvp-finish/', { waitUntil: 'networkidle' });

  const secondaryBtn = page.getByRole('button', { name: 'Full Staircase Run' });
  await secondaryBtn.click();
  await expect(secondaryBtn).toHaveAttribute('aria-pressed', 'true');
});
