import { test, expect } from '@playwright/test';

// Исключаем зависимость сценариев от внешних шрифтов и сервисов.
test.beforeEach(async ({ page }) => {
  await page.route('https://cdnjs.cloudflare.com/**', route => route.abort());
});

test('Редактор отправляет текст только по команде и отбрасывает старый ответ', async ({
  page,
}) => {
  const requests = [];
  let release;
  const pending = new Promise(resolve => {
    release = resolve;
  });
  await page.route('https://kroki.io/**', async route => {
    requests.push(route.request().postData());
    await pending;
    await route.fulfill({
      contentType: 'image/svg+xml',
      body: '<svg xmlns="http://www.w3.org/2000/svg"><text>old</text></svg>',
    });
  });
  await page.clock.install();
  await page.goto('/diagram_editor.html');
  await expect(page.locator('.notice')).toContainText('kroki.io');
  await page.locator('#editorTextarea').fill('first');
  await page.clock.fastForward(1000);
  expect(requests).toEqual([]);
  await page.locator('#btnRender').click();
  await expect.poll(() => requests.length).toBe(1);
  await page.locator('#editorTextarea').fill('second');
  const response = page.waitForResponse('https://kroki.io/**');
  release();
  await response;
  await expect(page.locator('#previewContent .preview-placeholder')).toBeVisible();
  expect(requests).toEqual(['first']);
});

test('После отказа источника можно повторить запрос, пропуски отличаются от нуля', async ({
  page,
}) => {
  await page.route('https://api.worldbank.org/**', route => route.abort());
  await page.goto('/world-data-infographic.html');
  await expect(page.locator('#retry')).toBeVisible();
  await page.route('https://api.worldbank.org/**', route =>
    route.fulfill({
      json: [
        {},
        [
          { countryiso3code: 'JPN', date: '2023', value: null },
          { countryiso3code: 'DEU', date: '2023', value: 0 },
        ],
      ],
    })
  );
  await page.locator('#retry').click();
  await expect(page.locator('#statsGrid .stat-value').nth(1)).toHaveText('—');
  await expect(page.locator('#statsGrid .stat-value').nth(4)).toHaveText('0,0 млн');
  await expect(page.locator('.metric-btn.active')).toHaveAttribute(
    'data-metric',
    'population'
  );
  await expect(page.locator('#currentYear')).toHaveText('2023');
  await expect(page.locator('#playPauseBtn')).not.toHaveClass(/active/);
  await page.locator('#langToggle').click();
  await expect(page.locator('#statsGrid .stat-value').nth(4)).toHaveText('0.0 M');
});
