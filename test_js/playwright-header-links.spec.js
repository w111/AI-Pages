import { test, expect } from '@playwright/test';

test('Навигация, исходники и запуск проектов', async ({ page }) => {
  await page.goto('/index.html#tools');
  await expect(page.locator('nav a').last()).toHaveAttribute(
    'href',
    'https://github.com/w111/AI-Pages'
  );
  await expect(page.locator('.launch').first()).toHaveAttribute(
    'href',
    'diagram_editor.html'
  );
  await expect(page.locator('.launch').nth(1)).toHaveAttribute(
    'href',
    'world-data-infographic.html'
  );
  await page.locator('.actions a').click();
  await expect(page.locator('#scope')).toHaveValue('all');
  await expect(page.locator('li:visible')).toHaveCount(53);
  await page.locator('.brand').click();
  await expect(page.locator('.work')).toHaveCount(20);
});
