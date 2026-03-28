const { test, expect } = require('@playwright/test');

test.describe('LinkedIn Campaigns Beat-em-up Smoke Tests', () => {

  test('game loads and canvas renders', async ({ page }) => {
    await page.goto('/');
    const canvas = page.locator('canvas');
    await expect(canvas).toBeVisible({ timeout: 15000 });
    const box = await canvas.boundingBox();
    expect(box.width).toBeGreaterThan(0);
    expect(box.height).toBeGreaterThan(0);
  });

  test('no console errors on load', async ({ page }) => {
    const errors = [];
    page.on('console', msg => {
      if (msg.type() === 'error') errors.push(msg.text());
    });
    await page.goto('/');
    await page.locator('canvas').waitFor({ timeout: 15000 });
    await page.waitForTimeout(2000);
    const criticalErrors = errors.filter(e => !e.includes('favicon'));
    expect(criticalErrors).toHaveLength(0);
  });

  test('game starts when pressing punch key', async ({ page }) => {
    await page.goto('/');
    await page.locator('canvas').waitFor({ timeout: 15000 });
    await page.waitForTimeout(3000);
    await page.keyboard.press('h');
    await page.waitForTimeout(5000);
    const canvas = page.locator('canvas');
    await expect(canvas).toBeVisible();
  });

  test('player can move without crashing', async ({ page }) => {
    await page.goto('/');
    await page.locator('canvas').waitFor({ timeout: 15000 });
    await page.waitForTimeout(3000);
    await page.keyboard.press('h');
    await page.waitForTimeout(5000);
    for (let i = 0; i < 5; i++) {
      await page.keyboard.press('ArrowRight');
      await page.waitForTimeout(200);
    }
    for (let i = 0; i < 3; i++) {
      await page.keyboard.press('ArrowDown');
      await page.waitForTimeout(200);
    }
    const canvas = page.locator('canvas');
    await expect(canvas).toBeVisible();
  });

  test('combo input does not crash the game', async ({ page }) => {
    await page.goto('/');
    await page.locator('canvas').waitFor({ timeout: 15000 });
    await page.waitForTimeout(3000);
    await page.keyboard.press('h');
    await page.waitForTimeout(5000);
    await page.keyboard.press('h');
    await page.waitForTimeout(300);
    await page.keyboard.press('h');
    await page.waitForTimeout(300);
    await page.keyboard.press('h');
    await page.waitForTimeout(1000);
    const canvas = page.locator('canvas');
    await expect(canvas).toBeVisible();
  });
});
