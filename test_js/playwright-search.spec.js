import { test, expect } from '@playwright/test';

test('Название, технология, категория и сброс', async ({ page }) => {
  await page.goto('/experiments.html');
  const input = page.locator('#searchInput');
  const rows = page.locator('li:visible');
  await input.fill('Арканоид');
  await expect(rows).toHaveCount(1);
  await input.fill('three.JS');
  await expect(rows).toHaveCount(2);
  await page.locator('#category').selectOption('games');
  await expect(page.locator('#noResults')).toBeVisible();
  await page.locator('#reset').click();
  await expect(rows).toHaveCount(40);
  await expect(input).toBeFocused();
});

test('При отказе главной поиск остаётся доступным', async ({ page }) => {
  await page.route('**/index.html', route => route.abort());
  await page.goto('/experiments.html?scope=all&q=Арканоид');
  await expect(page.locator('#warning')).toBeVisible();
  await expect(page.locator('li:visible a')).toHaveAttribute(
    'href',
    'arcanoid_o3.html'
  );
});
