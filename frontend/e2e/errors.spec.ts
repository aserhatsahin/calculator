import { expect, test } from '@playwright/test';
import { Calculator } from './calculator';

let calculator: Calculator;

test.beforeEach(async ({ page }) => {
  calculator = new Calculator(page);
  await calculator.open();
});

test('reports a division by zero and recovers', async () => {
  await calculator.press('5/0=');
  await expect(calculator.error).toHaveText("Can't divide by zero");

  await calculator.press('C2+2=');
  await expect(calculator.error).toBeHidden();
  await expect(calculator.value).toHaveText('4');
});

test('reports the square root of a negative number', async () => {
  await calculator.press('9nr');
  await expect(calculator.error).toHaveText('Not a real number');
});

test('reports a result that is too large', async () => {
  await calculator.press('10^400=');
  await expect(calculator.error).toHaveText('Result is too large');
});

test('limits what can be typed', async () => {
  await calculator.press('1..5');
  await expect(calculator.value).toHaveText('1.5');

  await calculator.press('C0007');
  await expect(calculator.value).toHaveText('7');
});

test('says so when the server cannot be reached', async ({ page }) => {
  await page.route('**/api/**', (route) => route.abort('connectionrefused'));
  await calculator.press('1+1=');
  await expect(calculator.error).toHaveText("Can't reach the server");
});
