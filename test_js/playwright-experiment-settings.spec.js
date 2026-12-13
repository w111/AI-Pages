import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.route(/^https:/, route => route.abort());
  await page.emulateMedia({ colorScheme: 'light' });
  await page.setViewportSize({ width: 320, height: 640 });
});

test('Настройки возвращают фокус и синхронизируют тему и язык с меню', async ({
  page,
}) => {
  await page.goto('/crypto-tracker.html');
  const button = page.locator('#settingsButton');
  await button.click();
  const dialog = page.locator('#settingsModal');
  await expect(dialog).toBeVisible();
  await dialog.locator('#themeSwitch').focus();
  await page.keyboard.press('Space');
  await dialog.locator('#langSwitch').click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(button).toBeFocused();
  await page.locator('#pages-menu #open').click();
  const mode = page.locator('#pages-menu #mode');
  await expect(mode).toHaveAttribute('aria-pressed', 'true');
  await mode.click();
  await page.locator('#pages-menu #locale').click();
  await page.keyboard.press('Escape');
  await button.click();
  await expect(dialog.locator('#themeSwitch')).not.toBeChecked();
  await expect(dialog.locator('#langSwitch')).not.toBeChecked();
});

test('Язык библиотеки сохраняется при перезагрузке и меняется обратно', async ({
  page,
}) => {
  await page.goto('/book_library.html');
  await page.locator('#langEn').click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await page.reload();
  await expect(page.locator('#langEn')).toHaveAttribute('aria-pressed', 'true');
  await page.locator('#langRu').click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'ru');
});

test('Настройки работают при запрете хранилища', async ({ page }) => {
  await page.addInitScript(() =>
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new Error('Недоступно');
      },
    })
  );
  await page.goto('/crypto-tracker.html');
  await page.locator('#settingsButton').click();
  await page.locator('#langSwitch').click();
  await expect(page.locator('#settingsTitle')).toHaveText('Settings');
});

test('После Escape пробел возвращается игре', async ({ page }) => {
  for (const file of ['snake', 'arcanoid_o3']) {
    await page.goto('/' + file + '.html');
    const trigger = page.locator('#pages-menu #open');
    await trigger.click();
    await page.keyboard.press('Escape');
    await page.keyboard.press('Space');
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');
  }
});
