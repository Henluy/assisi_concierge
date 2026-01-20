import { test, expect } from '@playwright/test';

test.describe('Authentication Flow', () => {
    test('Login page should load correctly', async ({ page }) => {
        await page.goto('/dashboard/login');

        // Check essential elements
        await expect(page.locator('h1')).toBeVisible();
        await expect(page.getByRole('button', { name: /connexion|login|accedi/i })).toBeVisible();
        await expect(page.getByPlaceholder(/email/i)).toBeVisible();
    });

    test('Should show password field when password mode is selected', async ({ page }) => {
        await page.goto('/dashboard/login');

        // Click on password mode
        await page.getByRole('button', { name: /mot de passe|password/i }).click();

        // Password field should appear
        await expect(page.getByPlaceholder(/••••/)).toBeVisible();
    });

    test('Google login button should be visible', async ({ page }) => {
        await page.goto('/dashboard/login');

        // Google button should be present
        await expect(page.getByRole('button', { name: /google/i })).toBeVisible();
    });

    test('Should redirect unauthenticated users from /dashboard to /dashboard/login', async ({ page }) => {
        await page.goto('/dashboard');

        // Should be redirected to login
        await expect(page).toHaveURL(/\/dashboard\/login/);
    });
});

test.describe('Public Pages', () => {
    test('Homepage should load and display main sections', async ({ page }) => {
        await page.goto('/');

        // Check main elements
        await expect(page.locator('h1')).toBeVisible();
        await expect(page.getByRole('link', { name: /map|carte|mappa/i })).toBeVisible();
    });

    test('Map page should load', async ({ page }) => {
        await page.goto('/map');

        // Map container should be present
        await expect(page.locator('[class*="leaflet"]')).toBeVisible({ timeout: 10000 });
    });

    test('Chat page should load and show AI concierge', async ({ page }) => {
        await page.goto('/chat');

        // Chat interface should be present
        await expect(page.getByPlaceholder(/question|domanda|demander/i)).toBeVisible();
    });

    test('Privacy page should load', async ({ page }) => {
        await page.goto('/privacy');
        await expect(page.locator('h1')).toBeVisible();
    });

    test('Terms page should load', async ({ page }) => {
        await page.goto('/terms');
        await expect(page.locator('h1')).toBeVisible();
    });
});

test.describe('Language Switcher', () => {
    test('Should display language flags on homepage', async ({ page }) => {
        await page.goto('/');

        // Language flags should be visible
        await expect(page.getByTitle(/fr|français/i)).toBeVisible();
        await expect(page.getByTitle(/en|english/i)).toBeVisible();
        await expect(page.getByTitle(/it|italiano/i)).toBeVisible();
    });
});
