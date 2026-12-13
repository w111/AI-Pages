import { test, expect } from '@playwright/test';

test('Фильтры работ сохраняются в ссылке и не дублируют приложения', async ({
  page,
}) => {
  await page.goto('/index.html');
  for (const [group, count] of Object.entries({
    ai: 6,
    play: 5,
    tools: 4,
    data: 5,
    all: 20,
  })) {
    await page.locator('[data-filter="' + group + '"]').click();
    await expect(page.locator('.work:visible')).toHaveCount(count);
    await expect(page.locator('#totalWorks')).toHaveText(String(count));
  }
  await page.goto('/index.html?lang=en&group=ai');
  await expect(page.locator('.work:visible')).toHaveCount(6);
  await expect(page.locator('[href="webgpu_code_agent.html?lang=en"]')).toBeVisible();
  await page.locator('#language').click();
  await expect(page.locator('.work:visible')).toHaveCount(6);
});

test('Сравнение фиксирует запрос до сброса и не меняет историю', async ({ page }) => {
  await page.route(/^https:/, route => route.abort());
  await page.goto('/webllm-chat.html?lang=en');
  await page.locator('#bench summary').click();
  await page.evaluate(() => {
    const app = window.webLLMChat;
    app.currentModel = 'cpu';
    app.cpuChat = async () => [{ generated_text: 'Paris' }];
    app.enableChat();
  });
  await page.locator('#measure').click();
  await expect(page.locator('#benchResults')).toContainText('Paris');
  await expect(page.locator('#benchPrompt')).toHaveJSProperty('readOnly', true);
  await page.evaluate(() => {
    const app = window.webLLMChat;
    app.currentModel = 'qwen-3-4b';
    app.engine = {
      chat: {
        completions: {
          create: async () => ({
            choices: [{ message: { content: 'Second answer' } }],
          }),
        },
      },
    };
  });
  await page.locator('#measure').click();
  await expect(page.locator('#benchResults article')).toHaveCount(2);
  expect(await page.evaluate(() => window.webLLMChat.conversationHistory.length)).toBe(
    0
  );
  await page.locator('#clearBench').click();
  await expect(page.locator('#benchPrompt')).toBeEditable();
});
