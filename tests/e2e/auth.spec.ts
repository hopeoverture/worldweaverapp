import { test, expect } from '@playwright/test';

test.describe('Authentication Flow', () => {
  test('should show sign in page', async ({ page }) => {
    await page.goto('/auth/signin');
    await expect(page).toHaveTitle(/WorldWeaver/);
    await expect(page.locator('h2')).toContainText('Sign In to WorldWeaver');
    await expect(page.locator('input[type="email"]')).toBeVisible();
    await expect(page.locator('input[type="password"]')).toBeVisible();
  });

  test('should show sign up page', async ({ page }) => {
    await page.goto('/auth/signup');
    await expect(page).toHaveTitle(/WorldWeaver/);
    await expect(page.locator('h2')).toContainText('Sign Up to WorldWeaver');
    await expect(page.locator('input[type="email"]')).toBeVisible();
    await expect(page.locator('input[type="password"]')).toBeVisible();
  });

  test('should redirect to sign in when accessing protected route', async ({ page }) => {
    await page.goto('/worlds');
    await expect(page).toHaveURL(/\/auth\/signin/);
  });

  test('should show home page with auth options', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('h1')).toContainText('WorldWeaver');
    await expect(page.locator('a[href="/auth/signin"]')).toBeVisible();
    await expect(page.locator('a[href="/auth/signup"]')).toBeVisible();
  });

  test('should have working navigation between auth pages', async ({ page }) => {
    await page.goto('/auth/signin');
    await page.click('a[href*="/auth/signup"]');
    await expect(page).toHaveURL(/\/auth\/signup/);
    
    await page.click('a[href*="/auth/signin"]');
    await expect(page).toHaveURL(/\/auth\/signin/);
  });
});