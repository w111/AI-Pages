import { test, expect } from '@playwright/test';

test('Все выбранные проекты доступны из общего поиска без вложенных ссылок', async ({
  page,
}) => {
  await page.goto('/experiments.html?scope=all');
  await expect(page.locator('[data-work]')).toHaveCount(20);
  await expect(page.locator('li a a')).toHaveCount(0);
  await page.locator('#searchInput').fill('Three.js');
  await expect(page.locator('li:visible')).toHaveCount(3);
  await page.locator('#searchInput').fill('MiniLM');
  await expect(page.locator('li:visible')).toHaveCount(2);
  await page.locator('li:visible a[href^="rag-browser-search.html"]').click();
  await expect(page.locator('#queryInput')).toBeVisible();
  await page.locator('nav a').click();
  await expect(page.locator('#searchInput')).toHaveValue('MiniLM');
});

test('Поиск в тексте без модели, восстановление и удаление индекса', async ({
  page,
}) => {
  await page.goto('/rag-browser-search.html');
  await expect(page.locator('#uploadZone')).toBeEnabled();
  await page.locator('#fileInput').setInputFiles({
    name: 'Заметки.txt',
    mimeType: 'text/plain',
    buffer: Buffer.from('Библиотека открыта по субботам.'),
  });
  await expect(page.locator('.file-item')).toBeVisible();
  await page.reload();
  await expect(page.locator('.file-item')).toBeVisible();
  await page.locator('#queryInput').fill('библиотека');
  await page.locator('#searchBtn').click();
  await expect(page.locator('.citation')).toContainText('по субботам');
  await page.locator('#theme').click();
  await expect(page.locator('.citation')).toContainText('по субботам');
  page.once('dialog', dialog => dialog.accept());
  await page.locator('#clearBtn').click();
  await expect(page.locator('.file-item')).toHaveCount(0);
  await page.reload();
  await expect(page.locator('#uploadZone')).toBeEnabled();
  await expect(page.locator('.file-item')).toHaveCount(0);
});

test('Удаление фона ждёт явного старта до загрузки модели', async ({ page }) => {
  await page.route('https://**', route => route.abort());
  let started = false;
  page.on('worker', () => {
    started = true;
  });
  await page.goto('/background-removal.html');
  await expect(page.locator('#startLoadBtn')).toContainText('176');
  await expect(page.locator('#cancelLoadBtn')).toBeHidden();
  expect(started).toBe(false);
});
