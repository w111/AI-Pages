import { test, expect } from '@playwright/test';

test('Язык меняет тексты каталога и сохраняется после перезагрузки', async ({
  page,
}) => {
  await page.goto('/index.html');
  await page.locator('#langEn').click();
  await expect(page.locator('#langEn')).toHaveClass(/active/);
  await expect(page.locator('.hero-tagline')).toHaveText(
    'Self-contained HTML applications in a single file'
  );
  await expect(page.locator('.category-title').first()).toHaveText('Development Tools');
  await expect(page.locator('#searchInput')).toHaveAttribute(
    'placeholder',
    'Search by name or technology...'
  );
  await expect(page.locator('.footer-github')).toContainText('Source code on GitHub');
  const snakeCard = page.locator('.tool-card', {
    has: page.locator('a[href="snake.html"]'),
  });
  await expect(snakeCard.locator('h3')).toHaveText('Snake');
  await expect(snakeCard.locator('.tool-description')).toContainText(
    'classic Snake game'
  );
  await page.reload();
  await expect(page.locator('#langEn')).toHaveClass(/active/);
  await expect(page.locator('.hero-tagline')).toContainText('Self-contained HTML');
  await page.locator('#langRu').click();
  await expect(page.locator('.hero-tagline')).toHaveText(
    'Самодостаточные HTML-приложения в одном файле'
  );
  await expect(page.locator('.category-title').first()).toHaveText(
    'Инструменты для разработки'
  );
  await expect(
    page
      .locator('.tool-card', { has: page.locator('a[href="snake.html"]') })
      .locator('h3')
  ).toHaveText('Змейка');
});
