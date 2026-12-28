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

  // Add first visible waterproof sample
  const addButtons = page.getByRole('button', { name: 'Add to Free Home Visit' });
  await addButtons.first().click();
  await expect(page.getByText('1 of 5 selected')).toBeVisible();

  // Navigate to contact page carrying selected sample
  await page.getByRole('link', { name: 'Bring Samples to My Home (Free)' }).click();
  await expect(page).toHaveURL(/\/contact\/\?samples=/);

  // Confirm selected sample badge appears in hydrated form
  const formHeading = page.getByRole('heading', { name: 'Request Your Free In-Home Estimate' });
  await formHeading.scrollIntoViewIfNeeded();
  await expect(page.locator('form[data-hydrated="true"]')).toBeVisible();
  await expect(page.getByText('Samples to bring to your home (1):')).toBeVisible();

  // Fill and submit form via Astro Action (console dev provider)
  await page.getByLabel(/Your Name/i).fill('Jordan Taylor');
  await page.getByLabel(/Phone Number/i).fill('250-555-0199');
  await page.getByLabel(/City/i).selectOption('West Kelowna');
  await page.getByLabel(/Email Address/i).fill('jordan@example.ca');
  await page.getByLabel(/Project Details/i).fill('Main floor LVP and 5 1/4 inch baseboards in Shannon Lake.');

  await page.getByRole('button', { name: 'Request Free In-Home Estimate' }).click();

  await expect(page.getByRole('heading', { name: 'Estimate Request Received' })).toBeVisible();
  await expect(page.getByText(/Reference: LI-/)).toBeVisible();
});

test('Project detail page switches photos via single-click accessible controls (WCAG 2.2 SC 2.5.7)', async ({
  page,
}) => {
  await page.goto('/projects/mitered-staircase-lvp-finish/', { waitUntil: 'networkidle' });

  const secondaryBtn = page.getByRole('button', { name: 'Full Staircase Run' });
  await secondaryBtn.click();
  await expect(secondaryBtn).toHaveAttribute('aria-pressed', 'true');
});
