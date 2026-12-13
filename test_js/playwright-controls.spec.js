import { test, expect } from '@playwright/test';

test('Радио сохраняет тему и ищет страны на языке интерфейса без WebGL', async ({
  page,
}) => {
  await page.route(/^https:/, route => route.abort());
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/radio-globe.html');
  const theme = page.getByRole('button', { name: 'Тёмная тема' });
  await theme.click();
  await expect(theme).toHaveAttribute('aria-pressed', 'true');
  await page.locator('#search-input').fill('Германия');
  await expect(page.locator('.station-country').first()).toContainText('Германия');
  await page.locator('#search-input').fill('');
  await page.locator('#country-filter').selectOption('Germany');
  await page.locator('#lang-btn').click();
  await expect(page.locator('.station-country').first()).toContainText('Germany');
  await expect(page.locator('#country-filter')).toHaveValue('Germany');
  await page.locator('.station-item').first().focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#play-btn')).toBeFocused();
  await expect(page.locator('#list-btn')).toHaveAttribute('aria-expanded', 'false');
  await page.reload();
  await expect(page.getByRole('button', { name: 'Dark theme' })).toHaveAttribute(
    'aria-pressed',
    'true'
  );
});

test('Фон можно выбрать клавиатурой без загрузки модели', async ({ page }) => {
  await page.route(/^https:/, route => route.abort());
  await page.goto('/background-removal.html');
  // Изолируем управление цветом от вычислений в отдельном потоке.
  await page.locator('#editorLayout').evaluate(el => el.classList.remove('hidden'));
  const red = page.getByRole('button', { name: 'Красный' });
  await page.locator('#bgImageInput').setInputFiles('screenshots/portfolio.png');
  await expect(page.locator('.bg-image-upload')).toHaveAttribute(
    'aria-pressed',
    'true'
  );
  await red.focus();
  await page.keyboard.press('Enter');
  await expect(red).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.bg-transparent')).toHaveAttribute(
    'aria-pressed',
    'false'
  );
  await page.locator('#bgImageInput').setInputFiles('screenshots/portfolio.png');
  await expect(page.locator('.bg-image-upload')).toHaveAttribute(
    'aria-pressed',
    'true'
  );
  await expect(page.locator('#bgImageInput')).toHaveValue('');
  await red.click();
  await page.locator('#langToggle').click();
  await expect(page.getByRole('button', { name: 'Red', exact: true })).toHaveAttribute(
    'aria-pressed',
    'true'
  );
});

test('Регуляторы музыки имеют связанные подписи в обеих локалях', async ({ page }) => {
  await page.route(/^https:/, route => route.abort());
  await page.goto('/algorithmic_music.html');
  await expect(page.locator('.control-label[for]')).toHaveCount(13);
  await expect(page.getByRole('slider', { name: /Темп/ })).toBeVisible();
  await page.locator('#langToggle').click();
  await expect(page.getByRole('slider', { name: /Tempo/ })).toBeVisible();
});

test('Демо поиска открывает вторую страницу и не сохраняется в индексе', async ({
  page,
}) => {
  await page.route(/^https:/, route => route.abort());
  await page.goto('/rag-browser-search.html');
  await page.locator('#sample').click();
  await expect(page.locator('.citation mark')).toHaveText('библиотека');
  await page.locator('#lang').click();
  await page.getByRole('button', { name: 'Page 2' }).click();
  await expect(page.locator('#reader mark')).toHaveText('библиотека');
  await page.keyboard.press('Escape');
  await page.reload();
  await expect(page.locator('#sample')).toBeEnabled();
  await expect(page.locator('.file-item')).toHaveCount(0);
  await page.locator('#queryInput').fill('[');
  await page.locator('#searchBtn').click();
  await expect(page.locator('#results')).toContainText('Choose a document');
  await page.locator('#sample').click();
  await page.locator('#queryInput').fill('[');
  await page.locator('#searchBtn').click();
  await expect(page.locator('#results')).toContainText('No matches');
});

test('Выбранная на главной схема открывается в редакторе без отправки', async ({
  page,
}) => {
  await page.route(/^https:/, route => route.abort());
  await page.goto('/index.html');
  await page.locator('#cycle').click();
  await expect(page.locator('#replyText')).toHaveText('Book');
  const code = await page.locator('.sheet code').textContent();
  await page.locator('.launch').first().click();
  await expect(page.locator('#editorTextarea')).toHaveValue(code);
});
