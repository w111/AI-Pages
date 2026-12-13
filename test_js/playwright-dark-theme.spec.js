import { test, expect } from '@playwright/test';

test('Системная тема и приоритет сохранённого выбора', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/index.html');
  const body = page.locator('body');
  const dark = await body.evaluate(el => getComputedStyle(el).backgroundColor);
  await page.locator('#theme').click();
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  expect(await body.evaluate(el => getComputedStyle(el).backgroundColor)).not.toBe(
    dark
  );
  await expect(page.locator('#theme')).toHaveAttribute('aria-pressed', 'false');
});
