import { test, expect } from '@playwright/test';

test('CPU получает выделение и предлагает правку до сохранения', async ({ page }) => {
  await page.route(/^https:/, route => route.abort());
  await page.addInitScript(() => {
    window.Worker = class {
      postMessage(request) {
        if (request.type === 'load') this.onmessage({ data: { type: 'ready' } });
        if (request.type === 'generate') {
          window.lastPrompt = request.messages.at(-1).content;
          this.onmessage({ data: { type: 'done', text: '```js\nreturn 3;\n```' } });
        }
      }
    };
  });
  await page.goto('/webgpu_code_agent.html');
  await page.locator('#device').selectOption('cpu');
  await page.locator('#loadBtn').click();
  await page.locator('[data-path="app.js"]').click();
  const editor = page.locator('#editor');
  await editor.fill('function f(){return 2;}');
  await editor.evaluate(el => el.setSelectionRange(13, 22));
  await page.locator('#input').fill('Return three');
  await page.locator('#sendBtn').click();
  await expect(editor).toHaveValue('function f(){return 2;}');
  const prompt = await page.evaluate(() => window.lastPrompt);
  expect(prompt).toContain('return 2;');
  expect(prompt).not.toContain('function f');
  await editor.fill('function f(){return 4;}');
  await page.locator('.assistant button').click();
  await expect(editor).toHaveValue('function f(){return 4;}');
  await expect(page.locator('#messages')).toContainText('Исходный текст изменился');
  await editor.fill('function f(){return 2;}');
  await page.locator('.assistant button').click();
  await expect(editor).toHaveValue('function f(){return 3;}');
  await page.locator('#saveBtn').click();
  await page.reload();
  await page.locator('[data-path="app.js"]').click();
  await expect(editor).toHaveValue('function f(){return 3;}');
});

test('Терменвокс меняет высоту одной рукой, кулак любой руки глушит обе', async ({
  page,
}) => {
  await page.route(/^https:/, route => route.abort());
  await page.goto('/hand-gesture-theremin.html');
  const values = await page.evaluate(() => {
    window.drawConnectors = window.drawLandmarks = () => {};
    window.HAND_CONNECTIONS = [];
    const pose = (x, y, closed = false) => {
      const points = Array.from({ length: 21 }, () => ({ x, y: y - 0.1 }));
      points[0] = { x, y };
      for (const i of [4, 8, 12, 16, 20]) points[i] = { x, y: closed ? y : y - 0.2 };
      return points;
    };
    const run = (...hands) => {
      window.onResults({
        multiHandLandmarks: hands,
        multiHandedness: hands.map((_, i) => ({ label: i ? 'Right' : 'Left' })),
      });
      // Глобальные параметры синтезатора определены в обычном скрипте страницы.
      // eslint-disable-next-line no-undef
      return [targetFreq, targetVol];
    };
    return [
      run(pose(0.2, 0.4)),
      run(pose(0.8, 0.7)),
      run(pose(0.2, 0.4, true), pose(0.8, 0.7)),
      run(),
    ];
  });
  expect(values[0][0]).toBeGreaterThan(values[1][0]);
  expect(values[0][1]).toBeCloseTo(0.6);
  expect(values[1][1]).toBeCloseTo(0.3);
  expect(values[2][1]).toBe(0);
  expect(values[3][1]).toBe(0);
});

test('Отмена загрузки освобождает модель и возвращает выбор устройства', async ({
  page,
}) => {
  await page.route(/^https:/, route => route.abort());
  await page.addInitScript(() => {
    window.Worker = class {
      postMessage() {}
      terminate() {
        window.stopped = true;
      }
    };
  });
  await page.goto('/webgpu_code_agent.html');
  await page.locator('#loadBtn').click();
  await page.locator('#cancelLoad').click();
  await expect(page.locator('#device')).toBeEnabled();
  await expect(page.locator('#sendBtn')).toBeDisabled();
  expect(await page.evaluate(() => window.stopped)).toBe(true);
});

test('При скрытии вкладки терменвокс освобождает камеру', async ({ page }) => {
  await page.route(/^https:/, route => route.abort());
  await page.goto('/hand-gesture-theremin.html');
  const stopped = await page.evaluate(() => {
    const video = document.querySelector('video');
    let stopped = false;
    Object.defineProperty(video, 'srcObject', {
      writable: true,
      value: {
        getTracks: () => [
          {
            stop() {
              stopped = true;
            },
          },
        ],
      },
    });
    Object.defineProperty(document, 'hidden', { value: true });
    document.dispatchEvent(new window.Event('visibilitychange'));
    return stopped && !video.srcObject;
  });
  expect(stopped).toBe(true);
});
