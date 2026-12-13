import { expect, test } from '@playwright/test';
import { Calculator } from './calculator';

let calculator: Calculator;

test.beforeEach(async ({ page }) => {
  calculator = new Calculator(page);
  await calculator.open();
});

test('adds, subtracts, multiplies and divides through the API', async () => {
  const cases: [string, string][] = [
    ['12+30=', '42'],
    ['C7-10=', '-3'],
    ['C1234.5*8=', '9,876'],
    ['C1/4=', '0.25'],
  ];
  for (const [keys, result] of cases) {
    await calculator.press(keys);
    await expect(calculator.value).toHaveText(result);
  }
});

test('keeps decimals exact', async () => {
  await calculator.press('0.1+0.2=');
  await expect(calculator.value).toHaveText('0.3');
});

test('evaluates left to right like a pocket calculator', async () => {
  await calculator.press('2+3*');
  await expect(calculator.value).toHaveText('5');
  await calculator.press('4=');
  await expect(calculator.value).toHaveText('20');
});

test('runs the optional operations', async () => {
  await calculator.press('2^10=');
  await expect(calculator.value).toHaveText('1,024');

  await calculator.press('C144r');
  await expect(calculator.value).toHaveText('12');

  await calculator.press('C200+15%');
  await expect(calculator.value).toHaveText('30');
  await calculator.press('=');
  await expect(calculator.value).toHaveText('230');
});

test('edits the entry with delete and change sign', async () => {
  await calculator.press('123<');
  await expect(calculator.value).toHaveText('12');
  await calculator.press('n');
  await expect(calculator.value).toHaveText('-12');

  await calculator.press('+<');
  await expect(calculator.expression).toHaveText('');
  await calculator.press('5=');
  await expect(calculator.value).toHaveText('-125');
});

test('works from the keyboard', async ({ page }) => {
  for (const key of ['9', '*', '9', 'Enter']) {
    await page.keyboard.press(key);
  }
  await expect(calculator.value).toHaveText('81');
  await page.keyboard.press('Escape');
  await expect(calculator.value).toHaveText('0');
});
