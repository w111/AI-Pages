import { test, expect } from '@playwright/test';

test('Группы экспериментов и архив восстанавливаются по ссылке', async ({ page }) => {
  await page.goto('/experiments.html');
  const rows = page.locator('#results li:visible');
  for (const [stage, size] of [
    ['lab', 8],
    ['demo', 34],
    ['archive', 4],
  ]) {
    await page.locator('#scope').selectOption(stage);
    await expect(rows).toHaveCount(size);
  }
  await page.reload();
  await expect(page.locator('#scope')).toHaveValue('archive');
  await expect(rows).toHaveCount(4);
  await page.locator('#reset').click();
  await expect(page.locator('[data-stage=archive]').first()).toBeHidden();
});

test('Палитра без сети, ручное копирование и отказ модели', async ({ page }) => {
  let requested = false;
  await page.route(/^https:/, route => {
    requested = true;
    return route.abort();
  });
  await page.addInitScript(() =>
    Object.defineProperty(window.navigator, 'clipboard', { value: null })
  );
  await page.goto('/frame.html');
  const colors = page.locator('#palette button');
  await expect(colors).toHaveCount(5);
  await page.locator('#copy').click();
  await expect(page.locator('#css')).toHaveValue(/--color-5:/);
  const png = await page.evaluate(() => {
    const canvas = document.createElement('canvas');
    const c = canvas.getContext('2d');
    c.fillStyle = 'red';
    c.fillRect(0, 0, 300, 150);
    return canvas.toDataURL().split(',')[1];
  });
  await page.locator('#file').setInputFiles({
    name: 'red.png',
    mimeType: 'image/png',
    buffer: Buffer.from(png, 'base64'),
  });
  // Декодирование файла асинхронно. Кнопка доступна после обновления палитры.
  await expect(page.locator('#copy')).toBeEnabled({ timeout: 8000 });
  await expect(colors).toHaveCount(1);
  await expect(colors).toContainText('#FF0000');
  expect(requested).toBe(false);
  await page.locator('#classify').click();
  await expect(page.locator('#prediction')).toContainText('Проверьте сеть');
  await expect(page.locator('#classify')).toBeEnabled();
  await page.locator('#example').click();
  await expect(colors).toHaveCount(5);
});

test('Панель эксперимента открывается с клавиатуры и возвращает в поиск', async ({
  page,
}) => {
  await page.route(/^https:/, route => route.abort());
  await page.goto('/experiments.html?q=Арканоид');
  await page.locator('li:visible a').click();
  const panel = page.locator('#pages-menu');
  await panel.locator('#open').focus();
  await page.keyboard.press('Enter');
  await panel.locator('#locale').click();
  await expect(panel.locator('a').nth(1)).toHaveText('Experiments');
  await page.keyboard.press('Escape');
  await expect(panel.locator('#open')).toHaveAttribute('aria-expanded', 'false');
  await panel.locator('#open').click();
  await panel.locator('a').nth(1).click();
  await expect(page.locator('#searchInput')).toHaveValue('Арканоид');
});

test('Старые настройки сохраняются до явного выбора на витрине', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.movieRecTheme = 'light';
    localStorage.movieRecLang = 'en';
  });
  await page.route(/^https:/, route => route.abort());
  await page.goto('/movie-recommender.html');
  await expect(page.locator('.logo-text')).toContainText('Show Recommender');
  await expect(page.locator('body')).toHaveAttribute('data-theme', 'light');
  await page.locator('#pages-menu #open').click();
  await page.locator('#pages-menu #mode').click();
  await expect(page.locator('body')).toHaveAttribute('data-theme', 'dark');
  expect(await page.evaluate(() => localStorage.theme)).toBe('dark');
});

test('Страница ошибки ведёт в поиск по всему сайту', async ({ page }) => {
  await page.goto('/404.html');
  await page.getByRole('link', { name: 'Найти проект' }).click();
  await expect(page.locator('#scope')).toHaveValue('all');
});
