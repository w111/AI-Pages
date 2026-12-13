import { test, expect } from '@playwright/test';

test('Область поиска, направление и строка восстанавливаются из адреса', async ({
  page,
}) => {
  await page.goto('/experiments.html');
  await page.locator('#scope').selectOption('all');
  await page.locator('#category').selectOption('web-apps');
  await page.locator('#searchInput').fill('Kroki');
  await page.reload();
  await expect(page.locator('li:visible a')).toHaveAttribute(
    'href',
    'diagram_editor.html'
  );
  await page.locator('#scope').selectOption('experiments');
  await expect(page.locator('#noResults')).toBeVisible();
});
