import { test, expect } from '@playwright/test';

test('Панель языка доступна последовательной навигацией Tab', async ({
  page,
  browserName,
}) => {
  const tab = browserName === 'webkit' ? 'Alt+Tab' : 'Tab';
  await page.goto('/index.html');
  await page.locator('#theme').focus();
  await page.keyboard.press(tab);
  await expect(page.locator('#language')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('h1')).toContainText('Web workshop');
});

for (const theme of ['dark', 'light']) {
  test(`Контраст основного текста WCAG AA: ${theme}`, async ({ page }) => {
    await page.addInitScript(value => localStorage.setItem('theme', value), theme);
    await page.goto('/index.html');
    const ratio = await page.locator('body').evaluate(el => {
      const luminance = color =>
        color
          .match(/[\d.]+/g)
          .slice(0, 3)
          .map(Number)
          .map(v => v / 255)
          .map(v => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
          .reduce((sum, value, i) => sum + value * [0.2126, 0.7152, 0.0722][i], 0);
      const style = getComputedStyle(el);
      const a = luminance(style.color);
      const b = luminance(style.backgroundColor);
      return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
    });
    expect(ratio).toBeGreaterThanOrEqual(4.5);
  });
}

test('Заголовки и основной landmark описывают непустой каталог', async ({ page }) => {
  await page.goto('/index.html');
  await expect(page.locator('h1')).toHaveAccessibleName('Мастерская веб-проектов');
  await expect(page.locator('main')).toHaveCount(1);
  await expect(page.locator('article h2')).toHaveCount(20);
  await expect(page.getByRole('img')).toHaveAccessibleName(/Reader/);
});

test('Поиск и открытие приложения работают с клавиатуры', async ({ page }) => {
  // Навигация не зависит от стороннего радио и шрифтов игры.
  await page.route(/^https?:\/\/(?!127\.0\.0\.1:)/, route => route.abort());
  await page.goto('/experiments.html');
  await page.locator('#searchInput').focus();
  await expect(page.locator('#searchInput')).toBeFocused();
  await page.keyboard.type('Арканоид');
  await expect(page.locator('li:visible')).toHaveCount(1);
  await page.locator('li:visible a').focus();
  await expect(page.locator('li:visible a')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/arcanoid_o3.html$/);
});
