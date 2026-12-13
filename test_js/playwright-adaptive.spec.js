import { test, expect } from '@playwright/test';

for (const width of [320, 360, 390, 768, 1024, 1440, 3840]) {
  test(`Адаптивная витрина и список при ширине ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    for (const file of ['index', 'experiments']) {
      await page.goto('/' + file + '.html');
      await page.locator('#language').click();
      const bounds = await page.locator('main').boundingBox();
      expect(bounds.width).toBeLessThanOrEqual(1136);
      expect(Math.abs(bounds.x * 2 + bounds.width - width)).toBeLessThan(2);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth)
      ).toBeLessThanOrEqual(width);
      if (file === 'index') {
        const copy = await page.locator('.copy').first().boundingBox();
        const preview = await page.locator('.sheet').boundingBox();
        expect(preview.y > copy.y + copy.height).toBe(width <= 740);
      }
    }
  });
}
