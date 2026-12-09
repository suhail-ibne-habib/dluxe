import { test, expect } from '@playwright/test';

async function expectPageOk(page, path) {
  const response = await page.goto(path, { waitUntil: 'domcontentloaded' });
  expect(response, `No response for ${path}`).toBeTruthy();
  expect(response.status(), `${path} returned ${response.status()}`).toBeLessThan(400);
  await expect(page.locator('body')).toBeVisible();
}

test.describe('Public site smoke checks', () => {
  test('home page loads with brand and hero', async ({ page }) => {
    await expectPageOk(page, '/');
    await expect(page.getByAltText("D'LUXE Logo").first()).toBeVisible();
    await expect(page.getByRole('heading', { name: /Elevate Your/i })).toBeVisible();
    await expect(page.getByText(/World Class Travel/i)).toBeVisible();
  });

  test('services page loads', async ({ page }) => {
    await expectPageOk(page, '/services');
    await expect(page.getByRole('heading', { name: /Our Elite/i })).toBeVisible();
  });

  test('contact page loads with form', async ({ page }) => {
    await expectPageOk(page, '/contact');
    await expect(page.getByRole('heading', { name: /Contact/i })).toBeVisible();
    await expect(page.getByRole('heading', { name: /Send an Inquiry/i })).toBeVisible();
    await expect(page.getByPlaceholder('Johnathan Smith')).toBeVisible();
  });

  test('booking page loads service selection', async ({ page }) => {
    await expectPageOk(page, '/booking');
    await expect(page.getByAltText("D'LUXE Logo").first()).toBeVisible();
    await expect(page.getByText(/Select service/i).first()).toBeVisible();
  });

  test('charter page loads', async ({ page }) => {
    await expectPageOk(page, '/charter');
    await expect(
      page.getByRole('heading', { name: /Private Jet & Aircraft/i })
    ).toBeVisible();
  });

  test('locations page loads', async ({ page }) => {
    await expectPageOk(page, '/locations');
    await expect(
      page.getByRole('heading', { name: /Airport VIP Concierge/i })
    ).toBeVisible();
  });

  test('user login page loads', async ({ page }) => {
    await expectPageOk(page, '/login');
    await expect(page.getByRole('heading', { name: /Mission Control/i })).toBeVisible();
    await expect(page.getByPlaceholder('your@email.com')).toBeVisible();
  });

  test('admin login page loads', async ({ page }) => {
    await expectPageOk(page, '/admin/login');
    await expect(page.getByRole('heading', { name: /Admin Portal/i })).toBeVisible();
  });

  test('protected admin redirects unauthenticated users', async ({ page }) => {
    const response = await page.goto('/admin', { waitUntil: 'domcontentloaded' });
    expect(response).toBeTruthy();
    expect(response.status()).toBeLessThan(400);
    await expect(page).toHaveURL(/\/admin\/login/);
    await expect(page.getByRole('heading', { name: /Admin Portal/i })).toBeVisible();
  });

  test('navbar logo links home from services', async ({ page }) => {
    await expectPageOk(page, '/services');
    await page.getByRole('link', { name: /D'LUXE Logo/i }).first().click();
    await expect(page).toHaveURL('/');
    await expect(page.getByRole('heading', { name: /Elevate Your/i })).toBeVisible();
  });
});
