import { URL } from 'node:url';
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

test('Прямая ссылка выбирает язык и сохраняет параметры при переключении', async ({
  page,
}) => {
  await page.goto('/?lang=en');
  await expect(page.locator('h1')).toHaveText(/Web workshop/);
  await expect(page.locator('.launch').first()).toHaveAttribute(
    'href',
    'diagram_editor.html?lang=en'
  );
  await page.locator('.actions a').click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.locator('#scope')).toHaveValue('all');
  await page.locator('#language').click();
  const url = new URL(page.url());
  expect(url.searchParams.get('lang')).toBe('ru');
  expect(url.searchParams.get('scope')).toBe('all');
  expect(url.hash).toBe('#searchInput');
  await page.goto('/?lang=en');
  await page.goto('/?lang=ru');
  await expect(page.locator('html')).toHaveAttribute('lang', 'ru');
});

test('Язык прямой ссылки работает в меню эксперимента', async ({ page }) => {
  await page.goto('/snake.html?lang=en');
  await page.locator('#pages-menu #open').click();
  await expect(page.locator('#pages-menu a').first()).toHaveText('Selected work');
  await page.locator('#pages-menu #locale').click();
  await expect(page.locator('#pages-menu a').first()).toHaveText('Избранное');
  await expect(page).toHaveURL(/lang=ru/);
});

test('Python IDE находится по старому названию в обоих языках', async ({ page }) => {
  for (const [lang, query] of [
    ['ru', 'Редактор Python'],
    ['en', 'Python editor'],
  ]) {
    await page.goto(
      `/experiments.html?scope=all&lang=${lang}&q=${encodeURIComponent(query)}`
    );
    const result = page.locator('#results li:visible a[href^="python_editor.html"]');
    await expect(result.locator('strong > span:visible[lang]')).toHaveText(
      'Python IDE',
      {
        useInnerText: true,
      }
    );
    await expect(result).toContainText('NumPy', { useInnerText: true });
  }
});
