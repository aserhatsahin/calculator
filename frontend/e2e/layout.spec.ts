import { expect, test } from '@playwright/test';
import { Calculator } from './calculator';

test('fits the screen without scrolling sideways', async ({ page }) => {
  await new Calculator(page).open();
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
  await expect(page.getByRole('button', { name: 'Equals' })).toBeInViewport();
});

test('switches between day and night', async ({ page }) => {
  await new Calculator(page).open();
  const app = page.locator('[data-theme]').first();

  await page.getByLabel('Night').check({ force: true });
  await expect(app).toHaveAttribute('data-theme', 'night');
  await page.getByLabel('Day').check({ force: true });
  await expect(app).toHaveAttribute('data-theme', 'day');

  await page.reload();
  await expect(app).toHaveAttribute('data-theme', 'day');
});

test('pauses the scenery, and starts still for reduced motion', async ({ page }) => {
  await new Calculator(page).open();
  const pause = page.getByRole('button', { name: 'Pause motion' });
  await expect(pause).toHaveAttribute('aria-pressed', 'false');
  await pause.click();
  await expect(pause).toHaveAttribute('aria-pressed', 'true');

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.evaluate(() => {
    localStorage.clear();
  });
  await page.reload();
  await expect(page.getByRole('button', { name: 'Pause motion' })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
});

test('announces results to screen readers', async ({ page }) => {
  const calculator = new Calculator(page);
  await calculator.open();
  await expect(calculator.value).toHaveAttribute('aria-live', 'polite');
  await calculator.press('6*7=');
  await expect(calculator.value).toHaveText('42');
});
