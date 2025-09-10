import { test, expect } from '@playwright/test';

test('has title', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle(/WorldWeaver/);
});

test('healthcheck works', async ({ page }) => {
  await page.goto('/api/health');
  const response = await page.textContent('pre');
  expect(response).toContain('ok');
});