import { test, expect } from '@playwright/test';

test('Настройки синхронизируются в соседней вкладке без потери данных', async ({
  page,
  context,
}) => {
  await page.goto('/index.html');
  await page.evaluate(() => localStorage.setItem('viewMode', 'grid'));
  const tab = await context.newPage();
  await tab.goto('/experiments.html');
  await page.locator('#language').click();
  await page.locator('#theme').click();
  await expect(tab.locator('html')).toHaveAttribute('lang', 'en');
  await expect(tab.locator('html')).toHaveAttribute('data-theme', 'dark');
  expect(await tab.evaluate(() => localStorage.viewMode)).toBe('grid');
  await expect(tab.locator('li')).toHaveCount(46);
});
