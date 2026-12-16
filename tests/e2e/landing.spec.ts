import { test, expect } from '@playwright/test';

test('homepage renders the Studio product and blueprint grid', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveTitle(/Azemax Studio.*Code Editor/i);
    await expect(page.getByRole('heading', { level: 1 })).toContainText('A browser-based AI code editor.');
    await expect(page.locator('studio-blueprint')).toHaveAttribute('data-tone', 'hero');
    await expect(page.getByRole('heading', { name: 'Choose how the AI helps.' })).toBeVisible();
    await expect(page.locator('#hero-primary-cta')).toHaveAttribute('href', '/app');
});

test('workflow and Quickstart links reach their sections', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('link', { name: 'See the workflow' }).click();
    await expect(page).toHaveURL(/#overview$/);
    await page.locator('#overview').getByRole('link', { name: 'Quickstart' }).click();
    await expect(page).toHaveURL(/\/docs#quick-start$/);
    await expect(page.getByRole('heading', { name: 'Quick start', exact: true })).toBeVisible();
});

test('Open Studio reaches the signed-out workspace gate', async ({ page }) => {
    await page.goto('/');
    await page.locator('#hero-primary-cta').click();
    await expect(page).toHaveURL(/\/app$/);
    await expect(page.getByRole('heading', { name: 'Welcome back' })).toBeVisible();
});

test('the mobile menu exposes product pages and the grid respects reduced motion', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
    await expect(page.locator('.az-blueprint-light')).toHaveCSS('animation-name', 'none');
    await page.getByRole('button', { name: 'Product menu' }).click();
    await expect(page.getByRole('navigation', { name: 'Mobile product pages' }).getByRole('link', { name: 'Features' })).toBeVisible();
});
