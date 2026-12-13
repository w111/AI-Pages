import { test, expect } from '@playwright/test';

test('При ограниченном движении примеры статичны и доступны без наведения', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/index.html');
  await expect(page.locator('figure svg')).toBeVisible();
  expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
  await page.locator('summary').first().click();
  await expect(page.locator('details a').first()).toBeVisible();
});
