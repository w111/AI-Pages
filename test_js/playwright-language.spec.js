import { test, expect } from '@playwright/test';

test('Язык меняет заголовок, описание, фильтры и сохраняется', async ({ page }) => {
  await page.goto('/experiments.html');
  await page.locator('#language').click();
  await page.reload();
  await expect(page).toHaveTitle(/Experiments/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.locator('#category option').first()).toHaveText('All');
  await expect(page.getByText('Explore an image generation interface')).toBeVisible();
  await page.locator('#language').click();
  await expect(page.locator('#category option').first()).toHaveText('Все');
});
